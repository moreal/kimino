import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { failureDetailSummary } from '../presentation/copy-failures';
import { cn } from '~/lib/utils';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '~/components/ui/alert';
import Disclosure from './Disclosure';

/**
 * A failure said in the page: a heading, one or more plain sentences, and - when the
 * gateway left a technical reason - that reason behind a disclosure, so the sentence stays
 * plain and the detail is one press away. The page header, the connect form and every
 * composer draw their failure with this one shape.
 */
export default function FailureAlert(props: {
  heading: string;
  /** The plain sentences, one paragraph each. */
  lines: readonly string[];
  detail?: string;
  /** Extra classes on the alert (a composer's sits in flow under its buttons). */
  class?: string;
  /** A focus target for the owner that scrolls the alert into view. */
  ref?: (el: HTMLElement) => void;
  /** A control at the corner of the alert: the header's dismiss button. */
  action?: () => JSX.Element;
}) {
  return (
    <Alert
      variant="destructive"
      class={cn(
        'page-error border-destructive/30 outline-none focus-visible:ring-3 focus-visible:ring-destructive/20 has-data-[slot=alert-action]:pr-12',
        props.class,
      )}
      tabindex={props.ref ? -1 : undefined}
      ref={(el: HTMLElement) => props.ref?.(el)}
    >
      <AlertTitle>{props.heading}</AlertTitle>
      <AlertDescription class="wrap-anywhere">
        <For each={props.lines}>{(line) => <p class="mb-0!">{line}</p>}</For>
        <Show when={props.detail}>
          <Disclosure summary={failureDetailSummary}>
            <pre class="text-xs whitespace-pre-wrap">{props.detail}</pre>
          </Disclosure>
        </Show>
      </AlertDescription>
      <Show when={props.action}>{(action) => <AlertAction>{action()()}</AlertAction>}</Show>
    </Alert>
  );
}
