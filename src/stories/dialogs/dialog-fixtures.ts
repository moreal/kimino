import type { RelationshipState } from '../../application/relationship-types';
import { emptyRelationships } from '../../application/relationship-types';
import type { ActorProfile } from '../../presentation/note-display';
import { people, self } from '../fixtures';

/** Synthetic relationship evidence for dialog stories; nothing here reaches a server. */
export const extra = {
  rin: 'https://example.invalid/people/rin',
  haru: 'https://example.invalid/people/haru',
  bora: 'https://example.invalid/people/bora',
  dami: 'https://example.invalid/people/dami',
};

export const profiles: ActorProfile[] = [
  {
    id: people.sol,
    name: '솔',
    handle: '@sol@example.invalid',
    host: 'example.invalid',
    loaded: 4,
    url: people.sol,
  },
  {
    id: people.june,
    name: '준',
    handle: '@june@example.invalid',
    host: 'example.invalid',
    loaded: 2,
    url: people.june,
  },
  {
    id: people.longName,
    name: '아주아주긴이름을가진작성자의표시이름이계속이어지는경우에도줄바꿈이되어야해요',
    handle: '@a-very-long-display-name-that-keeps-going@example.invalid',
    host: 'example.invalid',
    loaded: 1,
    url: people.longName,
  },
  { id: extra.rin, name: '린', handle: '@rin@example.invalid', host: 'example.invalid', loaded: 0 },
  {
    id: extra.haru,
    name: '하루',
    handle: '@haru@example.invalid',
    host: 'example.invalid',
    loaded: 3,
  },
];

export const selfProfile: ActorProfile = {
  id: self.id,
  name: self.name ?? '미나',
  handle: '@mina@example.invalid',
  host: 'example.invalid',
  loaded: 6,
  url: self.id,
};

const request = (target: string, rejected = false) => ({
  id: `${self.id}/follows/${target.split('/').pop()}`,
  target,
  rejected,
});

/** A loaded graph with one person in every list group. */
export const readyState: RelationshipState = {
  ...emptyRelationships(),
  phase: 'ready',
  following: [people.sol, extra.haru],
  requests: [request(people.sol), request(people.june), request(people.longName, true)],
  uncertain: { [extra.rin]: 'follow' },
  confirmed: { [extra.bora]: 'unfollow' },
};

export const loadingState: RelationshipState = { ...emptyRelationships(), phase: 'loading' };
export const emptyReadyState: RelationshipState = { ...emptyRelationships(), phase: 'ready' };

/** Many following/requested rows, to stress scrolling inside the dialog body. */
export const manyState: RelationshipState = {
  ...emptyRelationships(),
  phase: 'ready',
  following: Array.from({ length: 4 }, (_, i) => `https://group.example/users/member${i}`),
  requests: Array.from({ length: 10 }, (_, i) => request(`https://group.example/users/member${i}`)),
};

export const readBudgetState: RelationshipState = {
  ...readyState,
  readBudget: { pages: 3, items: 120, collection: 'outbox' },
  readPurpose: 'unfollow',
  readTarget: people.sol,
  pending: { [people.sol]: 'unfollow' },
};
