import type { JSX } from '@solidjs/web';
import { relationshipCopy } from '../presentation/copy-relationships';
import { createMemo, Show } from 'solid-js';
import { copy } from '../presentation/copy';
import { readingCopy } from '../presentation/copy-reading';
import type { ActorProfile } from '../presentation/note-display';
import { avatarInitial } from '../presentation/view-flags';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Button } from '~/components/ui/button';
import AppDialog from './AppDialog';
import ExternalLink from './ExternalLink';
import Icon from './Icons';

/**
 * A small in-app sheet about one author, built only from what the loaded timeline says:
 * handle, server, how many of their notes are loaded, a link to the profile on its server,
 * and local include/hide reading controls. Hiding is not server-side blocking.
 */
export default function ActorSheet(props: {
  profile?: ActorProfile;
  relationship?: JSX.Element;
  onPeople?: () => void;
  onClose: () => void;
  onFilter: (id: string) => void;
  onHide?: (id: string) => void;
  demo?: boolean;
  /** Given for the connected account only: the sheet is where it disconnects. */
  onDisconnect?: () => void;
  disconnectLabel?: string;
}) {
  // The last profile stays drawn while the closing sheet fades out.
  const shown = createMemo<ActorProfile | undefined>((last) => props.profile ?? last);
  return (
    <AppDialog
      open={!!props.profile}
      onClose={props.onClose}
      class="actor-sheet"
      leading={
        <Avatar size="lg" aria-hidden="true">
          <AvatarFallback>{avatarInitial(shown()?.name ?? '')}</AvatarFallback>
        </Avatar>
      }
      title={shown()?.name}
      closeLabel={copy.actor.close}
    >
      <Show when={shown()}>
        {(profile) => (
          <>
            {/* The same two labels the card carries: the name in the heading, then the address. */}
            <Show when={profile().handle}>
              {(handle) => (
                <p class="actor-handle -mt-4 pl-13 wrap-anywhere text-muted-foreground">
                  {handle()}
                </p>
              )}
            </Show>
            <dl class="actor-facts grid gap-3 rounded-lg bg-muted p-3">
              <Show when={profile().host}>
                <div>
                  <dt class="text-xs text-muted-foreground">{copy.actor.server}</dt>
                  <dd class="wrap-anywhere">{profile().host}</dd>
                </div>
              </Show>
              <div>
                <dt>{copy.actor.loaded(profile().loaded)}</dt>
                <dd class="text-xs text-muted-foreground">{copy.actor.filterScope}</dd>
              </div>
            </dl>
            {props.relationship}
            {/* The framed reading actions, then the ways out (the people list and the profile on
                its server), then what hiding does. */}
            <div class="grid gap-3 border-t pt-4">
              <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
                <Button variant="outline" onClick={() => props.onFilter(profile().id)}>
                  {copy.actor.filter}
                </Button>
                <Show when={props.onHide}>
                  <Button variant="outline" onClick={() => props.onHide?.(profile().id)}>
                    {readingCopy.hide}
                  </Button>
                </Show>
                <Show when={props.onDisconnect}>
                  <Button variant="outline" onClick={() => props.onDisconnect?.()}>
                    <Icon name="log-out" />
                    {props.disconnectLabel}
                  </Button>
                </Show>
              </div>
              <Show when={props.onPeople || profile().url}>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Show when={props.onPeople}>
                    <Button variant="ghost" class="-ml-2.5" onClick={() => props.onPeople?.()}>
                      <Icon name="person" />
                      {relationshipCopy.open}
                    </Button>
                  </Show>
                  <Show when={profile().url}>
                    <ExternalLink href={profile().url} class="touch:min-h-11">
                      {copy.actor.viewOnServer}
                    </ExternalLink>
                  </Show>
                </div>
              </Show>
              <Show when={props.onHide}>
                <p class="text-xs text-muted-foreground">{readingCopy.scope}</p>
                <Show when={props.demo}>
                  <p class="text-xs text-muted-foreground">{readingCopy.demoScope}</p>
                </Show>
              </Show>
            </div>
          </>
        )}
      </Show>
    </AppDialog>
  );
}
