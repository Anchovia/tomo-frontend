import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';

import { AgreementRow } from './agreement-row';
import { Button } from './button';
import { PolicyViewer } from './policy-viewer';

const meta = {
  title: 'Components/AgreementRow',
  component: AgreementRow,
  args: {
    kind: 'item',
    label: '(필수) 이용약관에 동의해요',
    checked: false,
    onCheckedChange: fn(),
    onView: fn(),
  },
  argTypes: {
    kind: { control: 'inline-radio', options: ['all', 'item'] },
  },
  decorators: [
    (Story) => (
      <div className="w-[440px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '약관 동의 행. 필수 3개는 각각 받고 기본은 미선택. "보기"를 열어도 동의로 처리하지 않는다.',
      },
    },
  },
} satisfies Meta<typeof AgreementRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const LABELS = [
  '(필수) 만 14세 이상이에요',
  '(필수) 이용약관에 동의해요',
  '(필수) 개인정보 수집·이용에 동의해요',
];

function Agreements({ onView }: { onView?: () => void }) {
  const [items, setItems] = useState([false, false, false]);
  const [viewing, setViewing] = useState<number | null>(null);
  const all = items.every(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <AgreementRow
        kind="all"
        label="모두 동의해요"
        checked={all}
        onCheckedChange={(checked) => setItems(items.map(() => checked))}
      />
      {LABELS.map((label, index) => (
        <AgreementRow
          key={label}
          label={label}
          checked={items[index]}
          onCheckedChange={(checked) =>
            setItems(items.map((value, i) => (i === index ? checked : value)))
          }
          onView={() => {
            onView?.();
            setViewing(index);
          }}
        />
      ))}
      <Button variant="primary" size="lg" disabled={!all}>
        가입하기
      </Button>
      <PolicyViewer
        open={viewing !== null}
        onOpenChange={(open) => !open && setViewing(null)}
        onAgree={() => setItems(items.map((value, i) => (i === viewing ? true : value)))}
        title="만 14세 이상 이용 안내"
        meta="서비스 정책 1.0.2 · 12절"
        content={<p>TOMO는 만 14세 이상만 가입할 수 있어요.</p>}
      />
    </div>
  );
}

export const Required: Story = {
  render: (args) => <Agreements onView={args.onView} />,
  play: async ({ canvas, args }) => {
    const join = canvas.getByRole('button', { name: '가입하기' });
    await expect(join).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: '(필수) 만 14세 이상이에요 보기' }));
    await expect(args.onView).toHaveBeenCalledOnce();
    await expect(
      await screen.findByRole('dialog', { name: '만 14세 이상 이용 안내' }),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(
      canvas.getByRole('checkbox', { name: '(필수) 만 14세 이상이에요' }),
    ).not.toBeChecked();
    await expect(join).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: '(필수) 만 14세 이상이에요 보기' }));
    await userEvent.click(await screen.findByRole('button', { name: '동의하고 닫기' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(canvas.getByRole('checkbox', { name: '(필수) 만 14세 이상이에요' })).toBeChecked();

    await userEvent.click(canvas.getByRole('checkbox', { name: '모두 동의해요' }));
    await expect(join).toBeEnabled();

    await userEvent.click(canvas.getByRole('checkbox', { name: '(필수) 만 14세 이상이에요' }));
    await expect(canvas.getByRole('checkbox', { name: '모두 동의해요' })).not.toBeChecked();
    await expect(join).toBeDisabled();
  },
};
