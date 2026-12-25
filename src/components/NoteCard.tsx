import { createEffect, Show } from 'solid-js';
import type { Actor, ReactionKind, TimelineNote } from '../domain/social';
import { actorLabelOf, actorName } from '../presentation/actor-name';
import { safeHttpUrl } from '../presentation/links';
import { isEdited, replyCueText } from '../presentation/note-display';
import {
  shareScope,
  visibilityInfo,
  visibilityText,
  visibilityWord,
} from '../presentation/note-body';
import { absoluteTime, relativeTime } from '../presentation/time';
import { copy } from '../presentation/copy';
import { readingCopy } from '../presentation/copy-reading';
import { avatarInitial } from '../presentation/view-flags';
import { cn } from '~/lib/utils';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Badge } from '~/components/ui/badge';
import Icon from './Icons';
import { useClock } from '../presentation/solid/clock';
import NoteActions from './NoteActions';
import NoteBody from './NoteBody';

/** The quiet lines around a note: who shared it, what it answers, when it was edited. */
const context = 'note-context flex w-fit max-w-full gap-1.5 text-xs text-muted-foreground';
const cue =
  'reply-context rounded-sm py-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 touch:min-h-11 touch:items-center';
/** On a phone the name is text-high but 44px to the thumb: padding outside the text's box. */
const authorClass =
  'author min-h-0 min-w-0 shrink truncate rounded-sm text-left font-semibold outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 touch:-mx-3 touch:-my-3 touch:min-w-11 touch:px-3 touch:py-3';

export default function NoteCard(props: {
  note: TimelineNote;
  actor?: string;
  /** The connected account: the one author whose name and username are known. */
  self?: Actor;
  onReply: (note: TimelineNote) => void;
  onThread?: (note: TimelineNote) => void;
  onOpenParent?: (note: TimelineNote) => void;
  /** Opens the in-app author sheet; without it the name links to the profile on its server. */
  onAuthor?: (author: string) => void;
  onReact?: (note: TimelineNote, kind: ReactionKind) => void;
  onSave?: (note: TimelineNote) => void;
  /** Offered on the reader's own notes only; deleting always goes through a confirmation. */
  onEdit?: (note: TimelineNote) => void;
  onDelete?: (note: TimelineNote) => void;
  confirmingDelete?: boolean;
  onCancelDelete?: () => void;
  deleteRef?: (el: HTMLButtonElement) => void;
  /** The loaded parent, so the reply cue can say whose note this answers and with what words. */
  parent?: Pick<TimelineNote, 'author' | 'content' | 'summary'>;
  /** The parent is known to be gone: the cue says so and offers no link to a 410. */
  parentGone?: boolean;
  /** Deliberately hidden locally: neither quote its body nor link around the filter. */
  parentHidden?: boolean;
  /**
   * The parent is the card drawn right above this one (a conversation column): the cue
   * would only repeat what the eye already sees, so it is left off.
   */
  parentAdjacent?: boolean;
  /**
   * Every loaded note is the reader's own: the "내 글" badge and the handle would repeat the
   * same fact on every card, so both stay off until someone else's note is loaded.
   */
  soloAuthor?: boolean;
  saved?: boolean;
  replies?: number;
  disabled?: boolean;
  focused?: boolean;
  /** Which reaction on this note is in flight; only that button shows the pending state. */
  pending?: ReactionKind;
  /** A reaction failure to show right under the action row. */
  feedback?: string;
  /** Whether an unsent reply draft exists, so the reply button can point to it. */
  hasDraft?: boolean;
  /** Roving tab stop for list keyboard navigation: 0 for the current card, -1 for the rest. */
  tabindex?: number;
  /** Content-warning reveal held by the view model, so it survives re-reads. */
  revealed: boolean;
  onToggleReveal: (id: string) => void;
}) {
  const now = useClock();
  const name = () => actorName(props.note.author, props.self);
  const author = () => name().primary;
  let feedbackEl: HTMLElement | undefined;
  // A tap near the bottom edge would otherwise push its own feedback below the fold.
  createEffect(
    () => props.feedback,
    (feedback) => {
      if (feedback) feedbackEl?.scrollIntoView({ block: 'nearest' });
    },
  );
  const own = () => !!props.actor && props.note.author === props.actor;
  const permalink = () => safeHttpUrl(props.note.url || props.note.id);
  const parentLink = () => safeHttpUrl(props.note.inReplyTo);
  const sharedBy = () =>
    copy.sharedBy(props.note.announcedBy.map((id) => actorLabelOf(id, props.self)).join(', '));
  /** "author: first words · 원글 보기" once the parent is loaded; the bare marker otherwise. */
  const parentCue = () =>
    props.parent ? replyCueText(props.note, props.parent, props.self) : copy.openParent;
  const time = () => (
    <time datetime={props.note.published} title={absoluteTime(props.note.published)}>
      {relativeTime(props.note.published, now())}
    </time>
  );
  return (
    <article
      class={cn(
        'note-card @container/card flex gap-3 border-b px-(--page) pt-4 pb-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset compact:pt-1.5 compact:pb-0.5',
        props.focused && 'note-card--focused',
      )}
      aria-label={copy.noteBy(author())}
      data-note={props.note.id}
      tabindex={props.tabindex}
    >
      <Avatar aria-hidden="true">
        <AvatarFallback>{avatarInitial(author())}</AvatarFallback>
      </Avatar>
      <div class="note-body min-w-0 flex-1">
        <Show when={props.note.announcedBy.length}>
          {/* One line: a long list of sharers ends in "…", and the title keeps every name. */}
          <p class={cn(context, 'shared-by')} title={sharedBy()}>
            <Icon name="repeat" class="mt-0.5 size-3" />
            <span class="truncate">{sharedBy()}</span>
          </p>
        </Show>
        <header class="note-header flex min-w-0 items-baseline gap-2">
          <Show
            when={props.onAuthor}
            fallback={
              <a
                class={authorClass}
                href={safeHttpUrl(props.note.author)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {author()}
              </a>
            }
          >
            <button
              type="button"
              class={authorClass}
              aria-label={copy.actor.open(author())}
              title={copy.actor.open(author())}
              onClick={() => props.onAuthor?.(props.note.author)}
            >
              {author()}
            </button>
          </Show>
          {/* The address, after the name: two people with the same name on different servers
              stay apart, and a name that is only a username still shows its server. */}
          <Show when={!props.soloAuthor && name().secondary}>
            {(handle) => (
              <span
                class="author-handle min-w-0 shrink-2 truncate text-xs text-muted-foreground"
                title={handle()}
              >
                {handle()}
              </span>
            )}
          </Show>
          {/* On a one-person server every handle shares the host; the word says whose note
              this is without asking the reader to compare IRIs or read a colour - unless
              every loaded note is mine, when it would say nothing at all. */}
          <Show when={own() && !props.soloAuthor}>
            <Badge variant="secondary" class="own-badge self-center" title={copy.own.badgeLabel}>
              {copy.own.badge}
            </Badge>
          </Show>
          <Show
            when={permalink()}
            fallback={
              <span class="timestamp shrink-0 text-xs text-muted-foreground">{time()}</span>
            }
          >
            <a
              class="timestamp shrink-0 rounded-sm text-xs text-muted-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              href={permalink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.permalink}
            >
              {time()}
            </a>
          </Show>
          {/* Who can read it, once, in the meta line after the time. The word is drawn for
              everyone; the reader hears the whole sentence instead. */}
          <Show when={props.note.visibility !== 'public'}>
            <Badge
              variant="secondary"
              class="visibility-badge self-center px-1.5 font-normal"
              title={visibilityText(props.note.visibility)}
            >
              <Icon name={visibilityInfo(props.note.visibility).icon} />
              <span class="visibility-word" aria-hidden="true">
                {visibilityWord(props.note.visibility)}
              </span>
              <span class="sr-only">{visibilityText(props.note.visibility)}</span>
            </Badge>
          </Show>
        </header>
        <Show when={props.note.inReplyTo && !props.parentAdjacent}>
          <Show
            when={props.parent && props.onOpenParent}
            fallback={
              <Show
                when={parentLink() && !props.parentGone && !props.parentHidden}
                fallback={
                  <span class={cn(context, cue)}>
                    <Icon name="corner-down-right" class="mt-0.5 size-3" />
                    {props.parentHidden
                      ? readingCopy.hiddenParent
                      : props.parentGone
                        ? copy.parentDeleted
                        : copy.parentUnavailable}
                  </span>
                }
              >
                <a
                  class={cn(context, cue, 'underline underline-offset-4')}
                  href={parentLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="corner-down-right" class="mt-0.5 size-3" />
                  {copy.openParent}
                  <Icon name="external" class="mt-0.5 size-3" />
                </a>
              </Show>
            }
          >
            <button
              type="button"
              class={cn(context, cue, 'reply-context--button hover:underline')}
              onClick={() => props.onOpenParent?.(props.note)}
            >
              <Icon name="corner-down-right" class="mt-0.5 size-3" />
              {parentCue()}
            </button>
          </Show>
        </Show>
        <NoteBody
          focused={props.focused}
          note={props.note}
          revealed={props.revealed}
          onToggleReveal={props.onToggleReveal}
        />
        {/* An edit is dated: "수정됨" alone would not say whether it happened just now or
            long after the note was read. */}
        <Show when={isEdited(props.note)}>
          <span class={cn(context, 'note-edited mt-1')}>
            <Icon name="pencil" class="mt-0.5 size-3" />
            {copy.editedAt(relativeTime(props.note.updated, now()))}
            <time
              class="sr-only"
              datetime={props.note.updated}
              title={absoluteTime(props.note.updated)}
            >
              {absoluteTime(props.note.updated)}
            </time>
          </span>
        </Show>
        {/* What sharing this note would do, said before the control that does it. */}
        <Show when={shareScope(props.note.visibility)}>
          {(scope) => <p class="share-scope mt-2 text-xs text-muted-foreground">{scope()}</p>}
        </Show>
        <NoteActions
          note={props.note}
          actor={props.actor}
          author={author()}
          onReply={props.onReply}
          onThread={props.onThread}
          onReact={props.onReact}
          onSave={props.onSave}
          saved={props.saved}
          replies={props.replies}
          disabled={props.disabled}
          pending={props.pending}
          hasDraft={props.hasDraft}
          own={own()}
          onEdit={props.onEdit}
          onDelete={props.onDelete}
          confirming={props.confirmingDelete}
          onCancelDelete={props.onCancelDelete}
          deleteRef={props.deleteRef}
        />
        <Show when={props.feedback}>
          <p
            role="alert"
            class="note-feedback mt-1 rounded-lg bg-destructive/10 px-3 py-2 text-destructive"
            ref={(el) => (feedbackEl = el)}
          >
            {props.feedback}
          </p>
        </Show>
      </div>
    </article>
  );
}
