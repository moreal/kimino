import { For, Show } from 'solid-js';
import type { ActorProfile } from '../presentation/note-display';
import { readingCopy } from '../presentation/copy-reading';
import { Button } from '~/components/ui/button';
import { DialogDescription } from '~/components/ui/dialog';
import AppDialog from './AppDialog';

/** The accounts hidden in this browser, each with the control that brings it back. */
export default function HiddenAuthorsDialog(props: {
  open: boolean;
  authors: readonly ActorProfile[];
  demo: boolean;
  onClose: () => void;
  onRestore: (id: string) => void;
}) {
  let close: HTMLButtonElement | undefined;
  return (
    <AppDialog
      open={props.open}
      onClose={props.onClose}
      title={readingCopy.heading}
      closeLabel={readingCopy.close}
      closeRef={(el) => (close = el)}
    >
      <div class="grid gap-1 text-muted-foreground">
        <DialogDescription>{readingCopy.scope}</DialogDescription>
        <p>{readingCopy.unloadedScope}</p>
        <Show when={props.demo}>
          <p>{readingCopy.demoScope}</p>
        </Show>
      </div>
      <Show
        when={props.authors.length}
        fallback={
          <p class="rounded-lg bg-muted px-4 py-6 text-center text-muted-foreground" role="status">
            {readingCopy.empty}
          </p>
        }
      >
        <ul class="divide-y border-t">
          {/* Profile values change on reload; stable IDs preserve the focused row. */}
          <For each={props.authors} keyed={(author) => author.id}>
            {(author) => (
              <li class="flex items-center gap-3 py-3">
                <span class="grid min-w-0 flex-1 wrap-anywhere">
                  <strong class="font-medium">{author().name}</strong>
                  <Show when={author().handle}>
                    <span class="text-xs text-muted-foreground">{author().handle}</span>
                  </Show>
                </span>
                {/* The row already shows who; the button shows the action and keeps the
                    name in its accessible name, so every row's button is the same size. */}
                <Button
                  variant="outline"
                  aria-label={readingCopy.restore(author().name)}
                  onClick={() => {
                    props.onRestore(author().id);
                    // The row that held focus is removed; keep focus inside the modal.
                    queueMicrotask(() => close?.focus());
                  }}
                >
                  {readingCopy.restoreAction}
                </Button>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </AppDialog>
  );
}
