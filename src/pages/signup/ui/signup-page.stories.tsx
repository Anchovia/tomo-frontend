import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test';

import { apiClient, ApiError, setSignupUnconfirmed } from '@/shared/api';

import { SignupPage } from './signup-page';

const queryClient = new QueryClient();

const register = fn();

const meta = {
  title: 'pages/signup/SignupPage',
  component: SignupPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </QueryClientProvider>
    ),
  ],
  beforeEach: () => {
    const { adapter } = apiClient.defaults;
    register.mockClear();
    apiClient.defaults.adapter = (config) => {
      if (config.method === 'post') register();
      return Promise.reject(
        new ApiError({ status: 500, code: 'INTERNAL_SERVER_ERROR', message: '', requestId: '' }),
      );
    };
    return () => {
      apiClient.defaults.adapter = adapter;
      setSignupUnconfirmed(false);
    };
  },
} satisfies Meta<typeof SignupPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SubmitOnce: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: /닉네임/ }), '토모리');
    await userEvent.click(canvas.getByRole('checkbox', { name: '모두 동의해요' }));
    const submit = canvas.getByRole('button', { name: '가입하기' });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(register).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() => expect(register).toHaveBeenCalledTimes(2));
  },
};
