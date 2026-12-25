import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, within } from 'storybook/test';
import CompatibilityNote from '../../components/CompatibilityNote';
import ConnectionPanel from '../../components/ConnectionPanel';
import Sidebar from '../../components/Sidebar';
import { noop } from '../fixtures';
import { landingState } from './shell-fixtures';
import './shell.stories.css';

interface PanelArgs {
  busy: boolean;
  error: string;
  errorDetail?: string;
  initialUrl: string;
}

/** The landing column as the app frames it: the panel card, then the compatibility note. */
const meta = {
  title: 'Shell/Landing',
  parameters: { layout: 'fullscreen' },
  args: { busy: false, error: '', initialUrl: '' },
  render: (args) => (
    <div class="app-shell app-shell--landing mx-auto max-w-[592px] px-4">
      <Sidebar
        state={landingState()}
        revealWarned={false}
        onNavigate={noop}
        onCompose={noop}
        onDisconnect={noop}
        onShortcuts={noop}
        onDensity={noop}
        onRevealWarned={noop}
      />
      <main class="main-column @container/column [--page:--spacing(6)] phone:[--page:--spacing(4)] mt-6 rounded-xl border">
        <ConnectionPanel
          initialUrl={args.initialUrl}
          busy={args.busy}
          error={args.error}
          errorDetail={args.errorDetail}
          onConnect={noop}
          onExplore={noop}
        />
      </main>
      <aside class="py-4">
        <CompatibilityNote />
      </aside>
    </div>
  ),
} satisfies Meta<PanelArgs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Connecting: every field and both actions wait. */
export const Busy: Story = {
  args: { busy: true, initialUrl: 'https://example.invalid/people/mina' },
};

/** A refused connection with its technical reason behind the disclosure. */
export const Failed: Story = {
  args: {
    initialUrl: 'https://example.invalid/people/mina',
    error: '서버에 연결하지 못했어요. 인터넷 연결과 서버 주소를 확인하고 다시 시도해 주세요.',
    errorDetail: 'TypeError: Failed to fetch (https://example.invalid/people/mina)',
  },
};

/** Every disclosure open. */
export const AllOpen: Story = {
  play: async ({ canvasElement }) => {
    canvasElement.querySelectorAll('details').forEach((item) => (item.open = true));
    await expect(within(canvasElement).getByRole('button', { name: /연결하기/ })).toBeTruthy();
  },
};

/** Hover over the disclosures and the two actions. */
export const Hovered: Story = {
  play: async ({ canvasElement }) => {
    canvasElement
      .querySelectorAll('summary, .connection-panel button')
      .forEach((item) => item.classList.add('pseudo-hover'));
  },
};
