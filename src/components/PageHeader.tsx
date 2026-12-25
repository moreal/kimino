import { relationshipCopy } from '../presentation/copy-relationships';
import { Show } from 'solid-js';
import type { FeedState } from '../presentation/feed-view-model';
import { actorLabelOf } from '../presentation/actor-name';
import { copy } from '../presentation/copy';
import { readingCopy } from '../presentation/copy-reading';
import FailureAlert from './FailureAlert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { InputGroup, InputGroupInput } from '~/components/ui/input-group';
import Icon from './Icons';

/**
 * One compact row: wordmark (small screens only) + view name, inline search and refresh.
 * Below it, at most one line of preview status and a non-sticky, dismissible page alert.
 */
export default function PageHeader(props: {
  state: FeedState;
  onRefresh: () => void;
  onConnectAccount: () => void;
  onDismissError: () => void;
  onQuery: (query: string) => void;
  onClearFilter: () => void;
  onManageHidden: () => void;
  onPeople: () => void;
  /** Opens the connected account's sheet (below the desktop width, where the column is hidden). */
  onAccount?: () => void;
  /** The heading, decided with the thread placement (the list name while a thread sits aside). */
  title: string;
  /** The list is on screen, so search applies to it. */
  listVisible: boolean;
  /** Desktop: the conversation sits in the right column. */
  threadAside?: boolean;
}) {
  let searchInput: HTMLInputElement | undefined;
  return (
    <>
      <header class="page-header group/header sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 border-b bg-background/85 px-(--page) backdrop-blur-lg phone:min-h-12 phone:pr-1">
        <div class="flex min-w-0 flex-1 items-baseline gap-2 phone:group-has-[#feed-search:focus,#feed-search:not(:placeholder-shown)]/header:hidden">
          <span
            class="hidden font-semibold tracking-tight text-muted-foreground after:ml-2 after:content-['·'] phone:inline"
            aria-hidden="true"
          >
            kimino
          </span>
          <h1
            id="page-heading"
            tabindex={-1}
            class="truncate rounded-sm font-heading text-base font-semibold outline-none focus-visible:underline focus-visible:underline-offset-4"
          >
            {props.title}
          </h1>
        </div>
        <div class="flex min-w-0 items-center justify-end gap-2 phone:gap-0 phone:group-has-[#feed-search:focus,#feed-search:not(:placeholder-shown)]/header:flex-1">
          <Button
            variant="ghost"
            class="people-open phone:px-2"
            disabled={!props.state.actor || props.state.connecting}
            onClick={() => props.onPeople()}
            aria-haspopup="dialog"
          >
            {relationshipCopy.open}
          </Button>
          <Show when={props.listVisible}>
            {/* The label wraps the icon (a tap on it opens the field); the clear control is a
                sibling, so it is never a click on the label. On a phone the field is only its
                icon until it is focused or holds a query. */}
            <InputGroup class="search-field group/search w-60 min-w-32 shrink phone:h-11 phone:w-11 phone:min-w-11 phone:border-transparent phone:focus-within:w-full phone:focus-within:border-input phone:has-[input:not(:placeholder-shown)]:w-full phone:has-[input:not(:placeholder-shown)]:border-input phone:dark:bg-transparent">
              <label
                class="search-label flex h-full shrink-0 cursor-text items-center justify-center pl-2.5 text-muted-foreground phone:w-10.5 phone:pl-0 phone:text-foreground"
                for="feed-search"
              >
                <Icon name="search" />
                <span class="sr-only">{copy.search}</span>
              </label>
              <InputGroupInput
                id="feed-search"
                type="search"
                class="pl-2 phone:h-full phone:min-h-0 phone:pl-0 phone:not-focus:placeholder-shown:w-0 phone:not-focus:placeholder-shown:flex-none phone:not-focus:placeholder-shown:p-0 phone:not-focus:placeholder-shown:opacity-0 [&::-webkit-search-cancel-button]:appearance-none"
                placeholder={copy.searchPlaceholder}
                aria-describedby="feed-search-help"
                value={props.state.query}
                ref={(el: HTMLInputElement) => (searchInput = el)}
                onValueChange={(value) => props.onQuery(value)}
                onKeyDown={(event) => {
                  // The browser's own Escape empties a search field; this makes it certain,
                  // and keeps the key from leaving the field's owner.
                  if (event.key !== 'Escape' || !props.state.query) return;
                  event.preventDefault();
                  props.onQuery('');
                }}
              />
              <span id="feed-search-help" class="sr-only">
                {copy.searchHelp}
              </span>
              <Show when={props.state.query}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="search-clear"
                  aria-label={copy.clearSearch}
                  title={copy.clearSearch}
                  onClick={() => {
                    props.onQuery('');
                    searchInput?.focus();
                  }}
                >
                  <Icon name="close" />
                </Button>
              </Show>
            </InputGroup>
          </Show>
          <Show when={!props.state.demo && props.state.actor}>
            {(actor) => (
              <Button
                variant="ghost"
                size="icon"
                class="account-button wide:hidden"
                aria-label={copy.accountButton(actorLabelOf(actor().id, actor()))}
                title={copy.accountButton(actorLabelOf(actor().id, actor()))}
                aria-haspopup="dialog"
                onClick={() => props.onAccount?.()}
              >
                <Icon name="person" />
              </Button>
            )}
          </Show>
          <Show when={!props.state.demo && props.state.actor}>
            <Button
              variant="ghost"
              size="icon"
              class="refresh-button"
              disabled={props.state.refreshing}
              aria-busy={props.state.refreshing ? 'true' : undefined}
              onClick={() => props.onRefresh()}
              aria-label={copy.refreshLabel}
              title={copy.refreshLabel}
            >
              <Icon name="refresh" class={props.state.refreshing ? 'animate-spin' : undefined} />
            </Button>
          </Show>
        </div>
      </header>
      <Show when={props.state.demo}>
        <div class="demo-pill flex items-center justify-between gap-3 border-b bg-muted/50 px-(--page) py-1 text-sm text-muted-foreground">
          <span class="min-w-0 flex-1">{copy.demoBanner}</span>
          <Button
            variant="ghost"
            size="sm"
            class="-mr-2.5 text-foreground"
            onClick={() => props.onConnectAccount()}
          >
            {copy.demoBannerAction}
            <Icon name="arrow-right" />
          </Button>
        </div>
      </Show>
      <Show when={props.state.mutedAuthors.length}>
        <div class="reading-filter flex flex-wrap items-center justify-between gap-x-2 border-b bg-muted/50 px-(--page) py-1 text-sm text-muted-foreground">
          <span>{readingCopy.hidden(props.state.mutedAuthors.length)}</span>
          <Button
            variant="ghost"
            size="sm"
            class="-mr-2.5 text-foreground"
            aria-haspopup="dialog"
            onClick={() => props.onManageHidden()}
          >
            {readingCopy.manage(props.state.mutedAuthors.length)}
          </Button>
        </div>
      </Show>
      <Show when={props.state.authorFilter}>
        {(filter) => (
          <div class="border-b px-(--page) py-2">
            <Badge
              variant="secondary"
              role="status"
              class="filter-chip h-auto max-w-full py-0 pr-0"
            >
              <Icon name="filter" />
              <span class="min-w-0 truncate">{copy.actor.filtering(filter().name)}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={copy.actor.clearFilter}
                title={copy.actor.clearFilter}
                onClick={() => props.onClearFilter()}
              >
                <Icon name="close" />
              </Button>
            </Badge>
          </div>
        )}
      </Show>
      <Show when={props.state.threadMissing && !props.threadAside}>
        <p class="missing-parent border-b bg-muted/50 px-(--page) py-3 text-sm text-muted-foreground">
          {copy.missingSelection}
        </p>
      </Show>
      <Show when={props.state.error}>
        <FailureAlert
          class="mx-(--page) my-3 w-auto"
          heading={copy.alertHeading}
          lines={[props.state.error]}
          detail={props.state.errorDetail}
          action={() => (
            <Button
              variant="ghost"
              size="icon-sm"
              class="page-error-dismiss"
              aria-label={copy.dismiss}
              onClick={() => props.onDismissError()}
            >
              <Icon name="close" />
            </Button>
          )}
        />
      </Show>
    </>
  );
}
