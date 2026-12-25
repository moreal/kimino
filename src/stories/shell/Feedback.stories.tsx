import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { createSignal, onCleanup } from 'solid-js';
import FailureAlert from '../../components/FailureAlert';
import FeedSkeleton from '../../components/FeedSkeleton';
import Icon from '../../components/Icons';
import ReadContinuation from '../../components/ReadContinuation';
import SessionHint from '../../components/SessionHint';
import Toast from '../../components/Toast';
import { Button } from '../../components/ui/button';
import UnavailableSaved from '../../components/UnavailableSaved';
import { copy } from '../../presentation/copy';
import { noop } from '../fixtures';
import './shell.stories.css';

const meta = {
  title: 'Shell/Feedback',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const column = (children: () => unknown) => (
  <main class="main-column @container/column [--page:--spacing(6)] phone:[--page:--spacing(4)] story-main">
    {children() as never}
  </main>
);

/** The page alert: heading, sentences, a detail behind 자세히, and the corner dismiss. */
export const Failure: Story = {
  render: () =>
    column(() => (
      <>
        <FailureAlert
          heading={copy.alertHeading}
          lines={[
            '서버에 연결하지 못했어요. 인터넷 연결과 서버 주소를 확인하고 다시 시도해 주세요.',
          ]}
          detail="TypeError: Failed to fetch (https://example.invalid/people/mina/outbox?page=true)"
          action={() => (
            <Button
              variant="ghost"
              size="icon-sm"
              class="page-error-dismiss"
              aria-label={copy.dismiss}
            >
              <Icon name="close" />
            </Button>
          )}
        />
        <FailureAlert
          heading="게시하지 못했어요"
          lines={['진행 중인 요청이 끝나면 다시 게시해주세요.']}
        />
      </>
    )),
};

/** The dismiss control hovered and pressed. */
export const FailureDismissStates: Story = {
  render: () =>
    column(() =>
      ['pseudo-hover', 'pseudo-hover pseudo-active', 'pseudo-focus-visible'].map((states) => (
        <FailureAlert
          heading={states.replace(/pseudo-/g, '')}
          lines={['서버에 연결하지 못했어요.']}
          action={() => (
            <Button
              variant="ghost"
              size="icon-sm"
              class={`page-error-dismiss ${states}`}
              aria-label={copy.dismiss}
            >
              <Icon name="close" />
            </Button>
          )}
        />
      )),
    ),
};

function ToastNow(props: { message: string }) {
  const [notice, setNotice] = createSignal({ message: '', id: 0 });
  const timer = setTimeout(() => setNotice({ message: props.message, id: 1 }), 50);
  onCleanup(() => clearTimeout(timer));
  return <Toast message={notice().message} id={notice().id} />;
}

/** The confirmation pill, fixed at the bottom (a phone strip under 650px, --width 390). */
export const ToastPill: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <ToastNow message="좋아요를 보냈어요." />,
};

/** A long confirmation: it wraps inside the pill rather than overflowing. */
export const ToastLong: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <ToastNow message="글을 게시했어요. 서버가 확인해 준 내용으로 목록을 새로 불러오는 중이에요." />
  ),
};

/** The reminder after a memory-only connect, in the reading column. */
export const SessionReminder: Story = {
  render: () => column(() => <SessionHint shown onDismiss={noop} />),
};

/** First load: three placeholder cards. */
export const Skeleton: Story = {
  render: () => column(() => <FeedSkeleton />),
};

/** A long read paused at its page budget. */
export const ReadPaused: Story = {
  render: () =>
    column(() => (
      <ReadContinuation
        progress={{ pages: 20, items: 1000 }}
        refreshing={false}
        onContinue={noop}
        onCancel={noop}
      />
    )),
};

/** Saved notes that are no longer loaded. */
export const UnavailableSavedNotes: Story = {
  render: () =>
    column(() => (
      <UnavailableSaved
        ids={[
          'https://example.invalid/notes/gone-1',
          'https://a-very-long-server-name.example.invalid/users/someone/statuses/112233445566778899',
        ]}
        onRemove={noop}
      />
    )),
};
