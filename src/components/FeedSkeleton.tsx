import { For } from 'solid-js';
import { Skeleton } from '~/components/ui/skeleton';

/** Placeholder cards shown while the first timeline loads. */
export default function FeedSkeleton() {
  return (
    <div class="skeleton-list" aria-hidden="true">
      <For each={[0, 1, 2]}>
        {() => (
          <div class="flex gap-3 border-b px-(--page) py-4">
            <Skeleton class="size-8 rounded-full" />
            <div class="grid flex-1 gap-3 py-1">
              <Skeleton class="h-3 w-1/3" />
              <Skeleton class="h-3" />
              <Skeleton class="h-3" />
            </div>
          </div>
        )}
      </For>
    </div>
  );
}
