import { createSocialSession, type TimelineGateway } from '../../application/social-session';
import type { TimelineNote } from '../../domain/social';
import type { FeedView } from '../../presentation/feed';
import type { Density, Preferences } from '../../presentation/ports';
import type { SessionStore, StoredSession } from '../../presentation/session-restore';
import { note, people, self } from '../fixtures';

/**
 * A connected account for full-screen stories: an in-memory gateway (nothing reaches a
 * server, every write "succeeds" and changes nothing), a remembered tab record so the App
 * reconnects on mount, and preferences that never touch this browser's storage.
 */
const mine = (id: string, content: string, published: string, extra: Partial<TimelineNote> = {}) =>
  note({
    id: `https://example.invalid/notes/${id}`,
    author: self.id,
    content,
    published,
    ...extra,
  });

export const screenNotes = (): TimelineNote[] => {
  const first = mine(
    'mine-1',
    '<p>커피 한 잔과 함께 시작하는 아침. 오늘 발견한 작은 기쁨을 하나씩 나눠봐요.</p>',
    '2026-09-08T08:00:00Z',
    {
      likedBy: [people.june, people.sol],
      reactions: [
        { kind: 'like', actor: people.june, activity: `${people.june}/likes/1` },
        { kind: 'like', actor: people.sol, activity: `${people.sol}/likes/1` },
      ],
    },
  );
  return [
    note({
      id: 'https://example.invalid/notes/reply-1',
      author: people.sol,
      content: '<p>저도요. 창가에 앉아서 읽으니 같은 글도 다르게 다가오네요.</p>',
      inReplyTo: first.id,
      mentions: [self.id],
      published: '2026-09-08T09:40:00Z',
    }),
    mine(
      'mine-2',
      '<p>좋은 대화는 조금 느려도 괜찮지 않을까요?</p><p>오늘은 알림을 잠시 끄고, 친구들이 남긴 이야기를 천천히 읽고 있어요. 여러분은 어떤 하루를 보내고 있나요?</p>',
      '2026-09-08T09:30:00Z',
    ),
    note({
      id: 'https://example.invalid/notes/reply-2',
      author: people.longName,
      content:
        '<p>아주 긴 답글이에요. 한 줄로는 다 들어가지 않아서 두 줄에서 잘리고 말줄임표로 끝나야 하는 문장입니다. 세 번째 줄까지 이어지면 안 돼요.</p>',
      inReplyTo: first.id,
      mentions: [self.id],
      published: '2026-09-08T09:20:00Z',
    }),
    note({
      id: 'https://example.invalid/notes/june-1',
      author: people.june,
      content:
        '<p>이번 주말에는 동네 책방에 가려고요. 오래 머물 수 있는 작은 공간이 있다는 게 참 좋습니다.</p><p>최근에 읽고 오래 기억에 남은 책이 있나요?</p>',
      published: '2026-09-08T08:30:00Z',
      announcedBy: [self.id],
      reactions: [{ kind: 'share', actor: self.id, activity: `${self.id}/shares/1` }],
    }),
    note({
      id: 'https://example.invalid/notes/june-2',
      author: people.june,
      summary: '책 결말 이야기',
      content: '<p>마지막 장에서 주인공이 결국 고향으로 돌아가요.</p>',
      published: '2026-09-08T08:10:00Z',
    }),
    first,
  ];
};

const gateway = (): TimelineGateway => {
  const load = async () => ({
    actor: self,
    notes: screenNotes(),
    activities: [],
    deleted: [],
    diagnostics: { ignored: 0, rejected: 0 },
  });
  return {
    loadTimeline: load,
    loadRecent: load,
    publishNote: async () => undefined,
    react: async () => undefined,
    withdrawReaction: async () => undefined,
    deleteNote: async () => undefined,
    noteExists: async () => true,
    updateNote: async () => undefined,
  };
};

export const screenSession = () =>
  createSocialSession(() => gateway(), { now: () => new Date().toISOString() });

/** A tab record for the synthetic account: the App reconnects it on mount. */
export function rememberedTab(place: { view?: FeedView; thread?: string } = {}): SessionStore {
  let record: StoredSession | undefined = {
    actorUrl: self.id,
    token: 'story-only',
    view: place.view ?? 'all',
    ...(place.thread ? { thread: place.thread } : {}),
  };
  return {
    read: () => record,
    write: (next) => ((record = next), true),
    clear: () => (record = undefined),
  };
}

export function memoryPreferences(density: Density = 'comfortable'): Preferences {
  const values = new Map<string, string>();
  return {
    read: (key) => values.get(key) ?? '',
    write: (key, value) => (values.set(key, value), true),
    readSaved: () => ['https://example.invalid/notes/june-1'],
    writeSaved: () => true,
    readMuted: () => [],
    writeMuted: () => true,
    readDensity: () => density,
    writeDensity: () => true,
    readRevealWarned: () => false,
    writeRevealWarned: () => true,
  };
}
