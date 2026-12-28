import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { Footer } from './footer';

const meta = {
  title: 'Components/Footer',
  component: Footer,
  args: { termsHref: '#', privacyHref: '#', onTermsClick: fn(), onPrivacyClick: fn() },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '전역 푸터. 개인정보 처리방침은 굵게(법적 고지 관행). 앱 안에서 새로고침 없이 이동하려면 `onTermsClick`, `onPrivacyClick`에 라우터 클릭 핸들러를 넘긴다.',
      },
    },
  },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const NewTab: Story = { args: { linkTarget: '_blank' } };
