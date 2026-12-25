import { contentCopy } from '../presentation/copy';
import { contentWarningLabel } from '../presentation/note-body';
import { Button } from '~/components/ui/button';
import Icon from './Icons';

/**
 * The bar a content warning puts in front of a note's words: the warning itself, and one
 * control that opens or closes what is behind it. The same gate stands on the card and on
 * the parent quoted in a reply composer, so neither walks past a warning the reader has not
 * opened. The body it guards is the caller's: it draws it only while `expanded` is on.
 */
export default function WarningGate(props: {
  summary: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div class="content-warning my-1 flex items-center justify-between gap-3 rounded-lg border px-3 py-1 text-sm compact:my-0.5 compact:justify-start compact:gap-2 compact:border-0 compact:p-0">
      <p class="content-warning-label flex min-w-0 items-start gap-2 font-medium wrap-anywhere">
        <Icon name="warning" class="mt-0.5 text-amber-600 dark:text-amber-400" />
        {contentWarningLabel(props.summary)}
      </p>
      <Button
        variant="ghost"
        size="sm"
        class="content-warning-toggle -mr-1.5 transition-colors compact:mr-0 compact:h-5 compact:px-1.5"
        aria-expanded={props.expanded ? 'true' : 'false'}
        onClick={() => props.onToggle()}
      >
        {props.expanded ? contentCopy.hideContent : contentCopy.showContent}
      </Button>
    </div>
  );
}
