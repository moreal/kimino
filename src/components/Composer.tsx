import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import type { Actor, ComposeVisibility, NoteDraft, TimelineNote } from '../domain/social';
import { safeContent } from '../infrastructure/sanitize';
import { contentCopy, copy, joinLine } from '../presentation/copy';
import type { FailureMessage } from '../presentation/copy-failures';
import type { ComposeOptions } from '../presentation/feed-selectors';
import type { ImageDraft } from '../domain/images';
import type { ImageUploadState } from '../application/image-types';
import { createImagePicker } from './ImagePicker';
import { mediaCopy } from '../presentation/copy-media';
import { NOTE_LIMITS } from '../presentation/design-tokens';
import { actorLabelOf } from '../presentation/actor-name';
import { replyAudience, composerAudienceDescription } from '../presentation/reply-audience';
import { replyAudienceCopy } from '../presentation/copy-content';
import {
  effectiveReplyVisibility,
  hasContentWarning,
  replyVisibility,
  replyWarning,
  visibilityInfo,
  visibilityOptions,
  visibilityText,
} from '../presentation/note-body';
import { cn } from '~/lib/utils';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group';
import { Spinner } from '~/components/ui/spinner';
import { Textarea } from '~/components/ui/textarea';
import Disclosure from './Disclosure';
import FailureAlert from './FailureAlert';
import Icon from './Icons';
import WarningGate from './WarningGate';

/** Room kept under a focused field so a phone's fixed tab bar never covers it. */
const clearOfTabs = 'phone:scroll-mb-[calc(56px+0.75rem+env(safe-area-inset-bottom))]';

/**
 * The draft ceiling, the domain's. It is not a `maxlength`: silently swallowing the tail of
 * a pasted paragraph loses words the writer cannot see. The count says how far over it is
 * and the publish button refuses until the draft fits.
 */
const LIMIT = NOTE_LIMITS.content;

/** A rejected publish is shown right here, under the button that sent it; the draft stays. */
export default function Composer(props: {
  replyTo?: TimelineNote;
  /** The connected account, so a reply to my own note names me the way the card does. */
  self?: Actor;
  /**
   * Editing this note instead of writing a new one. The form carries the stored words and
   * warning; the scope is shown but not offered, because an edit rewrites the text of a
   * published note and never its audience.
   */
  editing?: TimelineNote;
  onSubmit: (draft: NoteDraft, replyTo?: TimelineNote) => Promise<void>;
  onCancel?: () => void;
  draft?: string;
  onDraft?: (value: string) => void;
  /** Warning/visibility kept by the owner alongside `draft`; local state otherwise. */
  options?: ComposeOptions;
  onOptions?: (value: ComposeOptions) => void;
  /** The failure of this composer's last publish, owned by the feed view model. */
  error?: FailureMessage;
  autoFocusError?: boolean;
  disabled?: boolean;
  images?: readonly ImageDraft[];
  uploads?: Readonly<Record<string, ImageUploadState>>;
  imageUploadEnabled?: boolean;
  privateImageUploadEnabled?: boolean;
  onAddImage?: (image: Omit<ImageDraft, 'id'>) => void;
  onRemoveImage?: (id: string) => void;
  onImageAlt?: (id: string, alt: string) => void;
  onResolveImage?: (id: string) => Promise<void>;
}) {
  const [localText, setLocalText] = createSignal('');
  const text = () => props.draft ?? localText();
  const setText = (value: string) => {
    setLocalText(value);
    props.onDraft?.(value);
  };
  const limits = () => replyVisibility(props.replyTo);
  /**
   * A reply starts from its parent: the parent's visibility limit and, so a warned
   * conversation stays warned, the parent's own warning. Both stay editable.
   */
  const defaults = (): ComposeOptions => ({
    summary: replyWarning(props.replyTo),
    visibility: limits().initial,
  });
  const [localOptions, setLocalOptions] = createSignal<ComposeOptions>(defaults());
  const options = () => props.options ?? localOptions();
  const setOptions = (patch: Partial<ComposeOptions>) => {
    const next = { ...options(), ...patch };
    setLocalOptions(next);
    props.onOptions?.(next);
  };
  // A persisted or stale choice wider than the parent is narrowed by the domain rule.
  const visibility = (): ComposeVisibility =>
    effectiveReplyVisibility(options().visibility, props.replyTo);
  const audience = () =>
    props.replyTo && !props.editing ? replyAudience(props.replyTo, props.self?.id) : undefined;
  /** The parent's own content warning stays closed in the preview until the writer opens it. */
  const [parentOpen, setParentOpen] = createSignal(false);
  const [warning, setWarning] = createSignal(false);
  const warningOpen = () => warning() || options().summary.length > 0;
  let form: HTMLFormElement | undefined;
  let resizeFrame: number | undefined;
  // A viewport can shrink after the form opens. Keep only this form's current
  // control visible; an unfocused draft must never pull the reader away.
  const keepFocusVisible = () => {
    const focused = document.activeElement;
    if (!(focused instanceof HTMLElement) || !form?.contains(focused)) return;
    if (resizeFrame !== undefined) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = undefined;
      if (focused.isConnected && document.activeElement === focused)
        focused.scrollIntoView({ block: 'nearest' });
    });
  };
  window.addEventListener('resize', keepFocusVisible);
  onCleanup(() => {
    window.removeEventListener('resize', keepFocusVisible);
    if (resizeFrame !== undefined) cancelAnimationFrame(resizeFrame);
  });
  let warningInput: HTMLInputElement | undefined;
  const toggleWarning = () => {
    const opening = !warningOpen();
    if (!opening) setOptions({ summary: '' });
    setWarning(opening);
    // Adding a warning is a request to write one: put the caret in the field it just opened.
    if (opening) queueMicrotask(() => warningInput?.focus());
  };
  /**
   * The main composer starts as a one-line prompt and expands when the writer focuses it.
   * It does not fold back on blur: shrinking under the pointer would move whatever the
   * writer taps next (an option, a card button) away before the click lands.
   */
  const [expanded, setExpanded] = createSignal(false);
  const collapsed = () => !expanded() && !text() && !options().summary && !props.images?.length;
  /** The collapsed prompt of the main composer shows its one line and nothing else. */
  const hidesTools = () => collapsed() && !props.replyTo && !props.editing;
  const [readingImage, setReadingImage] = createSignal(false);
  const [pending, setPending] = createSignal(false);
  /** Past the ceiling the publish is refused here, before a request the server would reject. */
  const over = () => text().length > LIMIT;
  let submitting = false;
  async function submit(event?: Event) {
    event?.preventDefault();
    const draft = text().trim();
    if (
      (!draft && !props.images?.length) ||
      over() ||
      submitting ||
      props.disabled ||
      readingImage()
    )
      return;
    submitting = true;
    setPending(true);
    try {
      const summary = options().summary.trim();
      await props.onSubmit(
        { content: draft, summary: summary || undefined, visibility: visibility() },
        props.replyTo,
      );
      setText('');
      setLocalOptions(defaults());
      setWarning(false);
      setExpanded(false);
    } catch {
      /* The draft stays; the failure is shown in the page alert. */
    } finally {
      submitting = false;
      setPending(false);
    }
  }
  const busy = () => pending() || props.disabled;
  /** The images' add button joins the action bar; their previews stay with the draft. */
  const images = createImagePicker({
    get images() {
      return props.images ?? [];
    },
    get uploads() {
      return props.uploads ?? {};
    },
    get enabled() {
      return !!props.imageUploadEnabled;
    },
    get privateEnabled() {
      return !!props.privateImageUploadEnabled;
    },
    get visibility() {
      return visibility();
    },
    get busy() {
      return !!busy();
    },
    onAdd: (image) => props.onAddImage?.(image),
    onRemove: (id) => props.onRemoveImage?.(id),
    onAlt: (id, alt) => props.onImageAlt?.(id, alt),
    onResolve: (id) => props.onResolveImage?.(id) ?? Promise.resolve(),
    onReading: setReadingImage,
  });
  let errorEl: HTMLElement | undefined;
  // On a phone the composer can sit well below the page alert; bring the failure to the writer.
  createEffect(
    () => props.error,
    (error) => {
      if (!error || !errorEl || props.autoFocusError === false) return;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      errorEl.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      errorEl.focus({ preventScroll: true });
    },
  );
  /**
   * Escape closes a reply composer from anywhere inside it - the text, the warning field,
   * its toggle, the visibility radios - with the same draft-preserving semantics; the owner
   * keeps whatever was typed. Handled on the form so the conversation's own Escape (which
   * checks `defaultPrevented`) never fires instead.
   */
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    if ((!props.replyTo && !props.editing) || !props.onCancel || pending()) return;
    event.preventDefault();
    props.onCancel();
  };
  return (
    <form
      class={cn(
        'composer grid grid-cols-1 gap-3 border-b px-(--page) py-4 text-sm compact:py-3',
        clearOfTabs,
        collapsed() && 'composer--collapsed',
      )}
      onSubmit={submit}
      onKeyDown={onKeyDown}
      ref={(el) => {
        form = el;
        if (!props.replyTo && !props.editing) return;
        queueMicrotask(() =>
          requestAnimationFrame(() => {
            if (!el.isConnected) return;
            // Reveal the whole form when it fits. On a short viewport, the writing
            // position wins over the footer; never scroll the focused caret away.
            el.scrollIntoView({ block: 'nearest' });
            el.querySelector('textarea')?.scrollIntoView({ block: 'nearest' });
          }),
        );
      }}
    >
      <Show when={props.editing}>
        <div class="reply-heading flex items-center gap-2 font-medium">
          <Icon name="pencil" class="text-muted-foreground" />
          <span>{copy.editComposer.heading}</span>
        </div>
      </Show>
      <Show when={props.replyTo}>
        <div class="reply-heading flex items-center gap-2 font-medium">
          <Icon name="reply" class="text-muted-foreground" />
          <span>{copy.composer.replyHeading(actorLabelOf(props.replyTo!.author, props.self))}</span>
        </div>
      </Show>
      <Show when={props.replyTo}>
        {(parent) => (
          <blockquote class="compose-parent max-h-24 overflow-auto border-l-2 pl-3 text-muted-foreground">
            {/* A warning the reader has not opened still stands here: quoting the body into
                the composer would walk straight past the gate the card puts in front of it. */}
            <Show
              when={hasContentWarning(parent())}
              fallback={<div class="line-clamp-2" innerHTML={safeContent(parent().content)} />}
            >
              <WarningGate
                summary={parent().summary!}
                expanded={parentOpen()}
                onToggle={() => setParentOpen((value) => !value)}
              />
              <Show when={parentOpen()}>
                <div class="line-clamp-2" innerHTML={safeContent(parent().content)} />
              </Show>
            </Show>
          </blockquote>
        )}
      </Show>
      <Show when={props.self}>
        {(self) => (
          <p
            class={cn(
              'compose-account hidden text-muted-foreground wrap-anywhere',
              !hidesTools() && 'phone:block',
            )}
          >
            {copy.composer.publishingAs(actorLabelOf(self().id, self()))}
          </p>
        )}
      </Show>
      <Show when={warningOpen()}>
        <label class="compose-warning grid gap-1.5">
          <span class="compose-warning-label flex items-center gap-1.5 font-medium">
            <Icon name="warning" class="text-amber-600 dark:text-amber-400" />
            {contentCopy.warningLabel}
          </span>
          <Input
            type="text"
            placeholder={contentCopy.warningPlaceholder}
            value={options().summary}
            maxlength={NOTE_LIMITS.summary}
            disabled={busy()}
            ref={(el: HTMLInputElement) => (warningInput = el)}
            onValueChange={(summary) => setOptions({ summary })}
          />
        </label>
      </Show>
      <div class="flex items-start gap-3">
        <Avatar aria-hidden="true">
          <AvatarFallback class="text-xs">{copy.composer.self}</AvatarFallback>
        </Avatar>
        <label class="compose-input min-w-0 flex-1">
          <span class="sr-only">
            {props.editing
              ? copy.editComposer.heading
              : props.replyTo
                ? copy.composer.replyLabel
                : copy.composer.newLabel}
          </span>
          {/* An edit starts full, so it asks no question: no placeholder at all. */}
          <Textarea
            class={cn(
              'max-h-[50vh] resize-none bg-background md:text-base',
              clearOfTabs,
              hidesTools()
                ? 'min-h-9 overflow-hidden py-1.5 phone:min-h-11 phone:py-2'
                : 'min-h-20',
            )}
            placeholder={
              props.editing
                ? undefined
                : props.replyTo
                  ? copy.composer.replyPlaceholder
                  : copy.composer.newPlaceholder
            }
            value={text()}
            disabled={busy()}
            onFocus={() => setExpanded(true)}
            onInput={(event) => setText(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key === 'Enter')
                void submit(event);
            }}
          />
        </label>
      </div>
      <Show
        when={!props.editing}
        fallback={<p class="text-xs text-muted-foreground">{mediaCopy.editPreserved}</p>}
      >
        <div class={hidesTools() ? 'hidden' : 'contents'}>{images.body}</div>
      </Show>
      <div class={cn('compose-options grid grid-cols-1 gap-2', hidesTools() && 'hidden')}>
        {/* The scope of a published note is reported, not offered: this client cannot
            reproduce the original recipients faithfully, so an edit leaves them alone. One
            line says so, in place of the picker. */}
        <Show
          when={!props.editing}
          fallback={
            <p class="compose-scope--fixed text-xs text-muted-foreground">
              {copy.editComposer.scopeFixed(visibilityText(props.editing!.visibility))}
            </p>
          }
        >
          <RadioGroup
            class="flex flex-wrap gap-x-4 gap-y-1 @max-[420px]/column:grid @max-[420px]/column:grid-cols-2"
            aria-label={contentCopy.visibilityLegend}
            value={visibility()}
            disabled={busy()}
            onValueChange={(value) => setOptions({ visibility: value as ComposeVisibility })}
          >
            <For each={visibilityOptions}>
              {(option) => (
                <label class="visibility-option flex min-h-7 cursor-pointer items-center gap-2 has-data-disabled:cursor-not-allowed has-data-disabled:text-muted-foreground touch:min-h-11">
                  <RadioGroupItem
                    value={option.value}
                    disabled={limits().disabled.includes(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              )}
            </For>
          </RadioGroup>
          {/* Who the chosen scope reaches, right under the choice. The scope's own word is
              already on the selected cell, so on screen only its meaning is repeated. */}
          <p class="visibility flex items-start gap-2 text-muted-foreground">
            <Icon name={visibilityInfo(visibility()).icon} class="mt-0.5" />
            <span class="sr-only">{visibilityInfo(visibility()).label}</span>{' '}
            <span>{composerAudienceDescription(visibility(), audience())}</span>
          </p>
        </Show>
      </div>
      <Show when={limits().hint}>
        <p class={cn('visibility-limit text-muted-foreground', hidesTools() && 'hidden')}>
          {limits().hint}
        </p>
      </Show>
      <Show when={audience()}>
        {(recipients) => (
          <Show
            when={recipients().available && recipients().recipients.length}
            fallback={
              <div class="reply-audience flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                <strong class="font-medium text-foreground">{replyAudienceCopy.heading}</strong>
                <p>
                  {recipients().available ? replyAudienceCopy.empty : replyAudienceCopy.unavailable}
                </p>
              </div>
            }
          >
            {/* The names say who at a glance; the exact addresses the reply goes to are one
                click away, never guessed into handles. */}
            <Disclosure
              class="reply-audience text-xs"
              summary={
                <>
                  <strong class="shrink-0 font-medium text-foreground">
                    {replyAudienceCopy.heading}
                  </strong>
                  <span class="truncate font-normal">
                    {joinLine(...recipients().recipients.map((recipient) => recipient.label))}
                  </span>
                </>
              }
            >
              <ul class="grid gap-0.5 pl-4.5" aria-label={replyAudienceCopy.heading}>
                <For each={recipients().recipients}>
                  {(recipient) => (
                    <li class="flex min-w-0 gap-2">
                      <span class="max-w-[45%] truncate font-medium text-foreground">
                        {recipient.label}
                      </span>{' '}
                      <span class="min-w-0 flex-1 truncate">{recipient.id}</span>
                    </li>
                  )}
                </For>
              </ul>
            </Disclosure>
          </Show>
        )}
      </Show>
      <footer
        class={cn(
          'composer-footer flex flex-wrap items-center justify-between gap-2',
          hidesTools() && 'hidden',
        )}
      >
        {/* The writing tools on the left, the count and the two decisions on the right. */}
        <div class="-ml-2.5 flex min-w-0 flex-wrap items-center gap-1">
          <Button
            variant="ghost"
            aria-pressed={warningOpen() ? 'true' : 'false'}
            onClick={toggleWarning}
            disabled={busy()}
          >
            <Icon
              name="warning"
              class={warningOpen() ? 'text-amber-600 dark:text-amber-400' : undefined}
            />
            {warningOpen() ? contentCopy.removeWarning : contentCopy.addWarning}
          </Button>
          <Show when={!props.editing}>{images.toolbar}</Show>
        </div>
        <div class="ml-auto flex flex-wrap items-center justify-end gap-2">
          {/* The number itself is not a live region: it would speak on every keystroke.
              Only crossing the ceiling is worth interrupting a writer for. */}
          <span
            class={cn(
              'character-count text-xs tabular-nums',
              over() ? 'font-medium text-destructive' : 'text-muted-foreground phone:hidden',
            )}
          >
            {text().length.toLocaleString()} / {LIMIT.toLocaleString()}
            <Show when={over()}> · {contentCopy.overLimit}</Show>
          </span>
          <span aria-live="polite" class="sr-only">
            {over() ? contentCopy.overLimitHelp : ''}
          </span>
          <Button
            type="submit"
            class="order-2"
            aria-busy={pending() ? 'true' : undefined}
            disabled={
              busy() || readingImage() || over() || (!text().trim() && !props.images?.length)
            }
          >
            <Show when={pending()}>
              <Spinner role="presentation" aria-label={undefined} aria-hidden="true" />
            </Show>
            {props.editing
              ? pending()
                ? copy.editComposer.pending
                : copy.editComposer.submit
              : pending()
                ? copy.composer.publishing
                : props.replyTo
                  ? copy.composer.publishReply
                  : copy.composer.publish}
          </Button>
          <Show when={(props.replyTo || props.editing) && props.onCancel}>
            <Button
              variant="ghost"
              class="compose-cancel order-1"
              onClick={() => props.onCancel?.()}
              disabled={busy()}
            >
              {props.editing ? copy.editComposer.cancel : copy.composer.cancel}
            </Button>
          </Show>
        </div>
      </footer>
      <Show when={props.error}>
        {(error) => (
          <FailureAlert
            class="compose-error"
            heading={props.editing ? copy.composer.editFailed : copy.publishFailed}
            lines={[`${error().text} ${copy.draftKept}`]}
            detail={error().detail}
            ref={(el) => (errorEl = el)}
          />
        )}
      </Show>
      {/* The keys are for a keyboard: a touch screen without one is told only what it keeps. */}
      <p
        class={cn(
          'draft-hint text-right text-xs text-muted-foreground',
          hidesTools() && 'hidden',
          !text() && 'pointer-coarse:hidden',
        )}
      >
        <Show when={text()}>
          <span>{copy.composer.draftKeptHere}</span>
        </Show>
        <span class={cn('pointer-coarse:hidden', text() && "before:mx-1 before:content-['·']")}>
          {joinLine(
            props.editing ? copy.composer.submitKeyEdit : copy.composer.submitKey,
            props.replyTo || props.editing ? copy.composer.escapeCloses : '',
          )}
        </span>
      </p>
      {/* What the "수정됨" marker depends on, once, behind a disclosure: it is the same on
          every edit, so it is not printed in full on every edit. */}
      <Show when={props.editing}>
        <Disclosure class="edit-marker-hint text-xs" summary={copy.editComposer.hintSummary}>
          <p class="pl-4.5">{copy.editComposer.hint}</p>
        </Disclosure>
      </Show>
    </form>
  );
}
