import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import Icon, { ICON_NAMES } from '../../components/Icons';
import './primitives.css';

const meta = {
  title: 'Primitives/Icons',
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** The whole set at both rendering sizes: 16px (rows, navigation) and 12px (meta). */
export const Set: Story = {
  render: () => (
    <div class="sb-icons">
      <For each={ICON_NAMES}>
        {(name) => (
          <div class="sb-icon">
            <span>
              <Icon name={name} />
              <Icon name={name} class="size-3" />
            </span>
            <code>{name}</code>
          </div>
        )}
      </For>
    </div>
  ),
};
