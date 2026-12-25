import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import type { RelationshipState } from '../application/relationship-types';
import { relationshipProjection } from '../presentation/relationships';
import { relationshipCopy as copy } from '../presentation/copy-relationships';
import { cn } from '~/lib/utils';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';
import Icon from './Icons';

type Action = 'follow' | 'unfollow' | 'refresh';

export default function RelationshipControl(props: {
  target: string;
  state?: RelationshipState;
  self?: string;
  demo: boolean;
  onFollow: (target: string) => Promise<void>;
  onUnfollow: (target: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  /** The surface already names the account, so its address would only repeat. */
  hideAddress?: boolean;
  class?: string;
}) {
  const projection = () =>
    relationshipProjection(props.target, props.state, props.self, props.demo);
  const [localError, setLocalError] = createSignal('');
  // Which request this control started, so only that button shows busy; the others are
  // plainly unavailable until it settles.
  const [running, setRunning] = createSignal<Action | undefined>();
  const busy = () => running() !== undefined;
  const refreshing = () => running() === 'refresh' || props.state?.phase === 'loading';
  // A write to this account is being sent or prepared: its badge shows the progress, and a
  // refresh it could not take would only add a dead control beside it.
  const inFlight = () => /^(pending|preparing)-/.test(projection().status);
  let generation = 0;
  createEffect(
    () => JSON.stringify([props.self, props.target]),
    (key, previous) => {
      if (key === previous) return;
      generation++;
      setLocalError('');
      setRunning(undefined);
    },
  );
  onCleanup(() => {
    generation++;
  });
  async function act(kind: Action, action: () => Promise<void>) {
    if (busy()) return;
    const current = generation;
    setRunning(kind);
    setLocalError('');
    try {
      await action();
    } catch {
      if (current === generation) setLocalError(copy.operationFailed);
    } finally {
      if (current === generation) setRunning(undefined);
    }
  }
  return (
    <div
      class={cn(
        'relationship-control grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 text-sm',
        props.class,
      )}
    >
      <Show when={!props.hideAddress}>
        <p class="relationship-address text-xs wrap-anywhere text-muted-foreground">
          {props.target}
        </p>
      </Show>
      <Badge
        variant={
          projection().status === 'following'
            ? 'default'
            : projection().status === 'rejected'
              ? 'destructive'
              : 'secondary'
        }
        class="relationship-status col-start-1"
        role="status"
        data-status={projection().status}
      >
        <Show when={inFlight()}>
          <Spinner role="presentation" aria-label={undefined} aria-hidden="true" />
        </Show>
        {projection().label}
      </Badge>
      <Show when={projection().help}>
        <p class="relationship-help col-span-full text-muted-foreground">{projection().help}</p>
      </Show>
      <Show when={projection().error || localError()}>
        <p class="relationship-error col-span-full wrap-anywhere text-destructive" role="alert">
          {projection().error || localError()}
        </p>
      </Show>
      <div class="relationship-actions col-start-2 row-span-2 row-start-1 flex flex-wrap justify-end gap-2 empty:hidden">
        <Show when={projection().canFollow}>
          <Button
            aria-busy={running() === 'follow' ? 'true' : undefined}
            disabled={busy()}
            onClick={() => {
              if (projection().canFollow) void act('follow', () => props.onFollow(props.target));
            }}
          >
            {copy.follow}
          </Button>
        </Show>
        <Show when={projection().canUnfollow}>
          <Button
            variant="outline"
            aria-busy={running() === 'unfollow' ? 'true' : undefined}
            disabled={busy()}
            onClick={() => {
              if (projection().canUnfollow)
                void act('unfollow', () => props.onUnfollow(props.target));
            }}
          >
            {projection().status === 'following' ? copy.unfollow : copy.withdraw}
          </Button>
        </Show>
        <Show
          when={
            !props.demo &&
            !projection().canFollow &&
            !projection().canUnfollow &&
            !inFlight() &&
            props.target !== props.self
          }
        >
          {/* A light row action: the dialog's footer carries the framed refresh. A read
              already running (from here or elsewhere) shows as busy, not unavailable. */}
          <Button
            variant="ghost"
            class="relationship-refresh"
            aria-busy={refreshing() ? 'true' : undefined}
            disabled={refreshing() || busy() || Object.keys(props.state?.pending ?? {}).length > 0}
            onClick={() => void act('refresh', props.onRefresh)}
          >
            <Icon name="refresh" class={refreshing() ? 'animate-spin' : undefined} />
            {copy.refresh}
          </Button>
        </Show>
      </div>
    </div>
  );
}
