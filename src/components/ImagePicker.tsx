import type { JSX } from '@solidjs/web';
import { createEffect, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import type { ImageDraft } from '../domain/images';
import type { ImageUploadState } from '../application/image-types';
import type { ComposeVisibility } from '../domain/social';
import {
  imageAccept,
  imageAudienceAllowed,
  imageDraftProblem,
  imageFileProblem,
  imageLimits,
  imageMediaType,
  imageSelectionProblem,
  localImagePreview,
} from '../presentation/image-authoring';
import { imageProblemText, imageUploadText, mediaCopy } from '../presentation/copy-media';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import { Spinner } from '~/components/ui/spinner';
import { Textarea } from '~/components/ui/textarea';
import Disclosure from './Disclosure';
import Icon from './Icons';

const quiet = 'text-xs text-muted-foreground wrap-anywhere';

export interface ImagePickerProps {
  images: readonly ImageDraft[];
  uploads: Readonly<Record<string, ImageUploadState>>;
  enabled: boolean;
  privateEnabled?: boolean;
  visibility: ComposeVisibility;
  busy: boolean;
  onAdd: (image: Omit<ImageDraft, 'id'>) => void;
  onRemove: (id: string) => void;
  onAlt: (id: string, alt: string) => void;
  onResolve: (id: string) => Promise<void>;
  onReading: (busy: boolean) => void;
}

/**
 * The two places the picker shows up in a form. `toolbar` is the add button (and the count once
 * something is chosen); the composer puts it in its action bar beside the other writing tools.
 * `body` is the group the chosen images live in - their previews, descriptions and status, and
 * what an upload will do - which sits with the draft, under the text.
 */
export interface ImagePickerParts {
  toolbar: JSX.Element;
  body: JSX.Element;
}

/**
 * One picker, rendered in two parts that share their state. Call it once from the owning
 * component's body (it creates signals and cleanups in that owner) and place each part once.
 */
export function createImagePicker(props: ImagePickerProps): ImagePickerParts {
  const [error, setError] = createSignal('');
  const [reading, setReading] = createSignal(false);
  const [resolving, setResolving] = createSignal<string>();
  const allowed = () =>
    props.enabled && imageAudienceAllowed(props.visibility, props.privateEnabled);
  let input: HTMLInputElement | undefined;
  let fieldset: HTMLFieldSetElement | undefined;
  let toolbarEl: HTMLDivElement | undefined;
  let reader: FileReader | undefined;
  let generation = 0;
  let disposed = false;
  const setReadingState = (value: boolean) => {
    setReading(value);
    props.onReading(value);
  };
  const cancelReading = () => {
    generation++;
    reader?.abort();
    reader = undefined;
    // Cancellation observes the current read; it does not subscribe to future reads.
    if (untrack(reading)) setReadingState(false);
  };
  createEffect(allowed, (value) => {
    if (!value) cancelReading();
  });
  onCleanup(() => {
    const wasReading = untrack(reading);
    disposed = true;
    generation++;
    reader?.abort();
    reader = undefined;
    // Solid 2 cleanup runs inside an owned scope: never write signals there.
    if (wasReading) queueMicrotask(() => props.onReading(false));
  });

  async function selectFiles(files: readonly File[]) {
    if (!files.length || !allowed() || props.busy || reading()) return;
    setError('');
    if (props.images.length + files.length > imageLimits.count) {
      setError(imageProblemText('count'));
      return;
    }
    for (const file of files) {
      const problem = imageFileProblem(file);
      if (problem) {
        setError(imageProblemText(problem));
        return;
      }
    }
    const current = ++generation;
    const focusedAtSelection = document.activeElement;
    const firstNewIndex = props.images.length;
    const active = () => !disposed && current === generation && allowed();
    setReadingState(true);
    try {
      const additions: ImageDraft[] = [];
      for (const [index, file] of files.entries()) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const next = new FileReader();
          reader = next;
          next.onload = () => (typeof next.result === 'string' ? resolve(next.result) : reject());
          next.onerror = () => reject();
          next.onabort = () => reject();
          next.readAsDataURL(file);
        });
        if (!active()) return;
        const image: ImageDraft = {
          id: `selection-${current}-${index}`,
          dataUrl,
          mediaType: imageMediaType(file.type)!,
          bytes: file.size,
          alt: '',
        };
        const problem = imageDraftProblem(image);
        if (problem) {
          setError(imageProblemText(problem));
          return;
        }
        additions.push(image);
      }
      const problem = imageSelectionProblem([...props.images, ...additions]);
      if (problem) {
        setError(imageProblemText(problem));
        return;
      }
      for (const { id: _id, ...image } of additions) props.onAdd(image);
      queueMicrotask(() =>
        requestAnimationFrame(() => {
          // Guide the explicit add action to its description without stealing focus
          // if the writer has moved elsewhere while the file was being read.
          if (!active() || document.activeElement !== focusedAtSelection) return;
          const alt = fieldset?.querySelectorAll<HTMLTextAreaElement>('.image-picker-alt textarea')[
            firstNewIndex
          ];
          alt?.focus({ preventScroll: true });
          alt?.scrollIntoView({ block: 'nearest' });
        }),
      );
    } catch {
      if (active()) setError(mediaCopy.readFailed);
    } finally {
      if (current === generation && !disposed) {
        reader = undefined;
        setReadingState(false);
      }
    }
  }

  async function resolveUpload(id: string) {
    if (resolving() || props.busy || !props.enabled) return;
    setError('');
    setResolving(id);
    const current = generation;
    try {
      await props.onResolve(id);
    } catch {
      if (!disposed && current === generation) setError(mediaCopy.resolveFailed);
    } finally {
      if (!disposed) setResolving(undefined);
    }
  }

  function removeImage(id: string, index: number, button: HTMLElement) {
    const restore = document.activeElement === button;
    props.onRemove(id);
    if (!restore) return;
    queueMicrotask(() =>
      requestAnimationFrame(() => {
        if (disposed || !fieldset?.isConnected || document.activeElement !== document.body) return;
        const descriptions = fieldset.querySelectorAll<HTMLTextAreaElement>(
          '.image-picker-alt textarea:not(:disabled)',
        );
        const target =
          descriptions[Math.min(index, descriptions.length - 1)] ??
          toolbarEl?.querySelector<HTMLButtonElement>('button:not(:disabled)') ??
          fieldset.closest('form')?.querySelector<HTMLTextAreaElement>('.compose-input textarea');
        target?.focus();
      }),
    );
  }

  const scopeAllowed = () => imageAudienceAllowed(props.visibility, props.privateEnabled);
  const offered = () => props.enabled || props.images.length > 0;

  const toolbar = (
    <Show
      when={offered()}
      fallback={
        // Where the add button would be, a quiet note says why there is none.
        <Disclosure class="pl-2.5" summary={mediaCopy.helpHeading}>
          <p class={cn('image-picker-help', quiet)}>
            {!scopeAllowed() ? mediaCopy.scope : mediaCopy.unsupported}
          </p>
        </Disclosure>
      }
    >
      <div class="flex flex-wrap items-center gap-1" ref={(el) => (toolbarEl = el)}>
        <Button
          variant="ghost"
          aria-busy={reading() ? 'true' : undefined}
          disabled={
            reading() || !allowed() || props.busy || props.images.length >= imageLimits.count
          }
          onClick={() => input?.click()}
        >
          <Show when={reading()} fallback={<Icon name="image" />}>
            <Spinner role="presentation" aria-label={undefined} aria-hidden="true" />
          </Show>
          {mediaCopy.add}
        </Button>
        <Show when={props.images.length > 0}>
          <span class="pr-2 text-muted-foreground tabular-nums">
            {mediaCopy.count(props.images.length)}
          </span>
        </Show>
        <input
          ref={(el) => {
            input = el;
          }}
          hidden
          type="file"
          accept={imageAccept}
          multiple
          tabindex={-1}
          aria-label={mediaCopy.add}
          disabled={!allowed() || props.busy || reading()}
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = '';
            void selectFiles(files);
          }}
        />
      </div>
    </Show>
  );

  const body = (
    <fieldset
      class="image-picker grid min-w-0 grid-cols-1 gap-2 empty:hidden"
      ref={(el) => (fieldset = el)}
    >
      <legend class="sr-only">{mediaCopy.legend}</legend>
      {/* Why the add button is off is said where the images would go; the limits wait
          until something is chosen, next to what an upload will do. */}
      <Show when={offered() && (!scopeAllowed() || !props.enabled)}>
        <p class={cn('image-picker-help', quiet)}>
          {!scopeAllowed() ? mediaCopy.scope : mediaCopy.unsupported}
        </p>
      </Show>
      <Show when={reading()}>
        <p role="status" class={cn('image-picker-status', quiet)}>
          {mediaCopy.reading}
        </p>
      </Show>
      <Show when={error()}>
        <p role="alert" class="text-destructive">
          {error()}
        </p>
      </Show>
      <Show when={props.images.length > 0}>
        <p class={cn('image-picker-help', quiet)}>{mediaCopy.altHelp}</p>
        <ol class="grid gap-3" aria-label={mediaCopy.list}>
          <For each={props.images} keyed={(image) => image.id}>
            {(image, index) => (
              <li class="flex items-start gap-3 rounded-lg border bg-background p-3">
                <Show when={localImagePreview(image())}>
                  {(src) => (
                    <img
                      class="image-picker-preview aspect-4/3 h-auto w-30 shrink-0 rounded-md bg-muted object-cover @max-[420px]/column:w-22"
                      src={src()}
                      alt={image().alt || mediaCopy.preview(index() + 1)}
                      width={120}
                      height={90}
                    />
                  )}
                </Show>
                <div class="grid min-w-0 flex-1 gap-2">
                  <label class="image-picker-alt grid gap-1.5 font-medium">
                    <span>{mediaCopy.altLabel(index() + 1)}</span>
                    <Textarea
                      class="min-h-0 font-normal phone:scroll-mb-[calc(56px+0.75rem+env(safe-area-inset-bottom))]"
                      rows={2}
                      maxlength={imageLimits.alt}
                      value={image().alt}
                      disabled={props.busy || !props.enabled}
                      onInput={(event) => props.onAlt(image().id, event.currentTarget.value)}
                    />
                  </label>
                  <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p
                      class={cn(
                        'image-picker-status min-w-0 flex-[1_1_12rem]',
                        quiet,
                        /^(unresolved|uncertain)$/.test(props.uploads[image().id]?.phase ?? '') &&
                          'text-amber-700 dark:text-amber-400',
                      )}
                      role="status"
                      data-phase={props.uploads[image().id]?.phase ?? 'local'}
                    >
                      {imageUploadText(props.uploads[image().id])}
                    </p>
                    <div class="image-picker-actions ml-auto flex flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        class="order-1 hover:text-destructive"
                        disabled={props.busy || !!resolving()}
                        onClick={(event) => removeImage(image().id, index(), event.currentTarget)}
                      >
                        {mediaCopy.remove(index() + 1)}
                      </Button>
                      <Show
                        when={
                          props.uploads[image().id]?.phase === 'unresolved' &&
                          props.uploads[image().id]?.location
                        }
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          aria-busy={resolving() === image().id ? 'true' : undefined}
                          disabled={props.busy || !!resolving() || !props.enabled}
                          onClick={() => void resolveUpload(image().id)}
                        >
                          {resolving() === image().id ? mediaCopy.resolving : mediaCopy.resolve}
                        </Button>
                      </Show>
                    </div>
                  </div>
                </div>
              </li>
            )}
          </For>
        </ol>
        <div class="grid gap-1">
          <Show when={props.enabled}>
            <p class={cn('image-picker-disclosure', quiet)}>
              {props.visibility === 'public' || props.visibility === 'unlisted'
                ? mediaCopy.beforeSubmit
                : mediaCopy.beforePrivateSubmit}
            </p>
          </Show>
          <p class={cn('image-picker-help', quiet)}>{mediaCopy.limits}</p>
        </div>
      </Show>
    </fieldset>
  );

  return { toolbar, body };
}
