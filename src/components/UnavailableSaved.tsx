import { For, Show } from 'solid-js';
import { copy } from '../presentation/copy';
import { safeHttpUrl } from '../presentation/links';
import { Button } from '~/components/ui/button';
import ExternalLink from './ExternalLink';

export default function UnavailableSaved(props: { ids: string[]; onRemove: (id: string) => void }) {
  return (
    <Show when={props.ids.length}>
      <section class="unavailable-saved grid gap-2 border-b bg-muted/50 px-(--page) py-4 text-sm text-muted-foreground">
        <h2 class="font-medium text-foreground">
          {copy.unavailableSaved.heading(props.ids.length)}
        </h2>
        <p>{copy.unavailableSaved.body}</p>
        <For each={props.ids}>
          {(id) => (
            <div class="saved-link flex items-center justify-between gap-3 border-t pt-2">
              <div class="min-w-0">
                <span class="block wrap-anywhere">{id}</span>
                <ExternalLink href={safeHttpUrl(id)} class="touch:min-h-11">
                  {copy.unavailableSaved.open}
                </ExternalLink>
              </div>
              <Button variant="ghost" size="sm" onClick={() => props.onRemove(id)}>
                {copy.unavailableSaved.remove}
              </Button>
            </div>
          )}
        </For>
      </section>
    </Show>
  );
}
