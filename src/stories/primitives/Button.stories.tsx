import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { For } from 'solid-js';
import { expect, within } from 'storybook/test';
import { Button, type ButtonProps } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Spinner } from '../../components/ui/spinner';
import Icon from '../../components/Icons';
import './primitives.css';

type Variant = NonNullable<ButtonProps['variant']>;

const meta = {
  title: 'Primitives/Button',
  component: Button,
  args: { variant: 'default', size: 'default', disabled: false },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'default', 'lg'] },
  },
  render: (args) => (
    <Button {...args}>
      게시하기
      <Icon name="arrow-right" />
    </Button>
  ),
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The playground: pick a variant from the controls. */
export const Playground: Story = {};

const variants: { variant: Variant; label: string; iconOnly?: boolean }[] = [
  { variant: 'default', label: '게시하기' },
  { variant: 'outline', label: '더 불러오기' },
  { variant: 'secondary', label: '새로 고침' },
  { variant: 'destructive', label: '삭제하기' },
  { variant: 'ghost', label: '사람 관리' },
  { variant: 'ghost', label: '새 글 쓰기', iconOnly: true },
];
const states = [
  { name: 'rest', class: '' },
  { name: 'hover', class: 'pseudo-hover' },
  { name: 'press', class: 'pseudo-hover pseudo-active' },
  { name: 'focus-visible', class: 'pseudo-focus-visible' },
  { name: 'disabled', class: '', disabled: true },
  { name: 'busy', class: '', busy: true },
] as const;

/** One button as the app writes it: busy is disabled, `aria-busy` and a hidden spinner. */
function Specimen(props: {
  variant: Variant;
  label: string;
  iconOnly?: boolean;
  class?: string;
  disabled?: boolean;
  busy?: boolean;
  pressed?: boolean;
  withIcon?: boolean;
}) {
  return (
    <Button
      variant={props.variant}
      size={props.iconOnly ? 'icon' : 'default'}
      class={props.class || undefined}
      disabled={props.disabled || props.busy}
      aria-busy={props.busy ? 'true' : undefined}
      aria-pressed={props.pressed === undefined ? undefined : props.pressed ? 'true' : 'false'}
      aria-label={props.iconOnly ? props.label : undefined}
    >
      {props.busy ? (
        <Spinner role="presentation" aria-label={undefined} aria-hidden="true" />
      ) : props.iconOnly ? (
        <Icon name="plus" />
      ) : props.withIcon ? (
        <Icon name="bookmark" filled={props.pressed} />
      ) : undefined}
      {props.iconOnly ? undefined : props.label}
    </Button>
  );
}

function Matrix() {
  return (
    <>
      <span />
      <For each={states}>{(state) => <span class="sb-col">{state.name}</span>}</For>
      <For each={variants}>
        {(row) => (
          <>
            <code>{row.iconOnly ? `${row.variant} · icon` : row.variant}</code>
            <For each={states}>
              {(state) => (
                <Specimen
                  {...row}
                  class={state.class}
                  disabled={'disabled' in state ? state.disabled : false}
                  busy={'busy' in state ? state.busy : false}
                />
              )}
            </For>
          </>
        )}
      </For>
    </>
  );
}

/** Every variant in every state, forced per cell so one capture shows the whole set. */
export const StateMatrix: Story = {
  render: () => (
    <div class="sb-stack">
      <div class="sb-panel sb-matrix">
        <Matrix />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Every icon-only control keeps an accessible name, in every state.
    await expect(canvas.getAllByRole('button', { name: '새 글 쓰기' })).toHaveLength(6);
    for (const row of variants) {
      const cells = canvas.getAllByRole('button', { name: row.label });
      await expect(cells[5].getBoundingClientRect().height).toBe(
        cells[0].getBoundingClientRect().height,
      );
      await expect(cells[5]).toHaveAttribute('aria-busy', 'true');
    }
  },
};

/** Toggle buttons: a selected state fills its icon. */
export const Toggles: Story = {
  render: () => (
    <div class="sb-stack">
      <section class="sb-section">
        <h2 class="sb-heading">Ghost toggle (aria-pressed)</h2>
        <div class="sb-panel sb-matrix" style={{ '--cols': '4' }}>
          <span />
          <For each={['rest', 'hover', 'press', 'focus-visible']}>
            {(name) => <span class="sb-col">{name}</span>}
          </For>
          <For each={[false, true]}>
            {(pressed) => (
              <>
                <code>{pressed ? 'pressed' : 'not pressed'}</code>
                <For
                  each={['', 'pseudo-hover', 'pseudo-hover pseudo-active', 'pseudo-focus-visible']}
                >
                  {(cls) => (
                    <Specimen variant="ghost" label="저장" withIcon pressed={pressed} class={cls} />
                  )}
                </For>
              </>
            )}
          </For>
        </div>
      </section>
    </div>
  ),
};

/** Labels with a leading icon, a trailing icon, and icon-only controls together. */
export const WithIcons: Story = {
  render: () => (
    <div class="sb-stack">
      <div class="sb-row">
        <Button variant="default">
          <Icon name="pencil" />
          글쓰기
        </Button>
        <Button variant="outline">
          <Icon name="refresh" />
          새로 고침
        </Button>
        <Button variant="secondary">
          <Icon name="image" />
          이미지 추가
        </Button>
        <Button variant="destructive">
          <Icon name="trash" />
          삭제하기
        </Button>
        <Button variant="ghost">
          계정 연결
          <Icon name="arrow-right" />
        </Button>
      </div>
      <div class="sb-row">
        <Button variant="ghost" size="icon" aria-label="새로 고침">
          <Icon name="refresh" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="검색">
          <Icon name="search" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="닫기" class="pseudo-hover">
          <Icon name="close" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="더 보기" class="pseudo-focus-visible">
          <Icon name="more" />
        </Button>
      </div>
    </div>
  ),
};

/** Every control under a real pointer hover (forced for the whole story). */
export const AllHovered: Story = {
  parameters: { pseudo: { hover: true } },
  render: () => (
    <div class="sb-row">
      <For each={variants}>{(row) => <Specimen {...row} />}</For>
    </div>
  ),
};

/** One row height: buttons of every kind, a field and an icon button share one height,
 *  so a form row or a toolbar has one top and one bottom. */
export const RowAlignment: Story = {
  render: () => (
    <div class="sb-stack" style={{ 'max-width': '720px' }}>
      <section class="sb-section">
        <h2 class="sb-heading">Form row</h2>
        <div class="sb-panel sb-row sb-align" data-testid="form-row">
          <Input aria-label="계정 주소" placeholder="@name@example.social" />
          <Button variant="default">계정 찾기</Button>
        </div>
      </section>
      <section class="sb-section">
        <h2 class="sb-heading">Toolbar</h2>
        <div class="sb-panel sb-row sb-align" data-testid="toolbar">
          <Button variant="ghost">사람 관리</Button>
          <Button variant="outline">더 불러오기</Button>
          <Button variant="secondary">상태 새로고침</Button>
          <Button variant="destructive">삭제하기</Button>
          <Button variant="ghost" size="icon" aria-label="새로 고침">
            <Icon name="refresh" />
          </Button>
          <Button variant="default">게시하기</Button>
        </div>
      </section>
      <section class="sb-section">
        <h2 class="sb-heading">Focus in a tight row</h2>
        <div class="sb-panel sb-row sb-align sb-tight">
          <Button variant="ghost" class="pseudo-focus-visible">
            사람 관리
          </Button>
          <Button variant="outline" class="pseudo-focus-visible">
            더 불러오기
          </Button>
          <Button variant="ghost" size="icon" aria-label="새로 고침" class="pseudo-focus-visible">
            <Icon name="refresh" />
          </Button>
          <Button variant="default" class="pseudo-focus-visible">
            게시하기
          </Button>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const id of ['form-row', 'toolbar']) {
      const row = canvasElement.querySelector(`[data-testid='${id}']`)!;
      const heights = [...row.children].map((el) => el.getBoundingClientRect().height);
      await expect(new Set(heights).size).toBe(1);
    }
  },
};
