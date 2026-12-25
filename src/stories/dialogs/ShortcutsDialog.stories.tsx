import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import ShortcutsDialog from '../../components/ShortcutsDialog';
import { noop } from '../fixtures';

const meta = {
  title: 'Dialogs/ShortcutsDialog',
  component: ShortcutsDialog,
  parameters: { layout: 'fullscreen' },
  args: { open: true, onClose: noop },
  render: (args) => <ShortcutsDialog {...args} />,
} satisfies Meta<typeof ShortcutsDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

/** The close control under the pointer. */
export const CloseHovered: Story = {
  parameters: { pseudo: { hover: true } },
};
