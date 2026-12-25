import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import { expect, within } from 'storybook/test';
import NoteActions from '../../components/NoteActions';
import NoteCard from '../../components/NoteCard';
import { copy } from '../../presentation/copy';
import { noop, self } from '../fixtures';
import { Column, samples } from './note-fixtures';

/**
 * The action row on its own. Hover, press and focus are forced per row with the
 * `pseudo-*-all` classes (.storybook/pseudo-states.ts), so every control in a row shows
 * the state at once; selected controls come from the note's own data.
 */
const meta = {
  title: 'Note/NoteActions',
  component: NoteActions,
  args: {
    note: samples.likedSaved(),
    actor: self.id,
    author: 'sol',
    saved: true,
    replies: 3,
    onReply: noop,
    onReact: noop,
    onSave: noop,
    onThread: noop,
  },
  render: (args) => (
    <Column width={622}>
      <div class="note-card @container/card px-(--page) py-2">
        <div class="note-body">
          <NoteActions {...args} />
        </div>
      </div>
    </Column>
  ),
} satisfies Meta<typeof NoteActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const STATES = [
  { name: 'rest', class: '' },
  { name: 'hover', class: 'pseudo-hover-all' },
  { name: 'press', class: 'pseudo-hover-all pseudo-active-all' },
  { name: 'focus-visible', class: 'pseudo-focus-visible-all' },
] as const;

function Row(props: { own?: boolean; disabled?: boolean; pending?: boolean }) {
  const note = props.own ? samples.own() : samples.likedSaved();
  return (
    <NoteActions
      note={note}
      actor={self.id}
      author="sol"
      saved={!props.own}
      replies={3}
      own={props.own}
      disabled={props.disabled}
      pending={props.pending ? 'like' : undefined}
      onReply={noop}
      onReact={noop}
      onSave={noop}
      onThread={noop}
      onEdit={noop}
      onDelete={noop}
    />
  );
}

/**
 * Every state on someone else's note (liked, shared and saved: the accent controls) and
 * on my own (수정, 삭제 — 삭제 turns to the danger tint), then disabled and pending.
 */
export const StateMatrix: Story = {
  render: () => (
    <div class="story-note-stack">
      <For each={[false, true]}>
        {(own) => (
          <div class="story-note-matrix">
            <For each={STATES}>
              {(state) => (
                <>
                  <span class="story-note-label">{state.name}</span>
                  <div class={state.class}>
                    <Row own={own} />
                  </div>
                </>
              )}
            </For>
            <span class="story-note-label">disabled</span>
            <Row own={own} disabled />
            <span class="story-note-label">pending like</span>
            <Row own={own} pending />
          </div>
        )}
      </For>
    </div>
  ),
};

/**
 * The same states on a narrow card (a phone, the thread panel): the pill tightens and the
 * small icons come in, counted actions keep their numbers and fold their words together,
 * and the ring sits half over the pill's edge, clear of the word.
 */
export const NarrowStateMatrix: Story = {
  render: () => (
    <Column width={390} space="1rem" label="390">
      <For each={[false, true]}>
        {(own) => (
          <>
            <For each={STATES}>
              {(state) => (
                <div class="note-card @container/card px-(--page) py-2">
                  <div class="note-body">
                    <span class="story-note-label">{state.name}</span>
                    <div class={state.class}>
                      <Row own={own} />
                    </div>
                  </div>
                </div>
              )}
            </For>
            <div class="note-card @container/card px-(--page) py-2">
              <div class="note-body">
                <span class="story-note-label">pending like</span>
                <Row own={own} pending />
              </div>
            </div>
          </>
        )}
      </For>
    </Column>
  ),
};

/** One control hovered inside a hovered card: its pill still reads over the card's layer. */
export const OnHoveredCard: Story = {
  render: () => (
    <Column width={622}>
      <div>
        <NoteCard
          note={samples.likedSaved()}
          actor={self.id}
          self={self}
          saved
          revealed={false}
          onToggleReveal={noop}
          onReply={noop}
          onReact={noop}
          onSave={noop}
          onThread={noop}
        />
      </div>
    </Column>
  ),
  play: async ({ canvasElement }) => {
    canvasElement.querySelector('article')?.classList.add('pseudo-hover');
    canvasElement.querySelector('.save-button')?.classList.add('pseudo-hover');
  },
};

/** The fold steps: my own row at each card width, with 관리 open on the narrow ones. */
export const FoldSteps: Story = {
  render: () => (
    <div class="story-note-stack">
      <For each={[622, 458, 390, 358, 330, 300]}>
        {(width) => (
          <Column width={width} space="1rem" label={`${width}`}>
            <div class="note-card @container/card px-(--page) py-2">
              <div class="note-body">
                <Row own />
              </div>
            </div>
          </Column>
        )}
      </For>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggles = canvas.getAllByRole('button', { name: copy.own.manageLabel });
    for (const toggle of toggles) if (toggle.offsetParent) toggle.click();
    await expect(toggles.length).toBeGreaterThan(0);
  },
};
