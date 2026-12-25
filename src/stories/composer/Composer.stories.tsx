import type { JSX } from '@solidjs/web';
import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, waitFor, within } from 'storybook/test';
import Composer from '../../components/Composer';
import { asyncNoop, noop, self } from '../fixtures';
import {
  followersParent,
  longDraft,
  ownNote,
  parent,
  publishFailure,
  shortDraft,
  twoImages,
  uploads,
  image,
  warnedParent,
} from './composer-fixtures';
import './composer-stories.css';

type Props = Parameters<typeof Composer>[0];

/** The main composer sits in the timeline column under `.main-composer`. */
function Column(props: { children: JSX.Element; caption?: string }) {
  return (
    <div class="sb-column">
      {props.caption ? <p class="sb-caption">{props.caption}</p> : null}
      {props.children}
    </div>
  );
}

const main = (args: Props) => (
  <Column>
    <div class="main-composer">
      <Composer {...args} />
    </div>
  </Column>
);

/** A reply or edit opens under its card, inside the card's own frame. */
const inline = (kind: 'reply' | 'edit') => (args: Props) => (
  <Column>
    <div class="sb-card-stub">
      <strong>{kind === 'reply' ? '솔' : '미나'}</strong> · 글 카드 자리
    </div>
    <div class={kind === 'reply' ? 'inline-reply' : 'inline-edit'}>
      <Composer {...args} />
    </div>
  </Column>
);

const meta = {
  title: 'Composer/Composer',
  component: Composer,
  parameters: { layout: 'fullscreen' },
  args: { self, onSubmit: asyncNoop, onDraft: noop, onOptions: noop },
  render: main,
} satisfies Meta<typeof Composer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The feed's one-line prompt before the writer first focuses it. */
export const Collapsed: Story = {};

/** Focused and empty: the visibility picker, warning toggle and footer unfold. */
export const Expanded: Story = {
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('textbox');
    box.focus();
    await waitFor(() => expect(canvasElement.querySelector('.composer--collapsed')).toBeNull());
  },
};

/** A short draft: the publish button is live and the count shows. */
export const WithDraft: Story = { args: { draft: shortDraft } };

/** A long draft, wrapping and growing the field. */
export const LongDraft: Story = { args: { draft: longDraft } };

/** Past the ceiling: the count turns to the danger hue and the button is off. */
export const OverLimit: Story = { args: { draft: 'ㄱ'.repeat(5_020) } };

/** A content warning with its own labelled field above the text. */
export const WithWarning: Story = {
  args: {
    draft: shortDraft,
    options: { summary: '음식 사진', visibility: 'public' },
  },
};

/** A narrower scope: followers only. */
export const FollowersOnly: Story = {
  args: { draft: shortDraft, options: { summary: '', visibility: 'followers' } },
};

/**
 * A publish in flight: the button keeps its width with a spinner over its label, and every
 * other control is held (the picker keeps its colour; it is busy, not refused).
 */
export const Busy: Story = {
  args: { draft: shortDraft, onSubmit: () => new Promise<undefined>(() => {}) },
  play: async ({ canvasElement }) => {
    const submit = canvasElement.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    submit.click();
    await waitFor(() => expect(submit.getAttribute('aria-busy')).toBe('true'));
  },
};

/** Held from outside (another write is running): no spinner on this form's own button. */
export const Held: Story = { args: { draft: shortDraft, disabled: true } };

/** A rejected publish under the button that sent it; the draft stays. */
export const PublishFailed: Story = {
  args: { draft: shortDraft, error: publishFailure, autoFocusError: false },
};

/** Images enabled and none selected yet: the add button, the count and the limits. */
export const ImagesEmpty: Story = {
  args: { draft: shortDraft, imageUploadEnabled: true },
};

/** Two selected images, one described and one not. */
export const ImagesSelected: Story = {
  args: { draft: shortDraft, imageUploadEnabled: true, images: twoImages },
};

/** Every upload phase a selected image can be in. */
export const ImageUploadPhases: Story = {
  args: {
    draft: shortDraft,
    imageUploadEnabled: true,
    images: [
      image('a', { alt: '업로드 중인 이미지' }),
      image('b', { alt: '확인이 필요한 이미지' }),
      image('c', { alt: '업로드된 이미지' }),
      image('d'),
    ],
    uploads,
    disabled: false,
  },
};

/** Images are not offered on this server: one quiet disclosure explains why. */
export const ImagesUnavailable: Story = { args: { draft: shortDraft } };

/** Images are enabled, but this scope cannot carry them. */
export const ImagesOutOfScope: Story = {
  args: {
    draft: shortDraft,
    imageUploadEnabled: true,
    options: { summary: '', visibility: 'direct' },
  },
};

/** The inline reply, quoting its parent; the recipients' names on one line. */
export const Reply: Story = {
  render: inline('reply'),
  args: { replyTo: parent, onCancel: noop },
};

/** The recipient addresses opened under their names. */
export const ReplyAudienceOpen: Story = {
  render: inline('reply'),
  args: { replyTo: parent, onCancel: noop },
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLDetailsElement>('details.reply-audience')!.open = true;
  },
};

/** A reply with a draft: cancel sits next to the primary action. */
export const ReplyWithDraft: Story = {
  render: inline('reply'),
  args: { replyTo: parent, onCancel: noop, draft: shortDraft },
};

/** Replying to a followers-only note narrows the picker and says why. */
export const ReplyNarrowed: Story = {
  render: inline('reply'),
  args: { replyTo: followersParent, onCancel: noop },
};

/** The parent's own warning stays closed in the quote. */
export const ReplyToWarned: Story = {
  render: inline('reply'),
  args: { replyTo: warnedParent, onCancel: noop },
};

/** Editing my own note: the scope is reported, not offered. */
export const Edit: Story = {
  render: inline('edit'),
  args: {
    editing: ownNote,
    draft: '새 클라이언트로 첫 글을 올려 봐요. 반가워요! (맞춤법 고침)',
    onCancel: noop,
  },
};

/** An edit the server refused. */
export const EditFailed: Story = {
  render: inline('edit'),
  args: {
    editing: ownNote,
    draft: '새 클라이언트로 첫 글을 올려 봐요.',
    onCancel: noop,
    error: publishFailure,
    autoFocusError: false,
  },
};

/** Marks elements inside the rendered story with a forced pseudo state. */
function force(canvas: HTMLElement, selector: string, state: string, index = 0) {
  canvas.querySelectorAll(selector)[index]?.classList.add(`pseudo-${state}`);
}

/**
 * The toolbar's interaction states in one capture: a hovered and a pressed picker cell, the
 * keyboard ring on a third, the hovered warning toggle and the hovered cancel.
 */
export const InteractionStates: Story = {
  render: inline('reply'),
  args: { replyTo: parent, onCancel: noop, draft: shortDraft },
  play: async ({ canvasElement }) => {
    force(canvasElement, '.visibility-option', 'hover', 1);
    force(canvasElement, '.visibility-option', 'active', 2);
    force(canvasElement, '.visibility-option [role="radio"]', 'focus-visible', 3);
    force(canvasElement, '.composer-footer button', 'hover');
    force(canvasElement, '.compose-cancel', 'hover');
  },
};

/** Every control in the composer drawn hovered at once. */
export const AllHovered: Story = {
  args: {
    draft: shortDraft,
    imageUploadEnabled: true,
    images: twoImages.slice(0, 1),
    options: { summary: '음식 사진', visibility: 'public' },
  },
  parameters: { pseudo: { hover: true } },
};

/** Keyboard focus on the warning field, the text and a picker cell. */
export const KeyboardFocus: Story = {
  args: { draft: shortDraft, options: { summary: '음식 사진', visibility: 'public' } },
  play: async ({ canvasElement }) => {
    force(canvasElement, '.compose-warning input', 'focus-visible');
    force(canvasElement, '.visibility-option [role="radio"]', 'focus-visible', 2);
  },
};

/** The reply on a phone: the picker folds to 2x2 and the footer drops to two rows. */
export const PhoneReply: Story = {
  render: inline('reply'),
  args: { replyTo: parent, onCancel: noop, draft: shortDraft },
  globals: { viewport: { value: 'phone', isRotated: false } },
};

/** The feed composer on a phone with a warning and an image. */
export const PhoneWithImage: Story = {
  args: {
    draft: shortDraft,
    imageUploadEnabled: true,
    images: twoImages.slice(0, 1),
    options: { summary: '음식 사진', visibility: 'public' },
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
};
