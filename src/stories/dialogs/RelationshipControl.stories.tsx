import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, within } from 'storybook/test';
import { For } from 'solid-js';
import type { RelationshipState } from '../../application/relationship-types';
import { emptyRelationships } from '../../application/relationship-types';
import RelationshipControl from '../../components/RelationshipControl';
import { asyncNoop, people, self } from '../fixtures';
import './dialogs.stories.css';

const target = people.sol;
const receipt = { id: `${self.id}/follows/sol`, target, rejected: false };
const ready = (patch: Partial<RelationshipState> = {}): RelationshipState => ({
  ...emptyRelationships(),
  phase: 'ready',
  ...patch,
});

/** One cell per relationship status the projection can produce. */
const cases: { name: string; state?: RelationshipState; target?: string; demo?: boolean }[] = [
  { name: 'Not loaded', state: undefined },
  { name: 'Loading', state: { ...emptyRelationships(), phase: 'loading' } },
  { name: 'Not following', state: ready() },
  { name: 'Following', state: ready({ following: [target], requests: [receipt] }) },
  { name: 'Following, no receipt', state: ready({ following: [target] }) },
  { name: 'Requested', state: ready({ requests: [receipt] }) },
  { name: 'Rejected', state: ready({ requests: [{ ...receipt, rejected: true }] }) },
  { name: 'Sending follow', state: ready({ pending: { [target]: 'follow' } }) },
  {
    name: 'Preparing unfollow',
    state: ready({
      following: [target],
      requests: [receipt],
      pending: { [target]: 'unfollow' },
      readPurpose: 'unfollow',
    }),
  },
  { name: 'Accepted by server', state: ready({ confirmed: { [target]: 'follow' } }) },
  { name: 'Unknown outcome', state: ready({ uncertain: { [target]: 'follow' } }) },
  {
    name: 'Failed',
    state: ready({ errors: { [target]: { kind: 'unreachable', detail: 'offline' } } }),
  },
  { name: 'Read failed', state: { ...emptyRelationships(), phase: 'error' } },
  { name: 'My own account', state: ready(), target: self.id },
  { name: 'Preview', state: ready({ following: [target], requests: [receipt] }), demo: true },
];

const meta = {
  title: 'Dialogs/RelationshipControl',
  component: RelationshipControl,
  args: {
    target,
    self: self.id,
    demo: false,
    state: ready({ following: [target], requests: [receipt] }),
    onFollow: asyncNoop,
    onUnfollow: asyncNoop,
    onRefresh: asyncNoop,
  },
  render: (args) => (
    <div class="sb-dialog-cell" style={{ 'max-width': '420px' }}>
      <RelationshipControl {...args} />
    </div>
  ),
} satisfies Meta<typeof RelationshipControl>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every status the control can show, side by side. */
export const StatusMatrix: Story = {
  render: (args) => (
    <div class="sb-dialog-grid">
      <For each={cases}>
        {(item) => (
          <section class="sb-dialog-cell">
            <h3>{item.name}</h3>
            <RelationshipControl
              {...args}
              state={item.state}
              target={item.target ?? target}
              demo={item.demo ?? false}
            />
          </section>
        )}
      </For>
    </div>
  ),
};

/** The status matrix with every control hovered. */
export const StatusMatrixHovered: Story = {
  ...StatusMatrix,
  parameters: { pseudo: { hover: true } },
};

/** Follow pressed while the request is still out: the button that started it turns busy
 * (spinner over its kept label, progress cursor) instead of fading out as unavailable. */
export const FollowBusy: Story = {
  args: {
    state: ready(),
    onFollow: () => new Promise<undefined>(() => undefined),
  },
  play: async ({ canvasElement }) => {
    const follow = within(canvasElement).getByRole('button', { name: '팔로우' });
    follow.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(follow.getAttribute('aria-busy')).toBe('true');
  },
};
