import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { fn } from 'storybook/test';

import { HeaderGuest } from './header-guest';

const meta = {
  title: 'App/Layout/HeaderGuest',
  component: HeaderGuest,
  args: { homeHref: '#', showActions: true, onLogin: fn(), onStart: fn() },
  parameters: { layout: 'fullscreen' },
  // 로고·메뉴가 라우터 링크라서 라우터 안에서 그린다.
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof HeaderGuest>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithoutActions: Story = { args: { showActions: false } };
