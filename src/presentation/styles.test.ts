import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BREAKPOINTS, CONTAINER_STEPS } from './design-tokens';

const root = resolve(import.meta.dirname, '../..');
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const components = readdirSync(join(root, 'src/components'))
  .filter((name) => name.endsWith('.tsx'))
  .map((name) => `src/components/${name}`);
const views = ['src/app.tsx', ...components];

describe('icons are drawn, never typed', () => {
  const GLYPHS = ['↗', '↳', '♡', '↻', '◎', '⌕'];
  it('uses no Unicode glyph where the icon set has a shape', () => {
    const offenders = [...views, 'src/presentation/copy.ts'].flatMap((file) =>
      GLYPHS.filter((glyph) => read(file).includes(glyph)).map((glyph) => `${file}: ${glyph}`),
    );
    expect(offenders).toEqual([]);
  });

  it('draws every icon from the shared set, never an inline svg', () => {
    for (const file of views) expect(read(file), file).not.toMatch(/<svg/);
  });
});

describe('the look is SolidUI, not a second palette', () => {
  it('writes no literal colour in a view', () => {
    for (const file of views)
      expect(read(file), file).not.toMatch(/#[0-9a-f]{6}\b|\brgba?\(|\boklch\(/i);
  });
});

describe('the widths the layout turns on are the named ones', () => {
  it('defines the viewport variants from BREAKPOINTS', () => {
    const css = read('src/app.css');
    expect(css).toContain(`@custom-variant phone (@media (max-width: ${BREAKPOINTS.phone}px));`);
    expect(css).toContain(`@custom-variant wide (@media (min-width: ${BREAKPOINTS.wide}px));`);
    expect(css).toContain(`@custom-variant gutter (@media (min-width: ${BREAKPOINTS.gutter}px));`);
    const named = new Set<number>(Object.values(BREAKPOINTS));
    for (const [, prelude] of css.matchAll(/@media([^{]*)\{/g))
      for (const [, px] of prelude.matchAll(/(\d+)px/g)) expect(named).toContain(Number(px));
  });

  it('folds cards and columns only at CONTAINER_STEPS, and uses every step', () => {
    const steps = { card: new Set<number>(), column: new Set<number>() };
    for (const file of views)
      for (const [, px, name] of read(file).matchAll(/@max-\[(\d+)px\]\/(card|column)/g))
        steps[name as keyof typeof steps].add(Number(px));
    expect([...steps.card].sort()).toEqual(Object.values(CONTAINER_STEPS.card).sort());
    expect([...steps.column].sort()).toEqual(Object.values(CONTAINER_STEPS.column).sort());
  });
});
