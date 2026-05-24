import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { CompanyProvider } from '@/lib/companyContext';

const defaultAuthState = {
  user: {
    id: 'test-user-1',
    email: 'test@gemailla.ai',
    full_name: 'Test User',
  },
  isAuthenticated: true,
  isLoadingAuth: false,
  isLoadingPublicSettings: false,
  authError: null,
  appPublicSettings: null,
  logout: vi.fn(),
  navigateToLogin: vi.fn(),
  checkAppState: vi.fn(),
};

const defaultSubscriptionState = {
  subscription: { plan: 'pro', status: 'active' },
  plan: 'pro',
  planCfg: {
    label: 'Pro',
    price: 799,
    predictionLimit: 50,
    aiAccess: true,
  },
  loading: false,
  canUsePredictions: true,
  canAccessAI: true,
  predictionsRemaining: 50,
  predictionCount: 0,
  isAtLimit: false,
  logPrediction: vi.fn(async () => true),
  reload: vi.fn(async () => {}),
};

const defaultCompanyState = {
  companies: [
    {
      id: 'company-1',
      name: 'GEMAILLA Test Company',
      status: 'active',
    },
  ],
  activeCompany: {
    id: 'company-1',
    name: 'GEMAILLA Test Company',
    status: 'active',
  },
  loading: false,
  memberships: [
    {
      user_email: 'test@gemailla.ai',
      company_id: 'company-1',
      role: 'owner',
      status: 'active',
    },
  ],
  switchCompany: vi.fn(),
  getUserRole: vi.fn(() => 'owner'),
  reloadCompanies: vi.fn(async () => []),
};

let authState = { ...defaultAuthState };
let subscriptionState = { ...defaultSubscriptionState };
let companyState = { ...defaultCompanyState };

vi.mock('@/lib/AuthContext', async () => {
  const actual = await vi.importActual('@/lib/AuthContext');
  return {
    ...actual,
    useAuth: () => authState,
  };
});

vi.mock('@/lib/subscriptionContext', async () => {
  const actual = await vi.importActual('@/lib/subscriptionContext');
  return {
    ...actual,
    useSubscription: () => subscriptionState,
  };
});

vi.mock('@/lib/companyContext', async () => {
  const actual = await vi.importActual('@/lib/companyContext');
  return {
    ...actual,
    CompanyProvider: ({ children }) => children,
    useCompany: () => companyState,
  };
});

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

export function renderWithProviders(
  ui,
  {
    route = '/',
    initialEntries = [route],
    auth = {},
    subscription = {},
    company = {},
    queryClient,
    ...renderOptions
  } = {},
) {
  authState = { ...defaultAuthState, ...auth };
  subscriptionState = { ...defaultSubscriptionState, ...subscription };
  companyState = { ...defaultCompanyState, ...company };

  const testQueryClient = queryClient ?? createTestQueryClient();

  const Wrapper = ({ children }) => (
    <QueryClientProvider client={testQueryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <CompanyProvider>{children}</CompanyProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );

  return {
    user: userEvent.setup(),
    queryClient: testQueryClient,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

export { createTestQueryClient };
export * from '@testing-library/react';
export { userEvent };
