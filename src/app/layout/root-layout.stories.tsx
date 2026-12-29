import type { Meta, StoryObj } from '@storybook/react-vite';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, userEvent } from 'storybook/test';

import { SignupPage } from '@/pages/signup';
import { clearSignupToken, getSignupToken, setSignupToken, useAuthSession } from '@/shared/api';

import { AppProviders } from '../providers/app-providers';
import { SignupOnly } from '../routes/route-guards';
import { RootLayout } from './root-layout';

const router = createMemoryRouter([
  {
    element: <RootLayout />,
    children: [
      { element: <SignupOnly />, children: [{ path: '/signup', element: <SignupPage /> }] },
      { path: '/login', element: <h1>로그인 화면</h1> },
      { path: '/privacy', element: <h1>개인정보 처리방침 화면</h1> },
    ],
  },
]);

const meta = {
  title: 'App/Layout/RootLayout',
  component: RootLayout,
  render: () => (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  ),
  beforeEach: async () => {
    const auth = useAuthSession.getState();
    useAuthSession.setState({ status: 'guest' });
    setSignupToken('signup-token', 600);
    await router.navigate('/signup');
    return () => {
      useAuthSession.setState(auth);
      clearSignupToken();
    };
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RootLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LeaveSignup: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('link', { name: '홈' }));
    await expect(await canvas.findByRole('heading', { name: '로그인 화면' })).toBeVisible();
    await expect(getSignupToken()).toBeNull();
  },
};

export const KeepSignupInputs: Story = {
  play: async ({ canvas }) => {
    const age = await canvas.findByRole('checkbox', { name: /만 14세 이상/ });
    await userEvent.click(age);
    for (const name of ['이용약관', '개인정보 처리방침']) {
      let opensNewTab = false;
      window.addEventListener(
        'click',
        (event) => {
          opensNewTab = !event.defaultPrevented;
          event.preventDefault();
        },
        { once: true },
      );
      const link = canvas.getByRole('link', { name });
      await userEvent.click(link);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(opensNewTab).toBe(true);
    }
    await expect(age).toBeChecked();
    await expect(getSignupToken()).toBe('signup-token');
  },
};

export const RestoreLogin: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('link', { name: '홈' }));
    await canvas.findByRole('heading', { name: '로그인 화면' });
    setSignupToken('signup-token', 600);
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    await expect(getSignupToken()).toBeNull();
  },
};

export const RestoreSignup: Story = {
  play: async ({ canvas }) => {
    await canvas.findByRole('checkbox', { name: /만 14세 이상/ });
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }));
    await expect(getSignupToken()).toBe('signup-token');
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    await expect(await canvas.findByRole('heading', { name: '로그인 화면' })).toBeVisible();
    await expect(getSignupToken()).toBeNull();
  },
};
