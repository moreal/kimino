import { createSignal, Show } from 'solid-js';
import { connectionCopy as text } from '../presentation/copy';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import Icon from './Icons';

/**
 * One line under the header, right after a connect that left the token in memory: this
 * session ends on reload, and the connect form has an option that would keep it in this tab.
 * It is a reminder, not a prompt - it changes nothing, stores nothing either way, and it is
 * offered at most once per page session so it can be dismissed for good. On a phone the
 * sentence is clipped to one line until 자세히 opens it (the control is hidden elsewhere).
 */
export default function SessionHint(props: {
  shown: boolean;
  onDismiss: () => void;
  class?: string;
}) {
  const [open, setOpen] = createSignal(false);
  return (
    <Show when={props.shown}>
      <div
        class={cn(
          'session-hint flex items-center gap-2 border-b bg-muted/50 px-(--page) text-xs text-muted-foreground',
          props.class,
        )}
      >
        <Icon name="lock" class="size-3.5" />
        <p id="session-hint-text" class={cn('min-w-0 flex-1 py-1.5', !open() && 'phone:truncate')}>
          {text.sessionHint}
        </p>
        <Button
          variant="ghost"
          size="xs"
          class="hidden phone:-my-1 phone:inline-flex"
          aria-expanded={open() ? 'true' : 'false'}
          aria-controls="session-hint-text"
          onClick={() => setOpen((value) => !value)}
        >
          {open() ? text.sessionHintLess : text.sessionHintMore}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          class="-my-0.5 -mr-2 phone:-my-1"
          aria-label={text.sessionHintDismiss}
          title={text.sessionHintDismiss}
          onClick={() => props.onDismiss()}
        >
          <Icon name="close" />
        </Button>
      </div>
    </Show>
  );
}
