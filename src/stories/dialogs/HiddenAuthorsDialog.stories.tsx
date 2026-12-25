import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, within } from 'storybook/test';
import HiddenAuthorsDialog from '../../components/HiddenAuthorsDialog';
import { noop } from '../fixtures';
import { profiles } from './dialog-fixtures';

const meta = {
  title: 'Dialogs/HiddenAuthorsDialog',
  component: HiddenAuthorsDialog,
  parameters: { layout: 'fullscreen' },
  args: { open: true, authors: profiles.slice(0, 3), demo: false, onClose: noop, onRestore: noop },
  render: (args) => <HiddenAuthorsDialog {...args} />,
} satisfies Meta<typeof HiddenAuthorsDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Three hidden authors, one with a very long name. Each row ends in the same compact
 * '숨기기 취소'; the author's name stays in the button's accessible name. */
export const WithAuthors: Story = {
  play: async () => {
    const dialog = within(document.body).getByRole('dialog', { name: '숨긴 작성자' });
    await expect(within(dialog).getByRole('button', { name: '솔 숨기기 취소' })).toBeTruthy();
  },
};

/** Nothing hidden yet. */
export const Empty: Story = { args: { authors: [] } };

/** The preview account keeps hiding in memory only. */
export const Demo: Story = { args: { demo: true, authors: profiles.slice(0, 1) } };

/** Restore controls under the pointer. */
export const AllHovered: Story = { parameters: { pseudo: { hover: true } } };
