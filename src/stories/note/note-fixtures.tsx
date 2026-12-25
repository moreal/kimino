import { For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { TimelineNote } from '../../domain/social';
import type { FeedState, FeedViewModel } from '../../presentation/feed-view-model';
import { projectConversation } from '../../presentation/feed-selectors';
import { ImageReadContext } from '../../presentation/solid/image-read-context';
import { note, people, self } from '../fixtures';
import './note-stories.css';

/** Synthetic identities and words only: these notes never reach a server. */
export const NOW = '2026-09-08T09:10:00Z';
export const parentNote = note({
  id: 'https://example.invalid/notes/parent',
  author: self.id,
  content: '<p>커피 한 잔과 함께 시작하는 아침. 오늘 발견한 작은 기쁨을 하나씩 나눠봐요.</p>',
  likedBy: [people.june, people.sol],
});

export const samples = {
  rest: () => note(),
  own: () =>
    note({
      author: self.id,
      content:
        '<p>좋은 대화는 조금 느려도 괜찮지 않을까요?</p><p>오늘은 알림을 잠시 끄고, 친구들이 남긴 이야기를 천천히 읽고 있어요.</p>',
    }),
  likedSaved: () =>
    note({
      likedBy: [self.id, people.june],
      announcedBy: [self.id],
      content: '<p>저도요. ☕ 창가에 앉아서 읽으니 같은 글도 다르게 다가오네요.</p>',
    }),
  sharedBy: () =>
    note({
      author: people.june,
      announcedBy: [self.id, people.sol],
      content:
        '<p>이번 주말에는 동네 책방에 가려고요. 오래 머물 수 있는 작은 공간이 있다는 게 참 좋습니다.</p>',
    }),
  reply: () =>
    note({
      inReplyTo: parentNote.id,
      mentions: [self.id],
      content:
        '<p><a href="https://example.invalid/people/mina">@mina</a> 저도요. 창가에 앉아서 읽으니 같은 글도 다르게 다가오네요.</p>',
    }),
  warned: () =>
    note({
      summary: '영화 결말 이야기',
      content: '<p>마지막 장면에서 둘이 다시 만나지 않아서 오히려 좋았어요.</p>',
    }),
  attachments: () =>
    note({
      visibility: 'followers',
      content: '<p>오늘 산책길에 찍은 사진과 녹음이에요.</p>',
      attachments: [
        { kind: 'image', url: 'https://example.invalid/media/1.jpg', alt: '강가의 노을' },
        { kind: 'image', url: 'https://example.invalid/media/2.jpg' },
        { kind: 'audio', url: 'https://example.invalid/media/3.mp3', alt: '빗소리' },
      ],
    }),
  direct: () =>
    note({
      visibility: 'direct',
      mentions: [self.id],
      content: '<p>내일 책방에서 만나요. 2층 창가 자리로 갈게요.</p>',
    }),
  rich: () =>
    note({
      content:
        '<p>요즘 읽는 문장 하나를 옮겨 둡니다.</p><blockquote><p>천천히 읽는 사람만이 같은 길을 두 번 걸을 수 있다.</p></blockquote><p>설정은 이렇게 했어요: <a href="https://example.invalid/guide">설명서 링크</a></p><pre>reading.pace = "slow"</pre>',
    }),
  longName: () =>
    note({
      author: people.longName,
      content: '<p>이름과 주소가 아주 길어도 카드는 흐트러지지 않아야 해요.</p>',
      likedBy: Array.from({ length: 128 }, (_, i) => `https://example.invalid/people/p${i}`),
      announcedBy: Array.from({ length: 12 }, (_, i) => `https://example.invalid/people/s${i}`),
    }),
  unbroken: () =>
    note({
      content:
        '<p>https://example.invalid/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa 그리고ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ</p>',
    }),
  edited: () =>
    note({
      author: self.id,
      updated: '2026-09-08T10:30:00Z',
      content: '<p>오타를 고쳤어요. 이제 제대로 읽혀요.</p>',
    }),
};

/** The widths a card is actually drawn at, with the page spacing each one uses. */
export const FRAMES = [
  { name: '타임라인 열 · 622', width: 622, space: '1.5rem' },
  { name: '대화 패널 · 458', width: 458, space: '1rem' },
  { name: '휴대폰 · 390', width: 390, space: '1rem' },
  { name: '좁은 패널 · 358', width: 358, space: '1rem' },
] as const;

/** Media is never read in a story: an image row stays at its "보기" control. */
const noImages = {
  enabled: () => false,
  identity: () => undefined,
  load: () => Promise.reject(new Error('stories never read media')),
};

/** One column of the reading surface at a fixed width, labelled with that width. */
export function Column(props: {
  width: number;
  space?: string;
  label?: string;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <figure class="story-note-frame">
      {props.label ? <figcaption>{props.label}</figcaption> : undefined}
      <div
        class={props.class ? `story-note-column ${props.class}` : 'story-note-column'}
        style={{ width: `${props.width}px`, '--page': props.space ?? '1.5rem' }}
      >
        <ImageReadContext value={noImages}>{props.children}</ImageReadContext>
      </div>
    </figure>
  );
}

/** The same content in every frame width, side by side, wrapping as the canvas allows. */
export function Widths(props: { children: () => JSX.Element }) {
  return (
    <div class="story-note-widths">
      <For each={FRAMES}>
        {(frame) => (
          <Column width={frame.width} space={frame.space} label={frame.name}>
            {props.children()}
          </Column>
        )}
      </For>
    </div>
  );
}

/** Every view-model command as a no-op: a story draws, it never writes. */
export const inertVm = new Proxy({} as FeedViewModel, {
  get: () => () => undefined,
});

/** A feed state with nothing in flight, narrowed by the fields a story cares about. */
export function feedState(all: TimelineNote[], overrides: Partial<FeedState> = {}): FeedState {
  const byId = new Map(all.map((item) => [item.id, item]));
  const replyCounts = new Map<string, number>();
  for (const item of all) {
    let parent = item.inReplyTo ? byId.get(item.inReplyTo) : undefined;
    while (parent) {
      replyCounts.set(parent.id, (replyCounts.get(parent.id) ?? 0) + 1);
      parent = parent.inReplyTo ? byId.get(parent.inReplyTo) : undefined;
    }
  }
  const base = {
    publishing: new Set<string>(),
    draftImages: {},
    mediaUploads: {},
    imageUploadEnabled: false,
    privateImageUploadEnabled: false,
    imageReadEnabled: false,
    mutedAuthors: [],
    hiddenNoteIds: new Set<string>(),
    emptyBecauseHidden: false,
    moderationOpen: false,
    peopleOpen: false,
    firstFollow: false,
    peopleProfiles: [],
    actor: self,
    demo: true,
    connecting: false,
    refreshing: false,
    loading: false,
    error: '',
    errorDetail: '',
    actionError: {},
    pending: new Map(),
    deleting: new Set<string>(),
    revealed: new Set<string>(),
    notice: '',
    sessionHint: false,
    noticeId: 0,
    helpOpen: false,
    density: 'comfortable',
    revealWarned: false,
    soloAuthor: false,
    view: 'timeline',
    query: '',
    saved: [],
    threadMissing: false,
    drafts: {},
    composeOptions: {},
    all,
    byId,
    replyCounts,
    gone: new Set<string>(),
    notes: all,
    scope: all.length,
    visibleNotes: all,
    remaining: 0,
    lastPage: true,
  };
  return { ...base, ...overrides } as unknown as FeedState;
}

/** The state of an open conversation around `focused`, projected as the app does. */
export function conversationState(all: TimelineNote[], focused: TimelineNote): FeedState {
  return feedState(all, {
    focusedNoteId: focused.id,
    conversation: projectConversation(all, focused),
  } as Partial<FeedState>);
}
