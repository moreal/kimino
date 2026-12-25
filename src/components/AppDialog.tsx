import type { JSX } from '@solidjs/web';
import { createEffect, createMemo } from 'solid-js';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '~/components/ui/dialog';
import Icon from './Icons';
import { canTakeFocus } from './shortcuts';

/**
 * SolidUI's dialog as this app opens it: controlled by the view model, named by its heading,
 * closed by a Korean-labelled button that takes the first focus, and handing focus back to
 * whatever opened it - or to the page heading when that control is gone.
 */
export default function AppDialog(props: {
  open: boolean;
  onClose: () => void;
  title: JSX.Element;
  /** Drawn before the heading, outside its text (an avatar). */
  leading?: JSX.Element;
  closeLabel: string;
  class?: string;
  headerClass?: string;
  closeRef?: (el: HTMLButtonElement) => void;
  children: JSX.Element;
}) {
  let closeButton: HTMLButtonElement | undefined;
  let opener: Element | null = null;
  // Once per opening, not on every change of the state behind `open`; and read while
  // computing, before the dialog's own effect moves focus into it.
  const isOpen = createMemo(() => props.open);
  createEffect(
    () => (isOpen() ? document.activeElement : undefined),
    (element) => {
      if (element !== undefined) opener = element;
    },
  );
  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        initialFocus={() => closeButton}
        finalFocus={() => (canTakeFocus(opener) ? opener : document.getElementById('page-heading'))}
        class={cn(
          'max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain sm:max-w-md phone:top-auto phone:bottom-0 phone:max-h-[calc(100dvh-2rem)] phone:max-w-full phone:translate-y-0 phone:rounded-b-none phone:pb-[calc(1rem+env(safe-area-inset-bottom))]',
          props.class,
        )}
      >
        <header class={cn('flex items-center justify-between gap-3', props.headerClass)}>
          {props.leading}
          <DialogTitle class="min-w-0 flex-1 leading-snug wrap-anywhere">{props.title}</DialogTitle>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={props.closeLabel}
            ref={(el: HTMLButtonElement) => {
              closeButton = el;
              props.closeRef?.(el);
            }}
            onClick={() => props.onClose()}
          >
            <Icon name="close" />
          </Button>
        </header>
        {props.children}
      </DialogContent>
    </Dialog>
  );
}
