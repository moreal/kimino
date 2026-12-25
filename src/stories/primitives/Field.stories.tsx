import type { Meta, StoryObj } from 'storybook-solidjs-vite';
import { expect, within } from 'storybook/test';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import './primitives.css';

const meta = {
  title: 'Primitives/Field',
  component: Input,
  args: { placeholder: '@name@example.social' },
  render: (args) => (
    <label class="sb-field" style={{ 'max-width': '360px' }}>
      팔로우할 계정 주소
      <Input {...args} />
    </label>
  ),
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every field state side by side; hover and focus are forced per field. */
export const States: Story = {
  render: () => (
    <div class="sb-stack">
      <section class="sb-section">
        <h2 class="sb-heading">Text input</h2>
        <div class="sb-panel sb-fields">
          <label class="sb-field">
            기본
            <Input placeholder="@name@example.social" />
          </label>
          <label class="sb-field">
            포인터 위
            <Input class="pseudo-hover" placeholder="@name@example.social" />
          </label>
          <label class="sb-field">
            포커스
            <Input class="pseudo-focus-visible" placeholder="@name@example.social" />
          </label>
          <label class="sb-field">
            입력됨
            <Input defaultValue="@sol@example.social" />
          </label>
          <div class="sb-field">
            <label for="sb-invalid">오류</label>
            <Input
              id="sb-invalid"
              defaultValue="sol@"
              aria-invalid="true"
              aria-describedby="sb-invalid-help"
            />
            <span id="sb-invalid-help" class="sb-field-help sb-field-help--error">
              계정 주소는 @이름@서버 모양이에요.
            </span>
          </div>
          <div class="sb-field">
            <label for="sb-invalid-focus">오류 + 포커스</label>
            <Input
              id="sb-invalid-focus"
              class="pseudo-focus-visible"
              defaultValue="sol@"
              aria-invalid="true"
            />
          </div>
          <label class="sb-field">
            비활성
            <Input disabled defaultValue="@mina@example.social" />
          </label>
        </div>
      </section>
      <section class="sb-section">
        <h2 class="sb-heading">Textarea</h2>
        <div class="sb-panel sb-fields">
          <label class="sb-field">
            기본
            <Textarea rows={3} placeholder="무슨 이야기를 나눌까요?" />
          </label>
          <label class="sb-field">
            포커스
            <Textarea rows={3} class="pseudo-focus-visible" placeholder="무슨 이야기를 나눌까요?" />
          </label>
          <label class="sb-field">
            비활성
            <Textarea rows={3} disabled value="게시하는 중이에요." />
          </label>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText('오류')).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getAllByLabelText('비활성')[0]).toBeDisabled();
  },
};
