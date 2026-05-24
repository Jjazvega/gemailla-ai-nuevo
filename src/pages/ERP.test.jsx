import ERP from './ERP';
import { renderWithProviders, screen, waitFor } from '@/test/test-utils';
import { vi } from 'vitest';

const mockListTransactions = vi.fn();
const mockCalcularBalance = vi.fn();

vi.mock('@/lib/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user-99', email: 'qa@gemailla.ai', full_name: 'QA Tester' },
    isAuthenticated: true,
    isLoadingAuth: false,
    isLoadingPublicSettings: false,
    authError: null,
    appPublicSettings: null,
    logout: vi.fn(),
    navigateToLogin: vi.fn(),
    checkAppState: vi.fn(),
  }),
}));

vi.mock('@/lib/companyContext', () => ({
  CompanyProvider: ({ children }) => children,
  useCompany: () => ({
    companies: [{ id: 'company-1', name: 'Empresa Demo', status: 'active' }],
    activeCompany: { id: 'company-1', name: 'Empresa Demo', status: 'active' },
    loading: false,
    memberships: [],
    switchCompany: vi.fn(),
    getUserRole: vi.fn(() => 'owner'),
    reloadCompanies: vi.fn(async () => []),
  }),
}));

vi.mock('@/api/base44Client', () => ({
  base44: {
    entities: {
      Transaction: {
        filter: (...args) => mockListTransactions(...args),
        create: vi.fn(),
        delete: vi.fn(),
      },
    },
    functions: {
      calcularBalance: (...args) => mockCalcularBalance(...args),
    },
  },
}));

vi.mock('@/lib/auditLogger', () => ({
  logAction: vi.fn(async () => true),
}));

vi.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

describe('ERP integration (closed)', () => {
  beforeEach(() => {
    const fakeTransactions = [
      { id: 'tx-1', company_id: 'company-1', type: 'ingreso', category: 'ventas', description: 'Factura A-001', amount: 1200, date: '2026-05-01' },
      { id: 'tx-2', company_id: 'company-1', type: 'gasto', category: 'marketing', description: 'Factura B-201', amount: 350, date: '2026-05-03' },
      { id: 'tx-3', company_id: 'company-1', type: 'ingreso', category: 'servicios', description: 'Factura C-778', amount: 800, date: '2026-05-07' },
    ];

    mockListTransactions.mockResolvedValue(fakeTransactions);
    mockCalcularBalance.mockResolvedValue({
      ingresos: 2000,
      gastos: 350,
      balance: 1650,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders mocked invoices/transactions and financial totals, and supports filtering without network errors', async () => {
    const { user } = renderWithProviders(<ERP />, {
      route: '/erp',
      auth: {
        user: {
          id: 'user-99',
          email: 'qa@gemailla.ai',
          full_name: 'QA Tester',
        },
      },
      subscription: {
        plan: 'pro',
        subscription: { plan: 'pro', status: 'active' },
      },
      company: {
        activeCompany: {
          id: 'company-1',
          name: 'Empresa Demo',
          status: 'active',
        },
      },
    });

    expect(mockListTransactions).toHaveBeenCalledWith({ company_id: 'company-1' }, '-date');

    expect(await screen.findByText('Factura A-001')).toBeInTheDocument();
    expect(await screen.findByText('Factura B-201')).toBeInTheDocument();
    expect(await screen.findByText('Factura C-778')).toBeInTheDocument();

    expect(await screen.findByText('$2,000')).toBeInTheDocument();
    expect(await screen.findByText('$350')).toBeInTheDocument();
    expect(await screen.findByText('$1,650')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gastos' }));

    expect(await screen.findByText('Factura B-201')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Factura A-001')).not.toBeInTheDocument();
      expect(screen.queryByText('Factura C-778')).not.toBeInTheDocument();
    });
  });

});
