import type { ImageDraft } from '../../domain/images';
import type { ImageUploadState } from '../../application/image-types';
import type { FailureMessage } from '../../presentation/copy-failures';
import { note, people, self } from '../fixtures';

/** Two tiny synthetic PNGs (generated, not photographs): a dusk landscape and a portrait. */
export const landscape =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAABN0lEQVR42t3Pa0vCABTG8eeTZLZ9gFJ38dIXrCiKSudspvMyXc621r2EIIggiCAIIggiCCIIggh6ldCbSIqRWj7B7+XhnPPHa2uRGl7209TwvJuhhqcdjRoetzRqeNjMUsP9uk4Nd36OGm69JWq4cQ1quG4a1HDl5KnhsrFMDRd2gRrO60VqOLNMajitmtRwUi5Rw3GpTA1HxQo1HBaq1HCQt6ihZVjUsJerUcO2XqeGjaxNDX5mhRrcdIManIUGNdjzDgtxXO2E2lxzAIkpNSBUZlcHhJhSfgDmjPu3hKTSDQhJua0w7f2y97vdg5CQPzKmvP75dKsnMJKQvqJPrnXvm/09geCj2oQfRL8/7giIS9QQjseoIazGqLUDotQwrESp/YMAOUINITlCDSFpjBp/wFBslNobtHWR2+M5XzIAAAAASUVORK5CYII=';
export const portrait =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAwCAIAAAD2JU9CAAAAqUlEQVR42u3Nxw3CUBQFUZdIJZRDQ+TgSHDEmCgWFEEH1zwJRujrS7OeE2TNAytAsbS+Y7FYUt2wHMbi8orFYlFxwWKxMD9jOYxtDh0Wi633JyyHsdWuxerHXs/u83qw5faoM2F6xWKLrNGZML1yGJuntc6E6RWLzZJKZ8L0ymFsGpc6E6ZXLDaJCp0J0ysWG4e5zoTpFYuNhgOdCdOrP8O+mMc85rHf9wY6inBgqZRi2gAAAABJRU5ErkJggg==';

export function image(id: string, overrides: Partial<ImageDraft> = {}): ImageDraft {
  return { id, dataUrl: landscape, mediaType: 'image/png', bytes: 368, alt: '', ...overrides };
}

export const twoImages: ImageDraft[] = [
  image('a', { alt: '해 질 녘 언덕 위로 분홍빛 하늘이 번진 풍경' }),
  image('b', { dataUrl: portrait, bytes: 226 }),
];

export const uploads: Record<string, ImageUploadState> = {
  a: { phase: 'uploading' },
  b: { phase: 'unresolved', location: 'https://example.invalid/uploads/b' },
  c: { phase: 'ready' },
  d: { phase: 'uncertain' },
};

export const shortDraft = '오늘 산책길에 본 노을이 정말 예뻤어요. 다들 저녁 맛있게 드세요!';

export const longDraft = Array.from(
  { length: 6 },
  () => '읽기 전용 미리보기로 둘러보다가 직접 연결해 보니, 타임라인이 훨씬 차분하게 느껴져요.',
).join(' ');

export const publishFailure: FailureMessage = {
  text: '서버가 요청을 거부했어요 (403). 토큰이 만료되었거나 권한이 없을 수 있어요. 다시 연결해 주세요.',
  detail: 'POST outbox → 403',
};

export const parent = note({
  author: people.sol,
  content: '<p>이번 주말에 다 같이 한강에서 돗자리 펴고 책 읽을 사람? 📚</p>',
  mentions: [people.june],
});
export const followersParent = note({
  author: people.june,
  visibility: 'followers',
  content: '<p>팔로워에게만 보이는 글이에요. 다음 모임 장소는 여기서만 정할게요.</p>',
});
export const warnedParent = note({
  author: people.sol,
  summary: '영화 결말 언급',
  content: '<p>마지막 장면에서 주인공이 결국 돌아오지 않아요.</p>',
});
export const ownNote = note({
  author: self.id,
  content: '<p>새 클라이언트로 첫 글을 올려 봐요. 반가워요!</p>',
  visibility: 'followers',
});
