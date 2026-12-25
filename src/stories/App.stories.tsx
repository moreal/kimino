import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, within } from 'storybook/test';
import App from '../app';
import { createSession, browserAccountDiscovery } from '../bootstrap';
import type { Preferences } from '../presentation/ports';

/** An in-memory preference port so a story never reads or writes this browser's storage. */
function memoryPreferences(): Preferences {
  const values = new Map<string, string>();
  return {
    read: (key) => values.get(key) ?? '',
    write: (key, value) => (values.set(key, value), true),
    readSaved: () => [],
    writeSaved: () => true,
    readMuted: () => [],
    writeMuted: () => true,
    readDensity: () => 'comfortable',
    writeDensity: () => true,
    readRevealWarned: () => false,
    writeRevealWarned: () => true,
  };
}

const meta = {
  title: 'Screens/App',
  parameters: { layout: 'fullscreen' },
  render: () => (
    <App
      session={createSession()}
      preferences={memoryPreferences()}
      accountDiscovery={browserAccountDiscovery}
    />
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** The first visit: the connect form and the read-only preview offer. */
export const Landing: Story = {};

/** The read-only preview timeline, entered from the landing page. */
export const PreviewTimeline: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    (await canvas.findByRole('button', { name: '먼저 둘러보기' })).click();
    await expect(await canvas.findByRole('heading', { name: '타임라인' })).toBeTruthy();
  },
};
