import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { Button } from '../../components/ui/button';
import { readingCopy } from '../../presentation/copy-reading';
import './dialogs.stories.css';

/**
 * The hidden-authors bar under the page header (markup from PageHeader.tsx), shown on its
 * own so its type, height and link-like action can be checked against the column.
 */
function ReadingFilter(props: { count: number }) {
  return (
    <div class="sb-ground">
      <div class="sb-column">
        <div class="reading-filter flex flex-wrap items-center justify-between gap-x-2 border-b bg-muted/50 px-6 py-1 text-sm text-muted-foreground">
          <span>{readingCopy.hidden(props.count)}</span>
          <Button variant="ghost" size="sm" class="-mr-2.5 text-foreground" aria-haspopup="dialog">
            {readingCopy.manage(props.count)}
          </Button>
        </div>
      </div>
    </div>
  );
}

const meta = {
  title: 'Dialogs/ReadingFilter',
  component: ReadingFilter,
  parameters: { layout: 'fullscreen' },
  args: { count: 2 },
  render: (args) => <ReadingFilter {...args} />,
} satisfies Meta<typeof ReadingFilter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Hovered: Story = { parameters: { pseudo: { hover: true } } };
