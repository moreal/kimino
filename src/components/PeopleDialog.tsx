import RelationshipReadContinuation from './RelationshipReadContinuation';
import { projectPeople, type PeopleFilter } from '../presentation/people-list';
import type { AccountDiscoveryState } from '../application/account-discovery';
import { discoveryCopy, discoveryErrorText, usesActorUrl } from '../presentation/account-discovery';
import { createEffect, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import type { RelationshipState } from '../application/relationship-types';
import type { ActorProfile } from '../presentation/note-display';
import {
  inspectFollowTarget,
  relationshipReadError,
  relationshipTargets,
} from '../presentation/relationships';
import { relationshipCopy as copy } from '../presentation/copy-relationships';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import { DialogDescription } from '~/components/ui/dialog';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import AppDialog from './AppDialog';
import Icon from './Icons';
import RelationshipControl from './RelationshipControl';

const help = 'people-help wrap-anywhere text-muted-foreground';
/** One choice of a small group of toggles: the chosen one is filled. */
const toggle = 'aria-pressed:bg-muted aria-pressed:text-foreground text-muted-foreground';

export default function PeopleDialog(props: {
  open: boolean;
  actor?: string;
  demo: boolean;
  state?: RelationshipState;
  profiles: readonly ActorProfile[];
  discovery?: AccountDiscoveryState;
  onDiscoveryInput: (input: string) => void;
  onDiscover: () => Promise<void>;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onTimeline: () => Promise<void>;
  onContinueReading: () => unknown;
  onCancelReading: () => void;
  onFollow: (target: string) => Promise<void>;
  onUnfollow: (target: string) => Promise<void>;
}) {
  let generation = 0;
  const [section, setSection] = createSignal<'manage' | 'find'>('find');
  const [query, setQuery] = createSignal('');
  const [filter, setFilter] = createSignal<PeopleFilter>('all');
  let initialPending = false;
  const [input, setInput] = createSignal('');
  const [inspected, setInspected] = createSignal('');
  const [error, setError] = createSignal('');
  const [refreshError, setRefreshError] = createSignal('');
  const [refreshing, setRefreshing] = createSignal(false);
  const loading = () => refreshing() || props.state?.phase === 'loading';
  const targets = () => relationshipTargets(props.state);
  const candidate = () => inspected() || props.discovery?.result?.actorUrl || '';
  const list = () =>
    projectPeople(props.state, props.profiles, props.actor, props.demo, query(), filter());
  const profile = (target: string) => props.profiles.find((item) => item.id === target);
  createEffect(
    () => props.actor,
    (actor, previous) => {
      if (actor === previous) return;
      generation++;
      setInput('');
      setQuery('');
      setFilter('all');
      setSection('find');
      setInspected('');
      setError('');
      setRefreshError('');
      setRefreshing(false);
    },
  );
  createEffect(
    () => props.open,
    (open) => {
      if (!open) return;
      initialPending = untrack(() => props.state?.phase !== 'ready');
      setSection(untrack(() => (targets().length && !input() ? 'manage' : 'find')));
    },
  );
  createEffect(
    () => props.state?.phase,
    (phase) => {
      if (untrack(() => props.open) && initialPending && phase === 'ready') {
        initialPending = false;
        if (!untrack(input)) setSection(untrack(() => (targets().length ? 'manage' : 'find')));
      }
    },
  );
  function chooseSection(value: 'manage' | 'find') {
    initialPending = false;
    setSection(value);
  }
  onCleanup(() => {
    generation++;
  });
  async function refresh() {
    if (refreshing()) return;
    const current = generation;
    setRefreshing(true);
    setRefreshError('');
    try {
      await props.onRefresh();
    } catch {
      if (current === generation) setRefreshError(copy.readFailed);
    } finally {
      if (current === generation) setRefreshing(false);
    }
  }
  return (
    <AppDialog
      open={props.open}
      onClose={props.onClose}
      title={copy.heading}
      closeLabel={copy.close}
      class="flex flex-col gap-0 overflow-hidden p-0 sm:max-w-xl phone:pb-0"
      headerClass="px-4 pt-4"
    >
      <div class="flex flex-none gap-1 border-b px-4 py-3" role="group" aria-label={copy.views}>
        <Button
          variant="ghost"
          class={toggle}
          aria-pressed={section() === 'manage' ? 'true' : 'false'}
          onClick={() => chooseSection('manage')}
        >
          {copy.manage} <span class="text-xs tabular-nums">{targets().length}</span>
        </Button>
        <Button
          variant="ghost"
          class={toggle}
          aria-pressed={section() === 'find' ? 'true' : 'false'}
          onClick={() => chooseSection('find')}
        >
          {copy.findPeople}
        </Button>
      </div>
      <div class="people-body grid min-h-0 flex-1 content-start gap-3 overflow-y-auto overscroll-contain p-4">
        <DialogDescription>
          {section() === 'manage' ? copy.manageScope : copy.scope}
        </DialogDescription>
        <Show when={props.state?.phase === 'canceled'}>
          <p class={help} role="status">
            {copy.readCanceled}
          </p>
        </Show>
        <Show when={props.demo}>
          <p class={help}>{copy.demo}</p>
        </Show>
        <Show when={section() === 'find'}>
          <form
            class="people-form grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setError('');
              if (usesActorUrl(input())) {
                const target = inspectFollowTarget(input(), props.actor);
                setError(target ? '' : copy.invalid);
                setInspected(target ?? '');
              } else {
                setInspected('');
                void props.onDiscover();
              }
            }}
          >
            <div class="grid gap-2">
              <Label for="people-input">{discoveryCopy.input}</Label>
              <Input
                id="people-input"
                type="text"
                autocapitalize="none"
                spellcheck={false}
                value={input()}
                placeholder={discoveryCopy.placeholder}
                disabled={props.demo || !props.actor}
                onValueChange={(value) => {
                  setInput(value);
                  props.onDiscoveryInput(value);
                  setInspected('');
                  setError('');
                }}
              />
            </div>
            <p class={cn(help, 'col-span-full row-start-2')}>{discoveryCopy.help}</p>
            <Show when={!usesActorUrl(input())}>
              <p class={cn(help, 'col-span-full')}>{discoveryCopy.privacy}</p>
            </Show>
            <Button
              type="submit"
              variant="outline"
              class="col-start-2 row-start-1"
              disabled={
                props.demo ||
                !props.actor ||
                !input().trim() ||
                props.discovery?.phase === 'loading'
              }
            >
              {props.discovery?.phase === 'loading'
                ? discoveryCopy.finding
                : usesActorUrl(input())
                  ? copy.inspect
                  : discoveryCopy.find}
            </Button>
            <Show when={discoveryErrorText(props.discovery) || error()}>
              <p class="people-error col-span-full wrap-anywhere text-destructive" role="alert">
                {discoveryErrorText(props.discovery) || error()}
              </p>
            </Show>
          </form>
          <Show when={candidate()}>
            <div class="people-candidate grid gap-2 rounded-lg border p-3">
              <Show when={props.discovery?.result}>
                <strong class="font-medium wrap-anywhere">{props.discovery?.result?.handle}</strong>
              </Show>
              <p class={help}>{props.discovery?.result ? discoveryCopy.found : copy.reviewed}</p>
              <RelationshipControl
                target={candidate()}
                self={props.actor}
                state={props.state}
                demo={props.demo}
                onFollow={props.onFollow}
                onUnfollow={props.onUnfollow}
                onRefresh={props.onRefresh}
              />
            </div>
          </Show>
        </Show>
        <Show when={relationshipReadError(props.state) || refreshError()}>
          <p class="people-error col-span-full wrap-anywhere text-destructive" role="alert">
            {relationshipReadError(props.state) || refreshError()}
          </p>
        </Show>
        <Show when={props.state?.phase === 'error'}>
          <p class={help}>{copy.readFailed}</p>
        </Show>
        <Show when={props.state?.phase === 'unsupported'}>
          <p class={help}>{copy.unsupported}</p>
        </Show>
        <Show when={section() === 'manage'}>
          <Show when={targets().length > 0}>
            <div class="people-list-controls grid gap-3">
              <p class={help}>{copy.knownCounts}</p>
              <div
                class="people-filters grid grid-cols-2 gap-1 rounded-lg border p-1 sm:w-fit sm:grid-cols-4"
                role="group"
                aria-label={copy.filters}
              >
                <For each={['all', 'following', 'requested', 'attention'] as const}>
                  {(value) => (
                    <Button
                      variant="ghost"
                      size="sm"
                      class={toggle}
                      aria-pressed={filter() === value ? 'true' : 'false'}
                      onClick={() => setFilter(value)}
                    >
                      {copy.filterLabels[value]}{' '}
                      <span class="tabular-nums">{list().counts[value]}</span>
                    </Button>
                  )}
                </For>
              </div>
              <div class="people-search grid gap-2">
                <Label for="people-search">{copy.search}</Label>
                <Input
                  id="people-search"
                  type="search"
                  value={query()}
                  placeholder={copy.searchPlaceholder}
                  onValueChange={(value) => setQuery(value)}
                />
              </div>
              <p class={help}>{copy.searchScope}</p>
            </div>
          </Show>
          <Show
            when={list().targets.length > 0}
            fallback={
              <div class="people-empty grid justify-items-start gap-3 py-2">
                <p class={help}>
                  {targets().length
                    ? copy.noMatches
                    : props.state?.phase === 'ready'
                      ? copy.empty
                      : copy.noEvidence}
                </p>
                <Show when={query() || filter() !== 'all'}>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery('');
                      setFilter('all');
                    }}
                  >
                    {copy.clearFilters}
                  </Button>
                </Show>
                <Show when={!targets().length}>
                  <Button onClick={() => chooseSection('find')}>{copy.findPeople}</Button>
                </Show>
              </div>
            }
          >
            <ul class="divide-y border-t" aria-label={copy.list}>
              <For each={list().targets} keyed={(target) => target}>
                {(target) => (
                  <li class="people-person grid gap-1 py-3">
                    <Show when={profile(target())}>
                      <div class="grid min-w-0 wrap-anywhere">
                        <strong class="font-medium">{profile(target())?.name}</strong>
                        <Show when={profile(target())?.handle}>
                          <span class="text-xs text-muted-foreground">
                            {profile(target())?.handle}
                          </span>
                        </Show>
                      </div>
                    </Show>
                    <RelationshipControl
                      target={target()}
                      self={props.actor}
                      state={props.state}
                      demo={props.demo}
                      onFollow={props.onFollow}
                      onUnfollow={props.onUnfollow}
                      onRefresh={props.onRefresh}
                    />
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </Show>
      </div>
      {/* The preview can never refresh, so it shows no refresh at all; with nothing left to
          offer, the footer is gone. */}
      <footer class="people-footer flex flex-none flex-wrap items-center justify-end gap-2 border-t p-4 not-has-[*]:hidden phone:pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <Show
          when={props.state?.readBudget}
          fallback={
            <>
              <Show when={!props.demo}>
                <Button
                  variant="outline"
                  disabled={
                    !props.actor || loading() || Object.keys(props.state?.pending ?? {}).length > 0
                  }
                  aria-busy={loading() ? 'true' : undefined}
                  onClick={() => void refresh()}
                >
                  <Icon name="refresh" class={loading() ? 'animate-spin' : undefined} />
                  {loading() ? copy.loading : copy.refresh}
                </Button>
              </Show>
              <Show when={props.state?.following.length && props.state.phase === 'ready'}>
                <Button
                  variant="outline"
                  onClick={() => void props.onTimeline().catch(() => undefined)}
                >
                  {copy.timeline}
                </Button>
              </Show>
            </>
          }
        >
          {(progress) => (
            <RelationshipReadContinuation
              progress={progress()}
              purpose={props.state?.readPurpose}
              target={props.state?.readTarget}
              onContinue={props.onContinueReading}
              onCancel={props.onCancelReading}
            />
          )}
        </Show>
      </footer>
    </AppDialog>
  );
}
