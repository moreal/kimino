import { For } from 'solid-js';
import { copy } from '../presentation/copy';
import { shortcutRows, type ShortcutAction } from '../presentation/keyboard';
import { Kbd, KbdGroup } from '~/components/ui/kbd';
import AppDialog from './AppDialog';

/** The rows list j/k as one action, so 'previous' has no line of its own. */
const actionCopy: Partial<Record<ShortcutAction, string>> = copy.shortcuts.actions;

/** The shortcut list as a small dialog: `?` or the sidebar button opens it, Escape closes it. */
export default function ShortcutsDialog(props: { open: boolean; onClose: () => void }) {
  return (
    <AppDialog
      open={props.open}
      onClose={props.onClose}
      title={copy.shortcuts.heading}
      closeLabel={copy.shortcuts.close}
    >
      <div class="grid gap-1 text-muted-foreground">
        <p>{copy.shortcuts.hint}</p>
        <p>{copy.shortcuts.threadHint}</p>
      </div>
      <dl class="divide-y">
        <For each={shortcutRows}>
          {(row) => (
            <div class="shortcut-row flex flex-row-reverse items-center justify-between gap-3 py-2">
              <dt>
                <KbdGroup>
                  <For each={row.keys}>{(key) => <Kbd>{key}</Kbd>}</For>
                </KbdGroup>
              </dt>
              <dd>{actionCopy[row.action]}</dd>
            </div>
          )}
        </For>
      </dl>
    </AppDialog>
  );
}
