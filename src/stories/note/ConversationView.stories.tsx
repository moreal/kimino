import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import { expect, within } from 'storybook/test';
import ConversationView from '../../components/ConversationView';
import { note, noop, people, self } from '../fixtures';
import { Column, conversationState, inertVm } from './note-fixtures';

/**
 * A conversation as the thread column draws it: loaded ancestors joined by a connector,
 * the focused note enlarged, then the reply tree indented by depth (three steps on a
 * desktop, then flat with a "…에게" cue). Built from the same projection the app uses.
 */
const root = note({
  id: 'https://example.invalid/notes/root',
  author: people.june,
  content: '<p>이번 주말에는 동네 책방에 가려고요. 추천해 줄 만한 곳이 있을까요?</p>',
  published: '2026-09-08T07:00:00Z',
});
const middle = note({
  id: 'https://example.invalid/notes/middle',
  author: self.id,
  inReplyTo: root.id,
  content: '<p>연남동 골목에 작은 책방이 하나 있어요. 2층 창가 자리가 좋아요.</p>',
  published: '2026-09-08T07:20:00Z',
  likedBy: [people.june],
});
const focused = note({
  id: 'https://example.invalid/notes/focused',
  author: people.sol,
  inReplyTo: middle.id,
  content:
    '<p>거기 저도 가 봤어요. 오후 네 시쯤 햇빛이 들어올 때가 제일 좋더라고요. 커피도 맛있고요.</p>',
  published: '2026-09-08T08:00:00Z',
  likedBy: [self.id, people.june],
});
const reply = (id: string, parent: string, author: string, words: string, minute: number) =>
  note({
    id: `https://example.invalid/notes/${id}`,
    author,
    inReplyTo: `https://example.invalid/notes/${parent}`,
    content: `<p>${words}</p>`,
    published: `2026-09-08T08:${String(minute).padStart(2, '0')}:00Z`,
  });
const replies = [
  reply('r1', 'focused', people.june, '좋은 정보 고마워요! 이번 토요일에 가 볼게요.', 10),
  reply('r2', 'r1', self.id, '토요일엔 사람이 많으니 일찍 가세요.', 12),
  reply('r3', 'r2', people.sol, '맞아요, 열한 시 전에 가면 자리가 있어요.', 14),
  reply('r4', 'r3', people.june, '알려 줘서 고마워요. 열 시 반에 맞춰 갈게요.', 16),
  reply('r5', 'r4', self.id, '저도 그때 갈지도 몰라요.', 18),
  reply('r6', 'focused', self.id, '다음엔 같이 가요.', 20),
];
const all = [root, middle, focused, ...replies];

const meta = {
  title: 'Note/ConversationView',
  component: ConversationView,
  parameters: { layout: 'padded' },
  args: {
    state: conversationState(all, focused),
    vm: inertVm,
    thread: focused,
    onThread: noop,
    standalone: true,
  },
  render: (args) => (
    <div class="story-note-widths">
      <For each={[{ width: 622 }, { width: 458, space: '1rem' }, { width: 390, space: '1rem' }]}>
        {(frame) => (
          <Column
            width={frame.width}
            space={frame.space}
            label={`${frame.width}`}
            class="thread-panel"
          >
            <ConversationView {...args} />
          </Column>
        )}
      </For>
    </div>
  ),
} satisfies Meta<typeof ConversationView>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Two ancestors, the focused note, and a reply tree five deep. */
export const Thread: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect((await canvas.findAllByRole('article')).length).toBe(all.length * 3);
  },
};

/** Opened on a note with no loaded parent and no replies. */
export const Alone: Story = {
  args: { state: conversationState([root], root), thread: root },
};
