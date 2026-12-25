import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import type { Attachment, TimelineNote } from '../domain/social';
import { safeContent } from '../infrastructure/sanitize';
import { createImageResource } from '../presentation/image-resource';
import { useImageRead, createImageObjectUrl } from '../presentation/solid/image-read-context';
import { contentCopy } from '../presentation/copy';
import { warnedRevealed } from '../presentation/note-display';
import { useRevealWarned } from '../presentation/solid/reveal-preference';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import ExternalLink from './ExternalLink';
import Icon from './Icons';
import WarningGate from './WarningGate';
import {
  attachmentAction,
  attachmentAlt,
  attachmentKindLabel,
  attachmentSummary,
  hasContentWarning,
} from '../presentation/note-body';

/** One attachment row; media is never fetched until the reader asks for it. */
function AttachmentRow(props: { attachment: Attachment; noteId: string; restricted: boolean }) {
  const reader = useImageRead();
  const protectedRead = () => props.restricted && !!reader?.enabled();
  const [source, setSource] = createSignal<string>();
  const [loaded, setLoaded] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  let image: HTMLImageElement | undefined;
  let disposed = false;
  const resource = createImageResource({
    load: (signal) => reader!.load(props.noteId, props.attachment.url, signal),
    createResource: createImageObjectUrl,
    update: (state) => {
      image = undefined;
      setSource(state.url);
      setLoaded(state.phase === 'loading' || state.phase === 'ready');
      setLoading(state.phase === 'loading' || state.phase === 'ready');
      setFailed(state.phase === 'failed');
    },
  });
  const hide = () => {
    resource.hide();
    image = undefined;
    setSource(undefined);
    setLoaded(false);
    setLoading(false);
    setFailed(false);
  };
  createEffect(
    () => [props.attachment.url, props.noteId, protectedRead(), reader?.identity()] as const,
    () => hide(),
  );
  onCleanup(() => {
    disposed = true;
    resource.dispose();
    image = undefined;
  });
  const alt = () => attachmentAlt(props.attachment);
  return (
    <li class="attachment py-1 pr-1 pl-3 not-first:border-t" data-kind={props.attachment.kind}>
      <div class="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
        <span class="flex items-center gap-1.5 font-medium text-muted-foreground">
          <Icon name={props.attachment.kind} />
          {attachmentKindLabel(props.attachment.kind)}
        </span>
        <span
          class={cn(
            'attachment-alt min-w-0 flex-1 wrap-anywhere',
            !props.attachment.alt && 'attachment-alt--none text-muted-foreground',
          )}
        >
          {alt()}
        </span>
        <Show
          when={props.attachment.kind === 'image'}
          fallback={
            <ExternalLink href={props.attachment.url} class="px-2 touch:min-h-11">
              {attachmentAction(props.attachment.kind)}
            </ExternalLink>
          }
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (loaded()) {
                hide();
                return;
              }
              if (protectedRead()) {
                void resource.show();
              } else {
                setFailed(false);
                setLoading(true);
                setSource(props.attachment.url);
                setLoaded(true);
              }
            }}
          >
            {loaded()
              ? contentCopy.hideImage
              : failed()
                ? contentCopy.retryImage
                : contentCopy.loadImage}
          </Button>
        </Show>
      </div>
      <Show when={failed()}>
        <p class="py-2 text-destructive" role="alert">
          {contentCopy.imageFailed}
        </p>
      </Show>
      <Show when={loading()}>
        <p class="py-2 text-muted-foreground" role="status">
          {contentCopy.imageLoading}
        </p>
      </Show>
      <Show when={props.attachment.kind === 'image' && loaded() && source()}>
        <img
          class="attachment-image my-2 block h-auto max-w-full rounded-md bg-muted"
          src={source()}
          alt={props.attachment.alt ?? ''}
          loading="lazy"
          decoding="async"
          referrerpolicy="no-referrer"
          ref={(element) => {
            image = element;
          }}
          onLoad={(event) => {
            if (!disposed && event.currentTarget === image) setLoading(false);
          }}
          onError={(event) => {
            if (disposed || event.currentTarget !== image) return;
            if (protectedRead()) resource.failed(source());
            else {
              image = undefined;
              setSource(undefined);
              setLoading(false);
              setLoaded(false);
              setFailed(true);
            }
          }}
        />
      </Show>
    </li>
  );
}

/** Body of a note (the card's header carries its visibility): content warning gate, sanitized text, attachments on demand. */
export default function NoteBody(props: {
  /** The post a conversation was opened for reads one step larger. */
  focused?: boolean;
  note: TimelineNote;
  /**
   * The per-note toggle behind a content warning, held by the view model so a re-read of
   * the timeline does not close it again. With the browser preference that opens every
   * warned note, the same toggle closes this one instead.
   */
  revealed: boolean;
  onToggleReveal: (id: string) => void;
}) {
  const alwaysOpen = useRevealWarned();
  const expanded = () => warnedRevealed(alwaysOpen(), props.revealed);
  const toggle = () => props.onToggleReveal(props.note.id);
  const warned = () => hasContentWarning(props.note);
  const body = () => (
    <>
      <div
        class={cn(
          'note-content py-1',
          props.focused
            ? 'text-lg/relaxed in-[.thread-panel]:text-base/relaxed compact:text-base/relaxed'
            : 'text-base/relaxed in-[.thread-panel]:text-sm/relaxed compact:text-sm/relaxed',
        )}
        innerHTML={safeContent(props.note.content)}
      />
      <Show when={props.note.attachments.length}>
        <ul
          class="mt-2 mb-1 overflow-hidden rounded-lg border"
          aria-label={contentCopy.attachmentsLabel(attachmentSummary(props.note.attachments))}
        >
          <For each={props.note.attachments}>
            {(attachment) => (
              <AttachmentRow
                attachment={attachment}
                noteId={props.note.id}
                restricted={
                  props.note.visibility !== 'public' && props.note.visibility !== 'unlisted'
                }
              />
            )}
          </For>
        </ul>
      </Show>
    </>
  );
  return (
    <>
      <Show when={warned()} fallback={body()}>
        <WarningGate summary={props.note.summary!} expanded={expanded()} onToggle={toggle} />
        <Show when={expanded()}>{body()}</Show>
      </Show>
    </>
  );
}
