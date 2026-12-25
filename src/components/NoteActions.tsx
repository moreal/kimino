import { createSignal, Show } from 'solid-js';
import type { ReactionKind, TimelineNote } from '../domain/social';
import { copy, joinLine } from '../presentation/copy';
import { reactedBy, withCount } from '../presentation/note-display';
import { cn } from '~/lib/utils';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import Icon from './Icons';

/**
 * The row's steps are the card's own width (`CONTAINER_STEPS.card` in design-tokens.ts), so a
 * reply nested in a narrow panel folds by what it has, not by the window: under 512px my own
 * card tucks 수정/삭제 behind 관리, under 440px a counted control folds its word, under 388px
 * the words step down a size, under 350px 저장 folds too, under 300px others' words fold.
 */
const action =
  'border-0 px-2 font-normal text-muted-foreground aria-pressed:text-foreground @max-[512px]/card:gap-1 @max-[512px]/card:px-1 @max-[388px]/card:text-xs @max-[388px]/card:gap-0.5';

/**
 * The reply / share / like / save / thread row under a note card. Every control names what
 * it does in its accessible name at every width; the card's width decides which
 * words are drawn. A reaction that is in effect keeps its shape and carries a filled icon or state label,
 * so the state never rests on hue alone.
 *
 * My own note adds 수정 and 삭제. In a card under the `fold` step (the reading column of an
 * 1100-1280 window, the thread panel, a phone) those two fold behind one 관리 disclosure at
 * the end of the first row, so a card is one row of actions tall; the disclosure opens them
 * inline, Escape closes it (not while a delete confirmation is open), and the stylesheet
 * alone decides which of the two shapes is drawn. On narrower cards a share or 대화
 * that carries a count keeps its icon and count and folds its word, so six controls still
 * share one line; the word stays in the accessible name.
 */
export default function NoteActions(props: {
  note: TimelineNote;
  actor?: string;
  author: string;
  onReply: (note: TimelineNote) => void;
  onThread?: (note: TimelineNote) => void;
  onReact?: (note: TimelineNote, kind: ReactionKind) => void;
  onSave?: (note: TimelineNote) => void;
  saved?: boolean;
  replies?: number;
  disabled?: boolean;
  pending?: ReactionKind;
  hasDraft?: boolean;
  /** The reader wrote this note: only then are the edit and delete controls offered. */
  own?: boolean;
  onEdit?: (note: TimelineNote) => void;
  /** Opens the delete confirmation. Deleting itself never happens from this row. */
  onDelete?: (note: TimelineNote) => void;
  /** The delete confirmation for this note is open, so its control says so. */
  confirming?: boolean;
  /** Closes that confirmation; Escape on the delete control backs out the same way. */
  onCancelDelete?: () => void;
  /** Focus target for the delete control, so cancelling the confirmation can come back. */
  deleteRef?: (el: HTMLButtonElement) => void;
}) {
  const [manageOpen, setManageOpen] = createSignal(false);
  let manageToggle: HTMLButtonElement | undefined;
  const closeManage = () => {
    setManageOpen(false);
    manageToggle?.focus();
  };
  const liked = () => reactedBy(props.note, 'like', props.actor);
  const shared = () => reactedBy(props.note, 'share', props.actor);
  const likes = () => props.note.likedBy.length;
  const shares = () => props.note.announcedBy.length;
  const likeLabel = () => (liked() ? copy.reactions.liked : copy.reactions.like);
  const shareLabel = () => (shared() ? copy.reactions.shared : copy.reactions.share);
  const saveLabel = () => (props.saved ? copy.reactions.saved : copy.reactions.save);
  /** A counted control keeps its number and folds its word first; the name keeps both. */
  const word = (counted = false, foldable = false) =>
    cn(
      'action-label',
      counted && '@max-[440px]/card:sr-only',
      foldable && !props.own && '@max-[300px]/card:sr-only',
    );
  const foldsSave = () => props.own && !!(props.onEdit || props.onDelete);
  const save = (folded = false) => (
    <Button
      variant="ghost"
      size="sm"
      class={cn(
        action,
        'save-button',
        folded
          ? 'save-button--folded hidden @max-[350px]/card:inline-flex'
          : foldsSave() && '@max-[350px]/card:hidden',
      )}
      aria-pressed={props.saved ? 'true' : 'false'}
      aria-label={saveLabel()}
      title={saveLabel()}
      onClick={() => props.onSave?.(props.note)}
    >
      <Icon name="bookmark" filled={props.saved} />
      <span class={word(false, true)}>{saveLabel()}</span>
    </Button>
  );
  return (
    <footer
      class="note-actions mt-1 compact:mt-0 -ml-2 flex flex-wrap items-center gap-y-1 @max-[512px]/card:-ml-1"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        // While the delete confirmation is open, Escape here backs out of it - as it does
        // inside the confirmation - instead of falling through to the list and leaving the
        // confirmation open with its control off screen mid-decision.
        if (props.confirming) {
          if (!props.onCancelDelete) return;
          event.preventDefault();
          props.onCancelDelete();
          return;
        }
        if (!manageOpen()) return;
        event.preventDefault();
        closeManage();
      }}
    >
      <Button
        variant="ghost"
        size="sm"
        class={cn(action, 'reply-button')}
        disabled={props.disabled}
        onClick={() => props.onReply(props.note)}
        aria-label={copy.reply.label(props.author)}
        title={copy.reply.action}
      >
        <Icon name="reply" />
        <span class="action-label">{copy.reply.action}</span>
        <Show when={props.hasDraft}>
          <Badge variant="secondary" class="draft-badge">
            {copy.reply.draft}
          </Badge>
        </Show>
      </Button>
      <Show when={props.onReact}>
        <Button
          variant="ghost"
          size="sm"
          class={cn(action, 'reaction-button share-button')}
          aria-pressed={shared() ? 'true' : 'false'}
          aria-busy={props.pending === 'share' ? 'true' : undefined}
          aria-label={withCount(shareLabel(), shares())}
          data-count={shares() || undefined}
          title={shareLabel()}
          disabled={props.disabled}
          onClick={() => props.onReact?.(props.note, 'share')}
        >
          <Icon name="repeat" class={props.pending === 'share' ? 'animate-pulse' : undefined} />
          <span class={word(!!shares(), true)}>{shareLabel()}</span>
          <Show when={shares()}>
            <span class="count tabular-nums">{shares()}</span>
          </Show>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          class={cn(action, 'reaction-button like-button')}
          aria-pressed={liked() ? 'true' : 'false'}
          aria-busy={props.pending === 'like' ? 'true' : undefined}
          aria-label={withCount(likeLabel(), likes())}
          data-count={likes() || undefined}
          title={likeLabel()}
          disabled={props.disabled}
          onClick={() => props.onReact?.(props.note, 'like')}
        >
          <Icon
            name="heart"
            filled={liked()}
            class={props.pending === 'like' ? 'animate-pulse' : undefined}
          />
          <span class={word(!!likes(), true)}>{copy.reactions.like}</span>
          <Show when={likes()}>
            <span class="count tabular-nums">{likes()}</span>
          </Show>
        </Button>
      </Show>
      <Show when={props.onSave}>{save()}</Show>
      {/* Without a count the name says what pressing it does; with one, the count is the
          name's second word ("대화 12") and the title says what it counts. */}
      <Show when={props.onThread}>
        <Button
          variant="ghost"
          size="sm"
          class={cn(action, 'thread-button')}
          data-thread={props.note.id}
          data-count={props.replies || undefined}
          aria-label={props.replies ? withCount(copy.thread, props.replies) : copy.threadOpen}
          title={props.replies ? joinLine(copy.thread, copy.threadScope) : copy.threadOpen}
          onClick={() => props.onThread?.(props.note)}
        >
          <Icon name="chat-stack" />
          <span class={word(!!props.replies)}>{copy.thread}</span>
          <Show when={props.replies}>
            <span class="count tabular-nums">{props.replies}</span>
          </Show>
        </Button>
      </Show>
      {/* Managing my own note comes after the five everyone gets, so the reading actions
          keep their place and their targets at every width. */}
      <Show when={props.own && (props.onEdit || props.onDelete)}>
        <Button
          variant="ghost"
          size="sm"
          class={cn(action, 'manage-toggle ml-auto hidden @max-[512px]/card:inline-flex')}
          aria-label={copy.own.manageLabel}
          aria-expanded={manageOpen() ? 'true' : 'false'}
          title={copy.own.manageLabel}
          ref={(el: HTMLButtonElement) => (manageToggle = el)}
          onClick={() => setManageOpen((open) => !open)}
        >
          <Icon name="more" />
          <span class="action-label">{copy.own.manage}</span>
        </Button>
      </Show>
      <div
        class={cn(
          'note-manage-row contents',
          manageOpen() || props.confirming
            ? '@max-[512px]/card:flex @max-[512px]/card:basis-full @max-[512px]/card:gap-3'
            : '@max-[512px]/card:hidden',
        )}
        data-open={manageOpen() || props.confirming ? '' : undefined}
      >
        <Show when={props.own && props.onSave && (props.onEdit || props.onDelete)}>
          {save(true)}
        </Show>
        <Show when={props.own && props.onEdit}>
          <Button
            variant="ghost"
            size="sm"
            class={cn(action, 'edit-button')}
            disabled={props.disabled}
            aria-label={copy.own.editLabel}
            title={copy.own.edit}
            onClick={() => props.onEdit?.(props.note)}
          >
            <Icon name="pencil" />
            <span class="action-label">{copy.own.edit}</span>
          </Button>
        </Show>
        {/* Destructive, so it opens a confirmation instead of acting, and it is never bound to
          a key: `aria-expanded` ties it to the confirmation the card shows below. */}
        <Show when={props.own && props.onDelete}>
          <Button
            variant="ghost"
            size="sm"
            class={cn(
              action,
              'delete-button hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive aria-expanded:text-destructive',
            )}
            disabled={props.disabled}
            aria-label={copy.own.deleteLabel}
            aria-expanded={props.confirming ? 'true' : 'false'}
            title={copy.own.delete}
            ref={(el: HTMLButtonElement) => props.deleteRef?.(el)}
            onClick={() => props.onDelete?.(props.note)}
          >
            <Icon name="trash" />
            <span class="action-label">{copy.own.delete}</span>
          </Button>
        </Show>
      </div>
    </footer>
  );
}
