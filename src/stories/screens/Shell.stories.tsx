import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import App from '../../app';
import { createSession } from '../../bootstrap';
import type { FeedView } from '../../presentation/feed';
import type { Density } from '../../presentation/ports';
import { memoryPreferences, rememberedTab, screenSession } from './screen-fixtures';

/**
 * Whole-app states for a connected account and the preview. Each story mounts a fresh App
 * over an in-memory gateway, so the screens can be compared at 1100 / 1280 / 1440 and 390
 * (capture with `--width`) in both themes without a server.
 */
interface ScreenArgs {
  view: FeedView;
  thread?: string;
  density: Density;
}

const meta = {
  title: 'Screens/Shell',
  parameters: { layout: 'fullscreen' },
  args: { view: 'all', density: 'comfortable' },
  render: (args) => (
    <App
      session={screenSession()}
      preferences={memoryPreferences(args.density)}
      sessionStore={rememberedTab({ view: args.view, thread: args.thread })}
    />
  ),
} satisfies Meta<ScreenArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

const ready = async (canvasElement: HTMLElement, heading: string) => {
  const canvas = within(canvasElement);
  await expect(await canvas.findByRole('heading', { level: 1, name: heading })).toBeTruthy();
  return canvas;
};

/** A connected account's timeline: composer, the sidebar with 새 글 쓰기, the replies peek. */
export const Timeline: Story = {
  play: async ({ canvasElement }) => {
    await ready(canvasElement, '타임라인');
  },
};

/** 받은 답글: the peek hides itself while its own list is on screen. */
export const Replies: Story = {
  args: { view: 'replies' },
  play: async ({ canvasElement }) => {
    await ready(canvasElement, '받은 답글');
  },
};

/** 내가 쓴 글. */
export const Mine: Story = {
  args: { view: 'mine' },
  play: async ({ canvasElement }) => {
    await ready(canvasElement, '내가 쓴 글');
  },
};

/** 저장한 글: one saved note and the scope line. */
export const Saved: Story = {
  args: { view: 'saved' },
  play: async ({ canvasElement }) => {
    await ready(canvasElement, '저장한 글');
  },
};

/** A conversation open: in the right column from 1100, replacing the list below it. */
export const ThreadOpen: Story = {
  args: { thread: 'https://example.invalid/notes/mine-1' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findAllByRole('article')).toBeTruthy();
  },
};

/** The compact density setting (desktop only; phones ignore it). */
export const Compact: Story = {
  args: { density: 'compact' },
  play: async ({ canvasElement }) => {
    await ready(canvasElement, '타임라인');
  },
};

/** A search in progress: the field holds a query and shows its clear control. */
export const SearchActive: Story = {
  play: async ({ canvasElement }) => {
    const canvas = await ready(canvasElement, '타임라인');
    const field = canvas.getByRole('searchbox');
    await userEvent.click(field);
    await userEvent.type(field, '커피');
  },
};

/** A search with nothing found: the empty state and its way out. */
export const SearchEmpty: Story = {
  play: async ({ canvasElement }) => {
    const canvas = await ready(canvasElement, '타임라인');
    const field = canvas.getByRole('searchbox');
    await userEvent.type(field, '찾을 수 없는 낱말');
    field.blur();
  },
};

/** The read-only preview, entered from the landing page. */
export const Preview: Story = {
  render: () => <App session={createSession()} preferences={memoryPreferences()} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    (await canvas.findByRole('button', { name: '먼저 둘러보기' })).click();
    await ready(canvasElement, '타임라인');
  },
};

/** The landing page in the dark palette. */
export const LandingDark: Story = {
  globals: { theme: 'dark' },
  render: () => <App session={createSession()} preferences={memoryPreferences()} />,
};

/** Phone width: the bottom tab bar with its fifth tab, 새 글 쓰기. Capture at --width 390. */
export const Phone: Story = {
  parameters: { viewport: { defaultViewport: 'phone' } },
  play: async ({ canvasElement }) => {
    await ready(canvasElement, '타임라인');
  },
};
