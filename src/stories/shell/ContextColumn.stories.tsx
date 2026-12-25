import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { createSignal, onCleanup } from 'solid-js';
import ContextColumn from '../../components/ContextColumn';
import Toast from '../../components/Toast';
import type { FeedState } from '../../presentation/feed-view-model';
import { noop } from '../fixtures';
import { longSelf, previewState, shellNotes, shellState, shellTimeline } from './shell-fixtures';
import './shell.stories.css';

interface ColumnArgs {
  state: FeedState;
  sessionHint?: boolean;
  pendingAccount?: { id: string };
  toast?: boolean;
}

/** Shows one confirmation shortly after mount (a toast only speaks on a change). */
function DelayedToast() {
  const [notice, setNotice] = createSignal({ message: '', id: 0 });
  const timer = setTimeout(() => setNotice({ message: '저장했어요.', id: 1 }), 50);
  onCleanup(() => clearTimeout(timer));
  return <Toast message={notice().message} id={notice().id} />;
}

/** The right column exists from 1100px: capture these at the default 1440 width. */
const meta = {
  title: 'Shell/ContextColumn',
  args: { state: shellState(), sessionHint: false },
  render: (args) => (
    <div class="story-context">
      <ContextColumn
        state={args.state}
        sessionHint={args.sessionHint}
        pendingAccount={args.pendingAccount}
        onDisconnect={noop}
        onThread={noop}
        onDismissHint={noop}
        toast={args.toast ? <DelayedToast /> : undefined}
      />
    </div>
  ),
} satisfies Meta<ColumnArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The account line and replies addressed to me (one long name, one content warning). */
export const RepliesPeek: Story = {};

/** No replies yet: one muted line, no card. */
export const NoReplies: Story = {
  args: {
    state: shellState({
      timeline: shellTimeline(shellNotes().filter((item) => !item.inReplyTo)),
    }),
  },
};

/** The preview's sample account: the dot stays grey. */
export const Preview: Story = { args: { state: previewState() } };

/** A remembered tab still reconnecting. */
export const Reconnecting: Story = {
  args: {
    state: shellState({ actor: undefined, timeline: undefined, connecting: true }),
    pendingAccount: { id: 'https://example.invalid/people/mina' },
  },
};

/** A long account name and address: both truncate on one line each. */
export const LongAccount: Story = {
  args: { state: shellState({ actor: longSelf, timeline: shellTimeline(shellNotes(), longSelf) }) },
};

/** The session reminder under the account line (desktop). */
export const SessionHint: Story = {
  args: { state: shellState({}, { sessionHint: true }), sessionHint: true },
};

/** A confirmation resting at the foot of the column. */
export const WithToast: Story = { args: { toast: true } };

/** Hover and press on the replies peek rows and the account control. */
export const RowStates: Story = {
  render: (args) => (
    <div
      class="story-row"
      ref={(el) =>
        requestAnimationFrame(() => {
          const columns = el.querySelectorAll('.context-column');
          columns[0]?.querySelector('.peek-item')?.classList.add('pseudo-hover');
          columns[0]?.querySelector('.context-account button')?.classList.add('pseudo-hover');
          columns[1]?.querySelector('.peek-item')?.classList.add('pseudo-hover', 'pseudo-active');
          columns[1]
            ?.querySelector('.context-account button')
            ?.classList.add('pseudo-hover', 'pseudo-active');
          columns[2]?.querySelector('.peek-item')?.classList.add('pseudo-focus-visible');
        })
      }
    >
      {[0, 1, 2].map(() => (
        <div class="story-context">
          <ContextColumn
            state={args.state}
            onDisconnect={noop}
            onThread={noop}
            onDismissHint={noop}
          />
        </div>
      ))}
    </div>
  ),
};
