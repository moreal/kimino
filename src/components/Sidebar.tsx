import { For, Show } from 'solid-js';
import type { FeedState } from '../presentation/feed-view-model';
import type { FeedView } from '../presentation/feed';
import type { Density } from '../presentation/ports';
import { copy, disconnectLabel, navItems } from '../presentation/copy';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import { Switch } from '~/components/ui/switch';
import ConnectionDot from './ConnectionDot';
import Icon, { type IconName } from './Icons';

/** One tab of the phone's bottom bar: icon over word, a fifth of the width. */
const tab =
  'phone:h-14 phone:w-full phone:flex-col phone:justify-center phone:gap-1 phone:rounded-none phone:border-0 phone:px-1 phone:text-xs phone:hover:bg-transparent';

export default function Sidebar(props: {
  state: FeedState;
  onNavigate: (view: FeedView) => void;
  onCompose: () => void;
  onDisconnect: () => void;
  onShortcuts: () => void;
  onDensity: (density: Density) => void;
  /** Browser preference: every content-warned note opens by itself. */
  revealWarned: boolean;
  onRevealWarned: (on: boolean) => void;
  /**
   * The account a remembered tab is reconnecting, before its timeline arrives: the
   * navigation is drawn for it at once, on the list the tab was left on.
   */
  pendingAccount?: { id: string; view: FeedView };
}) {
  const connected = () => !!props.state.actor || !!props.pendingAccount;
  const view = () => (props.state.actor ? props.state.view : props.pendingAccount?.view);
  /** A browser setting as a labelled switch, on the desktop layout only. */
  const setting = (item: {
    icon: IconName;
    label: string;
    hint: string;
    checked: () => boolean;
    onChange: (on: boolean) => void;
  }) => (
    <label class="hidden min-h-8 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-sm text-muted-foreground hover:bg-muted wide:flex">
      <Icon name={item.icon} />
      <span class="flex-1">{item.label}</span>
      <Switch
        size="sm"
        aria-label={item.label}
        title={item.hint}
        checked={item.checked()}
        onCheckedChange={(on) => item.onChange(on)}
      />
    </label>
  );
  return (
    <aside
      class={cn(
        'sidebar',
        connected()
          ? 'sticky top-0 flex h-dvh flex-col py-6 phone:static phone:h-auto phone:p-0'
          : 'flex items-center gap-3 pt-6 phone:border-b phone:p-4',
      )}
    >
      <Button
        variant="ghost"
        class={cn('text-xl font-semibold tracking-tight', connected() && 'self-start phone:hidden')}
        onClick={() => props.onNavigate('all')}
        aria-label={copy.sidebar.home}
      >
        kimino
      </Button>
      <p
        class={cn(
          'brand-caption text-xs text-muted-foreground phone:hidden',
          connected() && 'px-2.5',
        )}
      >
        {copy.sidebar.caption}
      </p>
      <Show when={connected()}>
        <nav
          class="main-nav mt-6 grid gap-1 phone:fixed phone:inset-x-0 phone:bottom-0 phone:z-30 phone:mt-0 phone:grid-cols-5 phone:gap-0 phone:border-t phone:bg-background phone:pb-[env(safe-area-inset-bottom)]"
          aria-label={copy.sidebar.nav}
        >
          <For each={navItems}>
            {(item) => (
              <Button
                variant="ghost"
                class={cn(
                  'nav-item justify-start gap-2 text-muted-foreground',
                  tab,
                  view() === item.id &&
                    'active bg-muted text-foreground phone:bg-transparent phone:font-semibold',
                )}
                onClick={() => props.onNavigate(item.id)}
                aria-current={view() === item.id ? 'page' : undefined}
              >
                <Icon name={item.icon} class="phone:size-5" />
                <span>{item.label}</span>
              </Button>
            )}
          </For>
          <Show when={!props.state.demo}>
            {/* On a phone this is the fifth tab of the bottom bar, so writing is one tap away
                however far the list has been scrolled. */}
            <Button
              class={cn('mt-3 phone:mt-0 phone:bg-transparent phone:text-foreground', tab)}
              onClick={() => props.onCompose()}
            >
              <Icon name="plus" class="phone:size-5" />
              <span>{copy.compose}</span>
            </Button>
          </Show>
          {/* Shown only while the context column (and its account line) is hidden. A real account
              keeps its exit in the account sheet; the preview leaves its exit here. */}
          <Button
            variant="ghost"
            class={cn(
              'sidebar-disconnect justify-start gap-2 text-muted-foreground wide:hidden',
              tab,
              !props.state.demo && 'hidden',
            )}
            onClick={() => props.onDisconnect()}
          >
            <Icon name="log-out" class="phone:size-5" />
            <span>{disconnectLabel(props.state.demo)}</span>
          </Button>
        </nav>
        {/* Help and two reading preferences, never places in the app. */}
        <div class="mt-4 grid gap-1 border-t pt-3 phone:hidden">
          <Button
            variant="ghost"
            class="sidebar-shortcuts justify-start gap-2 text-muted-foreground"
            onClick={() => props.onShortcuts()}
            aria-haspopup="dialog"
          >
            <Icon name="question" />
            <span>{copy.shortcuts.button}</span>
          </Button>
          {setting({
            icon: 'rows',
            label: copy.density.compact,
            hint: copy.density.hint,
            checked: () => props.state.density === 'compact',
            onChange: (on) => props.onDensity(on ? 'compact' : 'comfortable'),
          })}
          {setting({
            icon: 'warning',
            label: copy.density.revealWarned,
            hint: copy.density.revealWarnedHint,
            checked: () => props.revealWarned,
            onChange: (on) => props.onRevealWarned(on),
          })}
        </div>
        {/* From the desktop width the account line carries the connection dot instead. */}
        <div class="sidebar-bottom mt-auto flex items-center gap-2 px-2.5 text-xs text-muted-foreground phone:hidden">
          <ConnectionDot state={props.state} class="wide:hidden" /> {copy.sidebar.foot}
        </div>
      </Show>
    </aside>
  );
}
