import { onCleanup } from 'solid-js';
import { historyCopy as text } from '../presentation/copy-history';
import { Button } from '~/components/ui/button';

/** Only counts cross this boundary; the application owns the pending read. */
export default function ReadContinuation(props: {
  progress: { pages: number; items: number };
  refreshing: boolean;
  onContinue: () => unknown;
  onCancel: () => void;
}) {
  let focusFrame: number | undefined;
  onCleanup(() => {
    if (focusFrame !== undefined) cancelAnimationFrame(focusFrame);
  });
  const act = (element: HTMLElement, action: () => unknown) => {
    const main = element.closest<HTMLElement>('main');
    action();
    main?.focus({ preventScroll: true });
  };
  return (
    <section
      class="read-continuation m-(--page) grid gap-2 rounded-xl border bg-card p-4 text-sm"
      aria-labelledby="history-heading"
    >
      <h2 id="history-heading" class="font-heading text-base font-medium">
        {text.heading}
      </h2>
      <p role="status">{text.progress(props.progress.pages, props.progress.items)}</p>
      <p>{props.refreshing ? text.refresh : text.initial}</p>
      <div class="flex flex-wrap gap-2 pt-1">
        <Button
          ref={(element: HTMLButtonElement) => {
            focusFrame = requestAnimationFrame(() => {
              if (!props.refreshing && element.isConnected) element.focus();
            });
          }}
          onClick={(event) => act(event.currentTarget, props.onContinue)}
        >
          {text.continue}
        </Button>
        <Button variant="outline" onClick={(event) => act(event.currentTarget, props.onCancel)}>
          {text.cancel}
        </Button>
      </div>
    </section>
  );
}
