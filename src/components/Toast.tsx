import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import { copy } from '../presentation/copy';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import Icon from './Icons';

const VISIBLE_MS = 3000;

/**
 * Transient success feedback. On a phone it is a full-width strip directly above the tab bar;
 * on a mid-width window a panel fixed at the bottom edge; on the desktop layout the shell
 * places it at the foot of the right column, so it never stands over the reading column.
 * Polite live announcement, auto-clears after three seconds, dismissible. A new `id` re-shows
 * an identical message.
 */
export default function Toast(props: { message: string; id: number }) {
  const [shown, setShown] = createSignal('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hide = () => {
    clearTimeout(timer);
    setShown('');
  };
  // Only a change after mount is a notice. The shell mounts a second copy of this when the
  // layout crosses the desktop width, and that copy must not replay the last notice.
  createEffect(
    () => [props.message, props.id] as const,
    ([message], previous) => {
      if (previous === undefined) return;
      clearTimeout(timer);
      setShown(message);
      if (!message) return;
      timer = setTimeout(() => setShown(''), VISIBLE_MS);
    },
  );
  onCleanup(() => clearTimeout(timer));
  return (
    /* The region lets every tap through to what is under it; only its close control takes the
       pointer, and a phone has none. In the right column it sticks to the column's foot. */
    <div
      class={cn(
        'toast-region pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 in-[.context-column]:sticky in-[.context-column]:bottom-0 in-[.context-column]:mt-auto in-[.context-column]:justify-end in-[.context-column]:px-0 in-[.context-column]:pt-3',
        shown() && 'phone:bottom-[calc(56px+env(safe-area-inset-bottom))] phone:px-0',
      )}
    >
      <div
        class={cn(
          shown() &&
            'flex max-w-[min(100%,30rem)] items-center gap-1 rounded-lg border bg-popover pr-1 text-sm text-popover-foreground shadow-lg phone:max-w-none phone:flex-1 phone:rounded-none phone:border-x-0 phone:border-b-0 phone:pr-0 phone:shadow-none',
        )}
      >
        <div
          role="status"
          aria-live="polite"
          class={
            shown()
              ? 'toast flex min-h-9 flex-1 items-center py-1.5 pr-1 pl-4 font-medium pointer-events-none phone:min-h-[55px] phone:px-4'
              : 'sr-only'
          }
        >
          {shown()}
        </div>
        <Show when={shown()}>
          <Button
            variant="ghost"
            size="icon-sm"
            class="toast-dismiss pointer-events-auto phone:hidden"
            aria-label={copy.dismiss}
            onClick={hide}
          >
            <Icon name="close" />
          </Button>
        </Show>
      </div>
    </div>
  );
}
