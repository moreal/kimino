import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import Sidebar from '../../components/Sidebar';
import type { FeedState } from '../../presentation/feed-view-model';
import type { FeedView } from '../../presentation/feed';
import { noop } from '../fixtures';
import { landingState, previewState, shellState } from './shell-fixtures';
import './shell.stories.css';

interface SidebarArgs {
  state: FeedState;
  revealWarned: boolean;
  pendingAccount?: { id: string; view: FeedView };
}

const frame = (args: SidebarArgs, pseudo?: { index: number; states: string }) => (
  <div
    class="story-sidebar"
    ref={(el) =>
      pseudo &&
      requestAnimationFrame(() => {
        const target = el.querySelectorAll<HTMLElement>(
          '.sidebar > button, .nav-item, .sidebar-shortcuts, [role="switch"]',
        )[pseudo.index];
        target?.classList.add(...pseudo.states.split(' '));
      })
    }
  >
    <Sidebar
      state={args.state}
      revealWarned={args.revealWarned}
      pendingAccount={args.pendingAccount}
      onNavigate={noop}
      onCompose={noop}
      onDisconnect={noop}
      onShortcuts={noop}
      onDensity={noop}
      onRevealWarned={noop}
    />
  </div>
);

const meta = {
  title: 'Shell/Sidebar',
  args: { state: shellState(), revealWarned: false },
  render: (args) => frame(args),
} satisfies Meta<SidebarArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A connected account: four lists, 새 글 쓰기, the shortcut list and the two settings. */
export const Account: Story = {};

/** Another list current. */
export const RepliesCurrent: Story = {
  args: { state: shellState({}, { view: 'replies' }) },
};

/** The preview: nothing to write, the exit lives in the right column. */
export const Preview: Story = {
  args: { state: previewState() },
};

/** Both settings on: the knob at the far end, never the current list's fill. */
export const SettingsOn: Story = {
  args: { state: shellState({}, { density: 'compact' }), revealWarned: true },
};

/** A remembered tab reconnecting: the navigation drawn for it before the timeline. */
export const Reconnecting: Story = {
  args: {
    state: shellState({ actor: undefined, timeline: undefined, connecting: true }),
    pendingAccount: { id: 'https://example.invalid/people/mina', view: 'mine' },
  },
};

/** Before connecting: brand and tagline only. */
export const Landing: Story = {
  args: { state: landingState() },
};

const targets = [
  // Indices into the brand, the four lists, 단축키 and the switches.
  { index: 2, name: '목록 hover' },
  { index: 1, name: '현재 목록 hover' },
  { index: 2, name: '목록 press', states: 'pseudo-hover pseudo-active' },
  { index: 3, name: '목록 focus-visible', states: 'pseudo-focus-visible' },
  { index: 5, name: '단축키 hover' },
  { index: 6, name: '스위치 hover' },
  { index: 6, name: '스위치 press', states: 'pseudo-hover pseudo-active' },
];

/** Every row state, one sidebar per state, so hover/press/focus can be compared side by side. */
export const StateMatrix: Story = {
  render: (args) => (
    <div class="story-row">
      <For each={targets}>
        {(target) => (
          <div>
            <p class="story-label">{target.name}</p>
            {frame(args, { index: target.index, states: target.states ?? 'pseudo-hover' })}
          </div>
        )}
      </For>
    </div>
  ),
};

/** The phone tab bar (capture at --width 390): five tabs, the current one in the accent. */
export const PhoneTabBar: Story = {
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'phone' } },
  render: (args) => (
    <Sidebar
      state={args.state}
      revealWarned={args.revealWarned}
      onNavigate={noop}
      onCompose={noop}
      onDisconnect={noop}
      onShortcuts={noop}
      onDensity={noop}
      onRevealWarned={noop}
    />
  ),
};

/** The phone tab bar in the preview: the fifth tab is 둘러보기 종료. */
export const PhoneTabBarPreview: Story = {
  ...PhoneTabBar,
  args: { state: previewState({ view: 'saved' }) },
};
