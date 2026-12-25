import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import ActorSheet from '../../components/ActorSheet';
import RelationshipControl from '../../components/RelationshipControl';
import RelationshipReadContinuation from '../../components/RelationshipReadContinuation';
import { asyncNoop, noop, self } from '../fixtures';
import { profiles, readBudgetState, readyState, selfProfile } from './dialog-fixtures';

const [sol, june, longName] = profiles;

const meta = {
  title: 'Dialogs/ActorSheet',
  component: ActorSheet,
  parameters: { layout: 'fullscreen' },
  args: {
    profile: sol,
    onClose: noop,
    onFilter: noop,
    onHide: noop,
    onPeople: noop,
  },
  render: (args) => <ActorSheet {...args} />,
} satisfies Meta<typeof ActorSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

const relationship = (target: string, state = readyState) => (
  <RelationshipControl
    target={target}
    state={state}
    self={self.id}
    demo={false}
    onFollow={asyncNoop}
    onUnfollow={asyncNoop}
    onRefresh={asyncNoop}
  />
);

/** Someone the account follows: status, unfollow and the local reading controls. */
export const Following: Story = {
  render: (args) => <ActorSheet {...args} relationship={relationship(sol.id)} />,
};

/** A pending follow request, with the withdraw action. */
export const Requested: Story = {
  args: { profile: june },
  render: (args) => <ActorSheet {...args} relationship={relationship(june.id)} />,
};

/** A long display name and address must wrap inside the sheet. */
export const LongName: Story = {
  args: { profile: longName },
  render: (args) => <ActorSheet {...args} relationship={relationship(longName.id)} />,
};

/** A long relationship read paused for consent, above the control. */
export const ReadContinuation: Story = {
  render: (args) => (
    <ActorSheet
      {...args}
      relationship={
        <>
          <RelationshipReadContinuation
            progress={readBudgetState.readBudget!}
            purpose="unfollow"
            target={sol.id}
            onContinue={noop}
            onCancel={noop}
          />
          {relationship(sol.id, readBudgetState)}
        </>
      }
    />
  ),
};

/** The connected account's own sheet: it is where the account disconnects. */
export const Self: Story = {
  args: {
    profile: selfProfile,
    onHide: undefined,
    onPeople: undefined,
    onDisconnect: noop,
    disconnectLabel: '연결 해제',
  },
};

/** The read-only preview: hiding is in memory only. */
export const Demo: Story = {
  args: { demo: true },
  render: (args) => (
    <ActorSheet
      {...args}
      relationship={
        <RelationshipControl
          target={sol.id}
          state={readyState}
          self={self.id}
          demo
          onFollow={asyncNoop}
          onUnfollow={asyncNoop}
          onRefresh={asyncNoop}
        />
      }
    />
  ),
};

/** Every control hovered at once, to compare the state layers. */
export const AllHovered: Story = {
  parameters: { pseudo: { hover: true } },
  render: (args) => <ActorSheet {...args} relationship={relationship(sol.id)} />,
};
