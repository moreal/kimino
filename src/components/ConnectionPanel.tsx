import { createEffect, createSignal, For, Show, untrack } from 'solid-js';
import { connectionCopy as text, copy, DEV_SERVER_URL } from '../presentation/copy';
import FailureAlert from './FailureAlert';
import { mediaCopy } from '../presentation/copy-media';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Separator } from '~/components/ui/separator';
import { Spinner } from '~/components/ui/spinner';
import Disclosure from './Disclosure';
import ExternalLink from './ExternalLink';
import Icon from './Icons';

/**
 * Landing: a read-only preview first, then a clearly separated connection form.
 * The compatibility note lives in the landing aside (App renders it).
 */
export default function ConnectionPanel(props: {
  initialUrl: string;
  busy: boolean;
  error: string;
  errorDetail?: string;
  /** `remember` opts this tab into sessionStorage persistence; the default is memory only. */
  onConnect: (url: string, token: string, remember: boolean, mediaMode?: 'oni') => void;
  onExplore: () => void;
}) {
  const [url, setUrl] = createSignal(untrack(() => props.initialUrl));
  const [token, setToken] = createSignal('');
  const [remember, setRemember] = createSignal(false);
  const [mediaEnabled, setMediaEnabled] = createSignal(false);
  let failure: HTMLElement | undefined;
  createEffect(
    () => props.error,
    (error) => {
      if (!error) return;
      queueMicrotask(() =>
        requestAnimationFrame(() => {
          if (!failure?.isConnected) return;
          failure.scrollIntoView({ block: 'nearest' });
          failure.focus({ preventScroll: true });
        }),
      );
    },
  );
  return (
    <section class="connection-panel grid gap-6 p-6 phone:p-4">
      <header class="grid gap-1.5">
        <h1 class="font-heading text-2xl font-semibold tracking-tight">{text.tagline}</h1>
        <p class="text-sm text-muted-foreground">{text.taglineHelp}</p>
      </header>
      <div class="grid gap-2">
        {/* Outlined: an invitation that never competes with the form's one primary. */}
        <Button
          variant="outline"
          size="lg"
          class="justify-self-start phone:w-full"
          onClick={() => props.onExplore()}
          disabled={props.busy}
        >
          {copy.exploreLabel} <Icon name="arrow-right" />
        </Button>
        <p class="text-sm text-muted-foreground">{text.previewHelp}</p>
      </div>
      <Separator />
      <form
        class="connection-form grid gap-4"
        aria-labelledby="connection-heading"
        onSubmit={(event) => {
          event.preventDefault();
          props.onConnect(
            url().trim(),
            token().trim(),
            remember(),
            mediaEnabled() ? 'oni' : undefined,
          );
        }}
      >
        <h2 id="connection-heading" class="font-heading text-base font-medium">
          {text.accountHeading}
        </h2>
        <Disclosure class="connection-guidance" summary={text.credentialsHeading}>
          <div class="grid gap-1 pt-1 pl-4.5">
            <p>{text.credentialsAddress}</p>
            <p>{text.credentialsToken}</p>
            <p>{text.credentialsCompatibility}</p>
          </div>
        </Disclosure>
        <div class="grid gap-2">
          <Label for="actor-url">{text.actorUrlLabel}</Label>
          <Input
            id="actor-url"
            type="url"
            aria-describedby="actor-url-help"
            required
            value={url()}
            onValueChange={(value) => setUrl(value)}
            placeholder={text.actorUrlPlaceholder}
            disabled={props.busy}
            autocomplete="url"
          />
          {/* Under the field, not between label and field: the answer comes after the ask. */}
          <p id="actor-url-help" class="field-help--inline text-sm text-muted-foreground">
            {text.actorUrlHelp}
          </p>
        </div>
        <div class="grid gap-2">
          <Label for="access-token">{text.tokenLabel}</Label>
          <Input
            id="access-token"
            type="password"
            value={token()}
            onValueChange={(value) => setToken(value)}
            placeholder={text.tokenPlaceholder}
            disabled={props.busy}
            autocomplete="off"
          />
        </div>
        <div class="remember-field grid gap-1">
          <Label class="checkbox-label min-h-8 leading-snug touch:min-h-11">
            <Checkbox
              checked={remember()}
              onCheckedChange={(checked) => setRemember(!!checked)}
              disabled={props.busy}
            />
            <span>{text.remember}</span>
          </Label>
          <p class="text-sm text-muted-foreground">
            {remember() ? text.rememberHelp : text.tokenMemory}
          </p>
        </div>
        <Disclosure summary={mediaCopy.connectionOptions}>
          <Label class="checkbox-label min-h-8 leading-snug text-foreground touch:min-h-11">
            <Checkbox
              checked={mediaEnabled()}
              disabled={props.busy}
              onCheckedChange={(checked) => setMediaEnabled(!!checked)}
            />
            <span>{mediaCopy.enable}</span>
          </Label>
          <p>{mediaCopy.enableHelp}</p>
        </Disclosure>
        <Show when={props.error}>
          <FailureAlert
            ref={(element) => (failure = element)}
            heading={text.connectFailed}
            lines={[props.error, text.connectFailedHelp]}
            detail={props.errorDetail}
          />
        </Show>
        <Button
          size="lg"
          class="justify-self-start phone:w-full"
          disabled={props.busy}
          aria-busy={props.busy ? 'true' : undefined}
          type="submit"
        >
          <Show when={props.busy}>
            <Spinner role="presentation" aria-label={undefined} aria-hidden="true" />
          </Show>
          {props.busy ? text.connecting : text.connect}
          <Show when={!props.busy}>
            <Icon name="arrow-right" />
          </Show>
        </Button>
      </form>
      <div class="grid gap-1">
        <Disclosure summary={text.previewPrivacy}>
          <p class="pl-4.5">{text.exploreHelp}</p>
        </Disclosure>
        <Disclosure summary={text.developerSummary}>
          <ol class="grid list-decimal gap-2 pl-8.5">
            <For each={text.developerSteps}>
              {(step) => (
                <li>
                  <For each={step}>
                    {(part) =>
                      typeof part === 'string' ? (
                        part
                      ) : 'code' in part ? (
                        <code class="rounded-sm bg-muted px-1 text-xs wrap-anywhere text-foreground">
                          {part.code}
                        </code>
                      ) : (
                        <ExternalLink href={DEV_SERVER_URL}>{part.link}</ExternalLink>
                      )
                    }
                  </For>
                </li>
              )}
            </For>
          </ol>
        </Disclosure>
      </div>
    </section>
  );
}
