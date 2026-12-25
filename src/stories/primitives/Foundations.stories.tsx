import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import './primitives.css';

/** SolidUI's theme (src/solid-ui.css), drawn from the live custom properties. */
const meta = {
  title: 'Primitives/Foundations',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const groups: { title: string; tokens: string[] }[] = [
  {
    title: 'Surfaces',
    tokens: ['background', 'card', 'popover', 'muted', 'secondary', 'accent'],
  },
  {
    title: 'Text',
    tokens: ['foreground', 'card-foreground', 'popover-foreground', 'muted-foreground'],
  },
  { title: 'Actions', tokens: ['primary', 'primary-foreground', 'destructive'] },
  { title: 'Lines', tokens: ['border', 'input', 'ring'] },
];

export const Colors: Story = {
  render: () => (
    <div class="sb-stack">
      <For each={groups}>
        {(group) => (
          <section class="sb-section">
            <h2 class="sb-heading">{group.title}</h2>
            <div class="sb-swatches">
              <For each={group.tokens}>
                {(token) => (
                  <div class="sb-swatch">
                    <span style={{ background: `var(--${token})` }} />
                    <code>--{token}</code>
                  </div>
                )}
              </For>
            </div>
          </section>
        )}
      </For>
    </div>
  ),
};

export const Radii: Story = {
  render: () => (
    <div class="sb-shapes">
      <For each={['radius-sm', 'radius-md', 'radius-lg', 'radius-xl']}>
        {(radius) => (
          <div class="sb-shape" style={{ 'border-radius': `var(--${radius})` }}>
            <code>--{radius}</code>
          </div>
        )}
      </For>
    </div>
  ),
};
