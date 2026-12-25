import type { JSX } from '@solidjs/web';
import { cn } from '~/lib/utils';
import Icon from './Icons';

/** A link that leaves the app: a new tab, no referrer, and the icon that says so. */
export default function ExternalLink(props: {
  href?: string;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <a
      class={cn(
        'inline-flex items-center gap-1 rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
        props.class,
      )}
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {props.children}
      <Icon name="external" class="size-3" />
    </a>
  );
}
