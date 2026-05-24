import React, { useMemo, lazy, Suspense } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/lib/companyContext';
import { Building2, FileText, Zap, AlertTriangle, Clock, DollarSign } from 'lucide-react';
import KPICards from '@/components/dashboard/KPICards';
import ValueProposition from '@/components/dashboard/ValueProposition';
import DashboardEmptyState from '@/components/dashboard/DashboardEmptyState';

const RealTimeAnalysis = lazy(() => import('@/components/dashboard/RealTimeAnalysis'));
const AlertsPanel = lazy(() => import('@/components/dashboard/AlertsPanel'));
const CompaniesTable = lazy(() => import('@/components/dashboard/CompaniesTable'));
const RecentActivitySection = lazy(() => import('@/components/dashboard/RecentActivitySection'));
const InsightsSection = lazy(() => import('@/components/dashboard/InsightsSection'));

const STATIC_ALERTS = [
  { type: 'warning', title: 'Riesgo Tributario Alto', desc: 'Hace 14 min', severity: 'high' },
  { type: 'warning', title: 'Documento por vencer', desc: 'Hace 1 hora', severity: 'medium' },
  { type: 'info', title: 'Inconsistencia detectada', desc: 'Hace 2 horas', severity: 'low' },
  { type: 'info', title: 'Actualización normativa', desc: 'Hace 3 horas', severity: 'low' },
];

const SectionSkeleton = () => (
  <div className="bg-card border border-border rounded-lg p-4 animate-pulse h-48" />
);

export default function Dashboard() {
  const { activeCompany } = useCompany();

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', activeCompany?.id],
    queryFn: () => base44.entities.Transaction.filter({ company_id: activeCompany?.id }),
    enabled: !!activeCompany,
    retry: false,
    staleTime: 2 * 60 * 1000,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['documents', activeCompany?.id],
    queryFn: () => base44.entities.Document.filter({ company_id: activeCompany?.id }),
    enabled: !!activeCompany,
    retry: false,
    staleTime: 2 * 60 * 1000,
  });

  const { data: kpis = [] } = useQuery({
    queryKey: ['kpis', activeCompany?.id],
    queryFn: () => base44.entities.KPI.filter({ company_id: activeCompany?.id }),
    enabled: !!activeCompany,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const { data: companies = [] } = useQuery({
    queryKey: ['companies'],
    queryFn: () => base44.entities.Company.list(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const monthlyData = useMemo(() => (
    Array.from({ length: 6 }, (_, i) => ({ value: 20 + i * 12 + (i % 2) * 8 }))
  ), []);

  const kpiStats = useMemo(() => {
    const totalIngresos = transactions.filter(t => t.type === 'ingreso').reduce((s, t) => s + (t.amount || 0), 0);
    const alertCount = kpis.filter(k => k.status === 'critico' || k.status === 'en_riesgo').length;
    const docsAnalyzed = documents.filter(d => d.status === 'analyzed').length;
    const docsProcessing = documents.filter(d => ['ocr','normalizing','analyzing','indexing'].includes(d.status)).length;
    const ahorroEstimado = totalIngresos > 0 ? `$${((totalIngresos * 0.15) / 1000).toFixed(0)}K` : '$0';

    return [
      { label: 'EMPRESAS ACTIVAS', value: companies.length, change: null, icon: Building2, data: monthlyData },
      { label: 'DOCUMENTOS TOTALES', value: documents.length, change: `${docsAnalyzed} analizados`, icon: FileText, data: monthlyData },
      { label: 'EN PROCESAMIENTO', value: docsProcessing, change: null, icon: Zap, data: monthlyData },
      { label: 'ALERTAS ACTIVAS', value: alertCount, change: null, icon: AlertTriangle, data: monthlyData },
      { label: 'TRANSACCIONES', value: transactions.length, change: null, icon: Clock, data: monthlyData },
      { label: 'AHORRO EST. FISCAL', value: ahorroEstimado, change: '15% de ingresos', icon: DollarSign, data: monthlyData },
    ];
  }, [transactions, documents, kpis, companies, monthlyData]);

  const hasData = transactions.length > 0 || documents.length > 0;

  if (!activeCompany || (!hasData && companies.length === 0)) {
    return <DashboardEmptyState hasCompany={!!activeCompany} />;
  }

  return (
    <div className="w-full min-w-0 overflow-hidden">
      <ValueProposition />

      <div className="space-y-4 sm:space-y-6 w-full">
        {/* KPI Cards */}
        <div className="grid gap-3 sm:gap-4 w-full" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <KPICards stats={kpiStats} />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 w-full">
          <div className="lg:col-span-8 w-full min-w-0">
            <Suspense fallback={<SectionSkeleton />}>
              <CompaniesTable companies={companies} documents={documents} transactions={transactions} />
            </Suspense>
          </div>
          <div className="lg:col-span-4 space-y-4 sm:space-y-6 w-full min-w-0">
            <Suspense fallback={<SectionSkeleton />}>
              <RealTimeAnalysis />
            </Suspense>
            <Suspense fallback={<SectionSkeleton />}>
              <AlertsPanel alerts={STATIC_ALERTS} />
            </Suspense>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
          <div className="lg:col-span-1 w-full min-w-0">
            <Suspense fallback={<SectionSkeleton />}>
              <RecentActivitySection transactions={transactions} documents={documents} />
            </Suspense>
          </div>
          <div className="lg:col-span-2 w-full min-w-0">
            <Suspense fallback={<SectionSkeleton />}>
              <InsightsSection />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}