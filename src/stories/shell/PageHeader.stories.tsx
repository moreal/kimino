import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import { userEvent, within } from 'storybook/test';
import PageHeader from '../../components/PageHeader';
import type { FeedState } from '../../presentation/feed-view-model';
import { noop, people } from '../fixtures';
import { previewState, shellState } from './shell-fixtures';
import './shell.stories.css';

interface HeaderArgs {
  state: FeedState;
  title: string;
  listVisible: boolean;
  threadAside?: boolean;
}

const header = (args: HeaderArgs) => (
  <main class="main-column @container/column [--page:--spacing(6)] phone:[--page:--spacing(4)] story-main">
    <PageHeader
      state={args.state}
      title={args.title}
      listVisible={args.listVisible}
      threadAside={args.threadAside}
      onRefresh={noop}
      onConnectAccount={noop}
      onDismissError={noop}
      onQuery={noop}
      onClearFilter={noop}
      onManageHidden={noop}
      onPeople={noop}
      onAccount={noop}
    />
  </main>
);

const meta = {
  title: 'Shell/PageHeader',
  args: { state: shellState(), title: '타임라인', listVisible: true },
  render: header,
} satisfies Meta<HeaderArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A connected account: 사람 관리, search, the account control (below 1100) and refresh. */
export const Account: Story = {};

/** The preview: the read-only banner under the header, with its way to connect. */
export const Preview: Story = { args: { state: previewState() } };

/** A query in the field: the clear control appears at the end of the pill. */
export const WithQuery: Story = { args: { state: shellState({}, { query: '커피' }) } };

/** The field focused (keyboard): the ring and the halo. */
export const SearchFocused: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await userEvent.click(within(canvasElement).getByRole('searchbox'));
  },
};

/** Refresh running: the icon turns, the control keeps its colour. */
export const Refreshing: Story = { args: { state: shellState({ refreshing: true }) } };

/** Filtered to one author: the chip with its clear control. */
export const AuthorFilter: Story = {
  args: { state: shellState({}, { authorFilter: people.sol }) },
};

/** Hidden authors: the reading filter line. */
export const HiddenAuthors: Story = {
  args: { state: shellState({}, { muted: [people.june] }) },
};

/** A page failure with a technical detail behind the disclosure. */
export const Failure: Story = {
  args: {
    state: shellState({
      error: { kind: 'unreachable', detail: 'TypeError: Failed to fetch (example.invalid)' },
    }),
  },
};

/** A heading long enough to truncate, beside every control. */
export const LongTitle: Story = {
  args: { title: '이름이 아주 길어서 한 줄에 다 들어가지 않는 사람의 글만 보는 중' },
};

/** The conversation on one column: no search, only the heading. */
export const ThreadHeading: Story = { args: { title: '대화', listVisible: false } };

/** Everything at once: preview banner, filter chip, hidden authors, failure. */
export const Stacked: Story = {
  args: {
    state: previewState({ authorFilter: people.longName, muted: [people.june] }),
  },
};

/** Hover and press over each header control. */
export const ControlStates: Story = {
  render: (args) => (
    <div class="story-stack">
      <For
        each={[
          ['hover', 'pseudo-hover'],
          ['press', 'pseudo-hover pseudo-active'],
          ['focus-visible', 'pseudo-focus-visible'],
        ]}
      >
        {([name, states]) => (
          <div
            ref={(el) =>
              requestAnimationFrame(() =>
                el
                  .querySelectorAll<HTMLElement>(
                    '.people-open, .refresh-button, .search-field, .demo-pill button',
                  )
                  .forEach((item) => item.classList.add(...states.split(' '))),
              )
            }
          >
            <p class="story-label">{name}</p>
            {header({ ...args, state: previewState() })}
            {header(args)}
          </div>
        )}
      </For>
    </div>
  ),
};

/**
 * View at 390px: four full 44px targets (none squeezed), their glyphs on an even 24px rhythm,
 * the last glyph on the 16px gutter, and focus rings drawn inside each target so two
 * neighbours never collide.
 */
export const PhoneControls: Story = {
  render: (args) => (
    <div class="story-stack">
      <For
        each={[
          ['rest', ''],
          ['hover', 'pseudo-hover'],
          ['focus-visible', 'pseudo-focus-visible'],
        ]}
      >
        {([name, states]) => (
          <div
            ref={(el) =>
              requestAnimationFrame(() =>
                el
                  .querySelectorAll<HTMLElement>('.page-header button, .search-label')
                  .forEach((item) => states && item.classList.add(...states.split(' '))),
              )
            }
          >
            <p class="story-label">{name}</p>
            {header(args)}
          </div>
        )}
      </For>
    </div>
  ),
};
