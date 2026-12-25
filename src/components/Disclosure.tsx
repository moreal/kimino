import type { JSX } from '@solidjs/web';
import { cn } from '~/lib/utils';
import Icon from './Icons';

/** A native `<details>` with the one summary style every quiet disclosure in the app shares. */
export default function Disclosure(props: {
  summary: JSX.Element;
  children: JSX.Element;
  class?: string;
  summaryClass?: string;
}) {
  return (
    <details class={cn('group/disclosure text-sm text-muted-foreground', props.class)}>
      <summary
        class={cn(
          'flex w-fit max-w-full items-center gap-1 rounded-md py-1 font-medium outline-none select-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden',
          props.summaryClass,
        )}
      >
        <Icon
          name="chevron-right"
          class="size-3.5 transition-transform group-open/disclosure:rotate-90"
        />
        {props.summary}
      </summary>
      {props.children}
    </details>
  );
}
