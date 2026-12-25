import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { TimelineNote } from '../domain/social';
import type { FeedState } from '../presentation/feed-view-model';
import { copy, disconnectLabel, syncSummary } from '../presentation/copy';
import { readableText } from '../presentation/feed';
import { repliesPeek } from '../presentation/feed-selectors';
import { actorLabelOf, actorName, nameFromIri } from '../presentation/actor-name';
import { relativeTime } from '../presentation/time';
import { useClock } from '../presentation/solid/clock';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import ConnectionDot from './ConnectionDot';
import Icon from './Icons';
import SessionHint from './SessionHint';

/**
 * Desktop right column once connected: one account line (the sidebar already carries the
 * navigation), then either the open conversation (passed in by the shell) or a peek at
 * replies addressed to me.
 */
export default function ContextColumn(props: {
  state: FeedState;
  onDisconnect: () => void;
  onThread: (note: TimelineNote) => void;
  /** The session reminder, shown under the account line on the desktop layout. */
  sessionHint?: boolean;
  onDismissHint?: () => void;
  /** The conversation to show instead of the replies peek (desktop, a note is focused). */
  thread?: JSX.Element;
  /** The account a remembered tab is reconnecting: its line is drawn before the timeline. */
  pendingAccount?: { id: string };
  /** The confirmation toast, anchored at the foot of this column on the desktop layout. */
  toast?: JSX.Element;
}) {
  const now = useClock();
  const replies = () => repliesPeek(props.state);
  /** The peek repeats the 받은 답글 list while that list is the one on screen: hidden then. */
  const peekShown = () => props.state.view !== 'replies';
  const account = () => props.state.actor ?? props.pendingAccount;
  /**
   * Before the actor document arrives only the IRI can name the account, and only when it
   * carries a username: a root-hosted account would otherwise be greeted by its host.
   */
  const identity = () => {
    const actor = props.state.actor;
    if (actor) return actorName(actor.id, actor);
    const name = props.pendingAccount ? nameFromIri(props.pendingAccount.id) : undefined;
    return name ? actorName(props.pendingAccount!.id) : undefined;
  };
  const accountLine = () => {
    const name = identity();
    if (!name) return copy.accountConnecting;
    return props.state.demo ? copy.demoAccountLine(name.primary) : copy.accountLine(name.primary);
  };
  return (
    <aside class="context-column @container/column sticky top-0 hidden max-h-dvh flex-col gap-3 overflow-y-auto overscroll-contain px-px py-6 [--page:--spacing(4)] *:shrink-0 has-[.toast]:pb-20 wide:flex">
      <Show when={account()}>
        <Card size="sm" class="context-account flex-row items-center gap-2 px-3">
          {/* Lit only once a real actor document is in: while a remembered tab reconnects
              the line says 연결 중… and the dot stays grey with it, and the preview's sample
              account is not a connection either. */}
          <ConnectionDot state={props.state} />
          {/* The name the cards use, and under it the address that tells this account
                  apart from another with the same name. */}
          <span
            class="context-identity grid min-w-0 flex-1"
            title={syncSummary(
              props.state.loadedAt,
              props.state.timeline?.diagnostics.ignored,
              now(),
              props.state.timeline?.partial,
            )}
          >
            <span class="context-handle truncate font-medium">{accountLine()}</span>
            <Show when={identity()?.secondary}>
              {(handle) => (
                <span class="context-address truncate text-xs text-muted-foreground">
                  {handle()}
                </span>
              )}
            </Show>
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={disconnectLabel(props.state.demo)}
            title={disconnectLabel(props.state.demo)}
            onClick={() => props.onDisconnect()}
          >
            <Icon name="log-out" />
          </Button>
        </Card>
      </Show>
      <Show when={props.state.actor}>
        {(actor) => (
          <>
            <Show when={props.sessionHint}>
              <SessionHint
                class="rounded-xl border px-3"
                shown={props.state.sessionHint}
                onDismiss={() => props.onDismissHint?.()}
              />
            </Show>
            {/* Replies to me, when there are any; otherwise one muted line and no card, so
                the column does not teach the reader what an empty list is for. */}
            <Show
              when={props.thread}
              fallback={
                <Show when={peekShown()}>
                  <Show
                    when={replies().length}
                    fallback={
                      <p class="replies-peek replies-peek-empty px-3 text-sm text-muted-foreground">
                        {copy.repliesPeekEmpty}
                      </p>
                    }
                  >
                    <section
                      class="replies-peek rounded-xl bg-card p-3 text-sm text-card-foreground ring-1 ring-foreground/10"
                      aria-labelledby="replies-peek-heading"
                    >
                      <h2
                        id="replies-peek-heading"
                        class="replies-peek-heading mb-1 flex items-center gap-2 font-medium"
                      >
                        <Icon name="reply" />
                        {copy.repliesPeek}
                      </h2>
                      <For each={replies()}>
                        {(note) => (
                          <Button
                            variant="ghost"
                            class="peek-item -mx-1.5 h-auto w-[calc(100%+--spacing(3))] flex-col items-stretch gap-0.5 px-1.5 py-2 text-left font-normal whitespace-normal"
                            onClick={() => props.onThread(note)}
                            aria-label={copy.repliesPeekItem(actorLabelOf(note.author, actor()))}
                          >
                            <span class="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                              <strong class="truncate text-sm font-medium text-foreground">
                                {actorLabelOf(note.author, actor())}
                              </strong>
                              <time class="shrink-0" datetime={note.published}>
                                {relativeTime(note.published, now())}
                              </time>
                            </span>
                            <span class="line-clamp-2">
                              <Show when={note.summary}>
                                <Icon
                                  name="warning"
                                  class="mr-1 inline text-amber-600 dark:text-amber-400"
                                />
                              </Show>
                              {note.summary || readableText(note.content)}
                            </span>
                          </Button>
                        )}
                      </For>
                    </section>
                  </Show>
                </Show>
              }
            >
              <div class="thread-panel overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10">
                {props.thread}
              </div>
            </Show>
          </>
        )}
      </Show>
      <footer class="site-footer hidden">{copy.siteFooter}</footer>
      {props.toast}
    </aside>
  );
}
