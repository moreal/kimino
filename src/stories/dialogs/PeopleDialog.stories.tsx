import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, within } from 'storybook/test';
import PeopleDialog from '../../components/PeopleDialog';
import { asyncNoop, noop, self } from '../fixtures';
import {
  emptyReadyState,
  loadingState,
  manyState,
  profiles,
  readBudgetState,
  readyState,
} from './dialog-fixtures';

/** The dialog opens itself with showModal() as soon as `open` is true. */
const meta = {
  title: 'Dialogs/PeopleDialog',
  component: PeopleDialog,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    actor: self.id,
    demo: false,
    state: readyState,
    profiles,
    onDiscoveryInput: noop,
    onDiscover: asyncNoop,
    onClose: noop,
    onRefresh: asyncNoop,
    onTimeline: asyncNoop,
    onContinueReading: noop,
    onCancelReading: noop,
    onFollow: asyncNoop,
    onUnfollow: asyncNoop,
  },
  render: (args) => <PeopleDialog {...args} />,
} satisfies Meta<typeof PeopleDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A loaded list: one person in every status group, counted filters and local search. */
export const ManageList: Story = {
  play: async () => {
    const dialog = within(document.body).getByRole('dialog', { name: '사람 관리' });
    await expect(dialog).toBeTruthy();
  },
};

/** Find people with nothing typed yet. */
export const FindEmpty: Story = {
  args: { state: emptyReadyState },
};

/** A discovered handle waiting for a follow decision. */
export const FindCandidate: Story = {
  args: {
    state: emptyReadyState,
    discovery: {
      input: '@rin@example.invalid',
      phase: 'ready',
      result: { handle: '@rin@example.invalid', actorUrl: 'https://example.invalid/people/rin' },
    },
  },
};

/** A failed handle lookup shows the error under the form. */
export const FindError: Story = {
  args: {
    state: emptyReadyState,
    discovery: { input: '@nobody@example.invalid', phase: 'error', error: 'not-found' },
  },
};

/** The first relationship read is still running. */
export const Loading: Story = {
  args: { state: loadingState },
};

/** Many rows: the header and footer stay put while the body scrolls. */
export const ManyRows: Story = {
  args: { state: manyState, profiles: [] },
};

/** A long read paused for consent: the footer carries the continuation. */
export const ReadContinuation: Story = {
  args: { state: readBudgetState },
};

/** The preview account: follow is never sent, so the form is disabled. */
export const Demo: Story = {
  args: { demo: true, state: emptyReadyState },
};

/** Forced pointer state on every control, to compare hover layers in one capture. */
export const AllHovered: Story = {
  parameters: { pseudo: { hover: true } },
};

/** The view tabs' states on one screen: 사람 찾기 under the pointer draws a neutral bar (no
 * fill), and keyboard focus on 내 목록 shows the whole ring inside the tab, above the rule. */
export const TabStates: Story = {
  play: async () => {
    const tabs = document.querySelectorAll('[role="dialog"] [role="group"] button');
    tabs[0]?.classList.add('pseudo-focus-visible');
    tabs[1]?.classList.add('pseudo-hover');
  },
};
