import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent } from 'storybook/test';

import { PolicyViewer } from './policy-viewer';

const meta = {
  title: 'Components/PolicyViewer',
  component: PolicyViewer,
  args: {
    open: true,
    onOpenChange: fn(),
    onAgree: fn(),
    title: '만 14세 이상 이용 안내',
    meta: '서비스 정책 1.0.2 · 12절',
    content: [
      '1. TOMO는 만 14세 이상만 가입할 수 있어요.',
      '2. 가입할 때 만 14세 이상인지 직접 확인해요. 이용약관 동의, 개인정보 수집·이용 동의와 함께 3개 모두 필수이고, 처음에는 선택되지 않은 상태예요.',
      '3. 이 문서를 열어 보기만 해서는 동의한 것으로 처리하지 않아요.',
      '4. [만 14세 미만으로 확인된 경우의 처리 — 서비스 정책 1.0.2 12절 원문으로 교체]',
    ].map((line) => <p key={line}>{line}</p>),
  },
  argTypes: { content: { control: false } },
  parameters: {
    docs: {
      description: {
        component:
          '가입 동의 항목의 "보기"로 여는 문서 보기 모달. 본문은 스크롤. "동의하고 닫기"를 눌러야 동의하고, 닫기만 하면 동의하지 않는다.',
      },
    },
  },
} satisfies Meta<typeof PolicyViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args }) => {
    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    await expect(args.onAgree).not.toHaveBeenCalled();
  },
};

export const Agree: Story = {
  play: async ({ args }) => {
    await userEvent.click(screen.getByRole('button', { name: '동의하고 닫기' }));
    await expect(args.onAgree).toHaveBeenCalledOnce();
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};
