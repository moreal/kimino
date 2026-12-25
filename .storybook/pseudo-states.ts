/**
 * Forced interaction states for stories. Every stylesheet rule that mentions `:hover`,
 * `:focus-visible`, `:focus-within` or `:active` is copied once with the pseudo-class
 * swapped for a class, so a story can draw a control "hovered" or "pressed" without a
 * pointer: `.pseudo-hover` on an element, or `.pseudo-hover-all` on an ancestor to force
 * every descendant. Rules inside `@media`/`@container`/`@supports` are copied in place.
 */
const STATES = ['hover', 'focus-visible', 'focus-within', 'active'] as const;
// Not the escaped `\:hover` inside a Tailwind class name, only the real pseudo-class.
const source = `(?<!\\\\):(${STATES.join('|')})(?![\\w-])`;
const mentions = (selector: string) => new RegExp(source).test(selector);
const swap = (selector: string, to: (state: string) => string) =>
  selector.replace(new RegExp(source, 'g'), (_, state: string) => to(state));
const done = new WeakSet<CSSStyleSheet>();

/** Top-level selector list items: commas inside brackets or escaped ones do not split. */
function parts(selector: string): string[] {
  const found: string[] = [''];
  let depth = 0;
  for (let index = 0; index < selector.length; index += 1) {
    const char = selector[index];
    if (char === '\\') {
      found[found.length - 1] += char + (selector[++index] ?? '');
      continue;
    }
    if (char === '(' || char === '[') depth += 1;
    if (char === ')' || char === ']') depth -= 1;
    if (char === ',' && depth === 0) found.push('');
    else found[found.length - 1] += char;
  }
  return found.map((part) => part.trim());
}

function rewriteSelector(selector: string): string {
  return parts(selector)
    .filter(mentions)
    .flatMap((part) => [
      swap(part, (state) => `.pseudo-${state}`),
      ...STATES.filter((state) => new RegExp(`(?<!\\\\):${state}(?![\\w-])`).test(part)).map(
        (state) => `.pseudo-${state}-all ${swap(part, () => '')}`,
      ),
    ])
    .join(', ');
}

function rewrite(list: CSSRuleList, insert: (text: string, at: number) => void) {
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const rule = list[index];
    if (rule instanceof CSSStyleRule && mentions(rule.selectorText)) {
      // The whole body, nested rules included: Tailwind writes `&:hover { @media … }`.
      const body = rule.cssText.slice(rule.selectorText.length).trimStart();
      try {
        insert(`${rewriteSelector(rule.selectorText)} ${body}`, index + 1);
      } catch {
        // One selector the browser cannot parse once rewritten must not stop the others.
      }
    } else if (rule instanceof CSSStyleRule || rule instanceof CSSGroupingRule) {
      rewrite(rule.cssRules, (text, at) => rule.insertRule(text, at));
    }
  }
}

export function forcePseudoStates() {
  for (const sheet of Array.from(document.styleSheets)) {
    if (done.has(sheet)) continue;
    try {
      rewrite(sheet.cssRules, (text, at) => sheet.insertRule(text, at));
      done.add(sheet);
    } catch {
      // A cross-origin sheet cannot be read; Storybook's own chrome is not under test.
    }
  }
}
