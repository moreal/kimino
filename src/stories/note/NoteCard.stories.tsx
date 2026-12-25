import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { expect, within } from 'storybook/test';
import NoteCard from '../../components/NoteCard';
import NoteWithReply from '../../components/NoteWithReply';
import type { ReactionKind, TimelineNote } from '../../domain/social';
import type { FeedState } from '../../presentation/feed-view-model';
import { noop, self } from '../fixtures';
import { Column, feedState, inertVm, parentNote, samples, Widths } from './note-fixtures';

/**
 * One post card, drawn through the same wiring the timeline uses (`NoteWithReply` over a
 * feed state), so the delete confirmation, pending reactions and per-note feedback are the
 * real ones. Every story shows the card at the four widths it is drawn at in the product.
 */
const meta = {
  title: 'Note/NoteCard',
  component: NoteCard,
  parameters: { layout: 'padded' },
  args: {
    note: samples.rest(),
    actor: self.id,
    self,
    revealed: false,
    onToggleReveal: noop,
    onReply: noop,
    onReact: noop,
    onSave: noop,
    onThread: noop,
    onAuthor: noop,
  },
  render: (args) => (
    <Column width={622}>
      <NoteCard {...args} />
    </Column>
  ),
} satisfies Meta<typeof NoteCard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** One card in the timeline column, with the controls panel driving its props. */
export const Playground: Story = {};

function Card(props: { note: TimelineNote; state?: Partial<FeedState>; all?: TimelineNote[] }) {
  const state = () => feedState([...(props.all ?? []), props.note], props.state);
  return (
    <div class="timeline">
      <NoteWithReply note={props.note} state={state()} vm={inertVm} onThread={noop} />
    </div>
  );
}

function at(widths: () => JSX.Element): Story {
  return { render: () => <Widths>{widths}</Widths> };
}

/** Someone else's note at rest: five actions, no counts. */
export const Rest = at(() => <Card note={samples.rest()} />);

/** My own note: the "내 글" badge, 수정 and 삭제 inline on wide cards, behind 관리 on narrow. */
export const Own = at(() => <Card note={samples.own()} />);

/** Liked, shared and saved by me: accent ink and filled icons, no fill at rest. */
export const LikedSharedSaved = at(() => {
  const item = samples.likedSaved();
  return <Card note={item} state={{ saved: [item.id] }} />;
});

/** Shared into the timeline by people I follow: the context line above the name. */
export const SharedBy = at(() => <Card note={samples.sharedBy()} />);

/** A reply whose parent is loaded: the cue quotes it and opens the conversation. */
export const ReplyWithParent = at(() => <Card note={samples.reply()} all={[parentNote]} />);

/** A reply whose parent is not loaded: the cue links to the server copy. */
export const ReplyParentElsewhere = at(() => <Card note={samples.reply()} />);

/** A content warning, closed: only the warning and the control that opens it. */
export const ContentWarningClosed = at(() => <Card note={samples.warned()} />);

/** The same warning, opened. */
export const ContentWarningOpen = at(() => {
  const item = samples.warned();
  return <Card note={item} state={{ revealed: new Set([item.id]) }} />;
});

/** Followers-only, with attachments that are never fetched until asked for. */
export const Attachments = at(() => <Card note={samples.attachments()} />);

/** A direct note: the visibility chip in the meta line and the share scope line. */
export const Direct = at(() => <Card note={samples.direct()} />);

/** Sanitized remote HTML: quote, link, preformatted text. */
export const RichContent = at(() => <Card note={samples.rich()} />);

/** A long display name and handle with three- and two-digit counts. */
export const LongNameAndCounts = at(() => <Card note={samples.longName()} />);

/** One unbroken word longer than any card: it wraps, the card never scrolls sideways. */
export const UnbrokenText = at(() => <Card note={samples.unbroken()} />);

/** Edited after publishing: the dated "수정됨" line. */
export const Edited = at(() => <Card note={samples.edited()} />);

/** A like in flight: only that control eases back and shows the progress cursor. */
export const Pending = at(() => {
  const item = samples.rest();
  return (
    <Card note={item} state={{ pending: new Map<string, ReactionKind>([[item.id, 'like']]) }} />
  );
});

/** A reply draft waits behind 답글: the badge says so. */
export const DraftWaiting = at(() => {
  const item = samples.rest();
  return <Card note={item} state={{ drafts: { [item.id]: '쓰다 만 답글' } }} />;
});

/** Every write unavailable (disabled), as while the account is not connected. */
export const Disabled = at(() => (
  <NoteCard
    note={samples.own()}
    actor={self.id}
    self={self}
    disabled
    revealed={false}
    onToggleReveal={noop}
    onReply={noop}
    onReact={noop}
    onSave={noop}
    onThread={noop}
    onEdit={noop}
    onDelete={noop}
  />
));

/** The delete confirmation, opened under my own note. */
export const DeleteConfirming = at(() => {
  const item = samples.own();
  return <Card note={item} state={{ confirmDelete: item.id }} />;
});

/** A reaction failure, said right under the row that sent it. */
export const FeedbackError = at(() => {
  const item = samples.rest();
  return (
    <Card
      note={item}
      state={{
        actionError: {
          [item.id]: '좋아요는 남겼지만 타임라인을 다시 불러오지 못했어요. 새로고침을 눌러주세요.',
        },
      }}
    />
  );
});

/** The roving keyboard focus on a card (j/k). */
export const KeyboardFocus: Story = {
  render: () => (
    <Column width={622}>
      <div class="timeline">
        <NoteCard
          note={samples.reply()}
          actor={self.id}
          self={self}
          tabindex={0}
          revealed={false}
          onToggleReveal={noop}
          onReply={noop}
          onReact={noop}
          onSave={noop}
          onThread={noop}
          onAuthor={noop}
        />
      </div>
    </Column>
  ),
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelector<HTMLElement>('article.note-card')
      ?.focus({ focusVisible: true } as FocusOptions);
  },
};

/** A short timeline of mixed cards, as they stack with their hairlines. */
export const Timeline: Story = {
  render: () => {
    const items = [
      samples.own(),
      samples.reply(),
      samples.sharedBy(),
      samples.warned(),
      samples.attachments(),
      samples.likedSaved(),
    ];
    const state = feedState([parentNote, ...items], { saved: [items[5].id] });
    return (
      <div class="story-note-widths">
        <For each={[622, 390]}>
          {(width) => (
            <Column width={width} space={width < 600 ? '1rem' : undefined} label={`${width}`}>
              <div class="timeline">
                <For each={items}>
                  {(item) => (
                    <NoteWithReply note={item} state={state} vm={inertVm} onThread={noop} />
                  )}
                </For>
              </div>
            </Column>
          )}
        </For>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect((await canvas.findAllByRole('article')).length).toBe(12);
  },
};
