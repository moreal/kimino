import type { SocialSessionSnapshot } from '../../application/social-session';
import type { Actor, Timeline, TimelineNote } from '../../domain/social';
import {
  deriveFeedState,
  initialLocalState,
  type FeedLocalState,
  type FeedState,
} from '../../presentation/feed-selectors';
import { note, people, self } from '../fixtures';

/** A second, long-named account so the account line and the peek can be stress-tested. */
export const longSelf: Actor = {
  id: 'https://a-very-long-server-name.example.invalid/users/a-rather-long-preferred-username',
  name: '이름이 아주 길어서 한 줄에 다 들어가지 않는 계정',
  preferredUsername: 'a-rather-long-preferred-username',
  inbox: 'https://a-very-long-server-name.example.invalid/inbox',
  outbox: 'https://a-very-long-server-name.example.invalid/outbox',
};

/** Synthetic notes: my own, replies to me (for the peek), and a shared one. */
export const shellNotes = (): TimelineNote[] => {
  const mine = note({
    id: 'https://example.invalid/notes/mine-1',
    author: self.id,
    content: '<p>커피 한 잔과 함께 시작하는 아침. 오늘 발견한 작은 기쁨을 하나씩 나눠봐요.</p>',
    published: '2026-09-08T08:00:00Z',
  });
  return [
    note({
      id: 'https://example.invalid/notes/reply-1',
      author: people.sol,
      content: '<p>저도요. 창가에 앉아서 읽으니 같은 글도 다르게 다가오네요.</p>',
      inReplyTo: mine.id,
      mentions: [self.id],
      published: '2026-09-08T09:40:00Z',
    }),
    note({
      id: 'https://example.invalid/notes/reply-2',
      author: people.longName,
      content:
        '<p>아주 긴 답글이에요. 한 줄로는 다 들어가지 않아서 두 줄에서 잘리고 말줄임표로 끝나야 하는 문장입니다. 세 번째 줄까지 이어지면 안 돼요.</p>',
      inReplyTo: mine.id,
      mentions: [self.id],
      published: '2026-09-08T09:20:00Z',
    }),
    note({
      id: 'https://example.invalid/notes/reply-3',
      author: people.june,
      summary: '스포일러: 책 결말',
      content: '<p>결말 이야기예요.</p>',
      inReplyTo: mine.id,
      mentions: [self.id],
      published: '2026-09-08T09:00:00Z',
    }),
    note({
      id: 'https://example.invalid/notes/june-1',
      author: people.june,
      content: '<p>이번 주말에는 동네 책방에 가려고요.</p>',
      published: '2026-09-08T08:30:00Z',
    }),
    mine,
  ];
};

export const shellTimeline = (notes = shellNotes(), actor: Actor = self): Timeline => ({
  actor,
  notes,
  activities: [],
  deleted: [],
  diagnostics: { ignored: 0, rejected: 0 },
});

/** A connected (non-preview) account's state, derived the way the app derives it. */
export function shellState(
  remote: Partial<SocialSessionSnapshot> = {},
  local: Partial<FeedLocalState> = {},
): FeedState {
  return deriveFeedState(
    {
      demo: false,
      connecting: false,
      refreshing: false,
      actor: self,
      timeline: shellTimeline(),
      loadedAt: new Date().toISOString(),
      ...remote,
    },
    { ...initialLocalState(), ...local },
  );
}

/** The read-only preview's state. */
export const previewState = (local: Partial<FeedLocalState> = {}) =>
  shellState({ demo: true }, local);

/** Before anything is connected: the landing page. */
export const landingState = () =>
  deriveFeedState(
    { demo: false, connecting: false, refreshing: false },
    { ...initialLocalState() },
  );
