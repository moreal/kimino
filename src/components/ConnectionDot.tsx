import {
  connectionDotClass,
  connectionLit,
  type ConnectionState,
} from '../presentation/view-flags';
import { cn } from '~/lib/utils';

/** Green only for a real, loaded account; the preview and a reconnecting tab stay grey. */
export default function ConnectionDot(props: { state: ConnectionState; class?: string }) {
  return (
    <span
      class={cn(
        connectionDotClass(props.state),
        'size-2 shrink-0 rounded-full',
        connectionLit(props.state) ? 'bg-emerald-500' : 'bg-muted-foreground/50',
        props.class,
      )}
      aria-hidden="true"
    />
  );
}
