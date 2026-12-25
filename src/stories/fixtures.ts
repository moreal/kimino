import type { Actor, TimelineNote } from '../domain/social';

/** Synthetic identities only: stories never reach a server. */
export const self: Actor = {
  id: 'https://example.invalid/people/mina',
  name: '미나',
  preferredUsername: 'mina',
  inbox: 'https://example.invalid/people/mina/inbox',
  outbox: 'https://example.invalid/people/mina/outbox',
};
export const people = {
  sol: 'https://example.invalid/people/sol',
  june: 'https://example.invalid/people/june',
  longName: 'https://example.invalid/people/a-very-long-display-name-that-keeps-going',
};

let sequence = 0;
/** A note with sensible defaults; override any field per story. */
export function note(overrides: Partial<TimelineNote> = {}): TimelineNote {
  sequence += 1;
  return {
    id: `https://example.invalid/notes/${sequence}`,
    author: people.sol,
    content: '<p>오늘은 알림을 잠시 끄고, 친구들이 남긴 이야기를 천천히 읽고 있어요.</p>',
    published: '2026-09-08T09:10:00Z',
    visibility: 'public',
    attachments: [],
    announcedBy: [],
    likedBy: [],
    reactions: [],
    mentions: [],
    ...overrides,
  };
}

/** No-op handlers for required callbacks. */
export const noop = () => undefined;
export const asyncNoop = async () => undefined;
