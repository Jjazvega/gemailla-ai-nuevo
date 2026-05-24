import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { TrendingUp, Users, Handshake, MessageSquare, DollarSign, Target, Percent, AlertCircle } from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const fmt = (n) => `$${(n || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 })}`;

const stageConfig = {
  prospecto:       { label: 'Prospecto',    color: '#6b7280' },
  contactado:      { label: 'Contactado',   color: '#3b82f6' },
  propuesta:       { label: 'Propuesta',    color: '#8b5cf6' },
  negociacion:     { label: 'Negociación',  color: '#f59e0b' },
  cerrado_ganado:  { label: 'Ganado',       color: '#10b981' },
  cerrado_perdido: { label: 'Perdido',      color: '#ef4444' },
};

const GOLD = 'hsl(43 72% 53%)';
const GOLD2 = 'hsl(43 50% 38%)';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-xl p-3 text-xs shadow-xl">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>{p.name}: {typeof p.value === 'number' && p.value > 999 ? fmt(p.value) : p.value}</p>
      ))}
    </div>
  );
};

function KPICard({ icon: Icon, label, value, sub, color = 'text-primary' }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        <p className={`text-xl font-bold font-mono ${color}`}>{value}</p>
        {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function CRMDashboard({ company }) {
  const { data: clients = [] } = useQuery({
    queryKey: ['crm-clients', company.id],
    queryFn: () => base44.entities.CRMClient.filter({ company_id: company.id }),
  });

  const { data: deals = [] } = useQuery({
    queryKey: ['crm-deals', company.id],
    queryFn: () => base44.entities.CRMDeal.filter({ company_id: company.id }),
  });

  const { data: interactions = [] } = useQuery({
    queryKey: ['crm-interactions', company.id],
    queryFn: () => base44.entities.CRMInteraction.filter({ company_id: company.id }),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', company.id],
    queryFn: () => base44.entities.Project.filter({ company_id: company.id }),
  });

  // ── KPIs ──────────────────────────────────────────────────────────────
  const activeDeals = deals.filter(d => !['cerrado_ganado', 'cerrado_perdido'].includes(d.stage));
  const wonDeals = deals.filter(d => d.stage === 'cerrado_ganado');
  const lostDeals = deals.filter(d => d.stage === 'cerrado_perdido');
  const closedTotal = wonDeals.length + lostDeals.length;
  const winRate = closedTotal > 0 ? Math.round((wonDeals.length / closedTotal) * 100) : 0;
  const pipelineValue = activeDeals.reduce((s, d) => s + ((d.amount || 0) * (d.probability || 0) / 100), 0);
  const wonRevenue = wonDeals.reduce((s, d) => s + (d.amount || 0), 0);
  const activeClients = clients.filter(c => c.status === 'activo').length;

  // ── Negociaciones por etapa (Pie) ─────────────────────────────────────
  const dealsByStage = Object.entries(stageConfig).map(([key, cfg]) => ({
    name: cfg.label,
    value: deals.filter(d => d.stage === key).length,
    color: cfg.color,
  })).filter(d => d.value > 0);

  // ── Interacciones mensuales (Line) ────────────────────────────────────
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const count = interactions.filter(ix => {
      const date = ix.date ? parseISO(ix.date) : null;
      return date && isWithinInterval(date, { start, end });
    }).length;
    return { mes: format(d, 'MMM', { locale: es }), interacciones: count };
  });

  // ── Proyectos por cliente (Bar) ───────────────────────────────────────
  const projectsByClient = (() => {
    const map = {};
    projects.forEach(p => {
      const client = clients.find(c => c.name === p.owner || p.tags?.includes(c.name));
      const key = client?.name || 'Sin asignar';
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .map(([cliente, proyectos]) => ({ cliente: cliente.length > 12 ? cliente.slice(0, 12) + '…' : cliente, proyectos }))
      .sort((a, b) => b.proyectos - a.proyectos)
      .slice(0, 8);
  })();

  // ── Valor de deals por etapa (Bar) ────────────────────────────────────
  const dealValueByStage = ['prospecto', 'contactado', 'propuesta', 'negociacion'].map(key => ({
    etapa: stageConfig[key].label,
    valor: deals.filter(d => d.stage === key).reduce((s, d) => s + (d.amount || 0), 0),
    cantidad: deals.filter(d => d.stage === key).length,
  }));

  // ── Interacciones por tipo ────────────────────────────────────────────
  const interactionTypes = ['llamada', 'email', 'reunion', 'demo', 'propuesta', 'seguimiento'].map(type => ({
    tipo: type.charAt(0).toUpperCase() + type.slice(1),
    cantidad: interactions.filter(i => i.type === type).length,
  })).filter(i => i.cantidad > 0);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <KPICard icon={Users} label="Clientes activos" value={activeClients} sub={`${clients.length} total`} />
        <KPICard icon={Handshake} label="Pipeline activo" value={activeDeals.length} sub="oportunidades" />
        <KPICard icon={DollarSign} label="Valor pipeline" value={fmt(pipelineValue)} sub="ponderado" color="text-primary" />
        <KPICard icon={Target} label="Revenue ganado" value={fmt(wonRevenue)} color="text-emerald-400" />
        <KPICard icon={Percent} label="Tasa de cierre" value={`${winRate}%`} sub={`${closedTotal} cerrados`} color={winRate >= 50 ? 'text-emerald-400' : 'text-amber-400'} />
        <KPICard icon={MessageSquare} label="Interacciones" value={interactions.length} sub="registradas" />
      </div>

      {/* Row 1: Pie stages + Line interacciones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Estado de negociaciones */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Estado de Negociaciones
          </p>
          {dealsByStage.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
              <AlertCircle className="w-8 h-8 mb-2 opacity-30" /> Sin datos aún
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={dealsByStage} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {dealsByStage.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2 flex-1">
                {dealsByStage.map((d, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="text-xs text-muted-foreground flex-1">{d.name}</span>
                    <span className="text-xs font-semibold text-foreground">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interacciones mensuales */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" /> Interacciones Mensuales
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={last6Months}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 14%)" />
              <XAxis dataKey="mes" tick={{ fill: 'hsl(0 0% 50%)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'hsl(0 0% 50%)', fontSize: 10 }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="interacciones" name="Interacciones" stroke={GOLD} strokeWidth={2.5} dot={{ fill: GOLD, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Valor por etapa + Proyectos por cliente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Valor de pipeline por etapa */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-primary" /> Valor del Pipeline por Etapa
          </p>
          {dealValueByStage.every(d => d.valor === 0) ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
              <AlertCircle className="w-8 h-8 mb-2 opacity-30" /> Sin datos aún
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={dealValueByStage}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 14%)" />
                <XAxis dataKey="etapa" tick={{ fill: 'hsl(0 0% 50%)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'hsl(0 0% 50%)', fontSize: 10 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="valor" name="Valor" fill={GOLD} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Proyectos por cliente */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Handshake className="w-4 h-4 text-primary" /> Distribución de Proyectos
          </p>
          {projectsByClient.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground text-sm">
              <AlertCircle className="w-8 h-8 mb-2 opacity-30" /> Sin proyectos aún
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={projectsByClient} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 14%)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'hsl(0 0% 50%)', fontSize: 10 }} allowDecimals={false} />
                <YAxis type="category" dataKey="cliente" tick={{ fill: 'hsl(0 0% 60%)', fontSize: 10 }} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="proyectos" name="Proyectos" fill={GOLD2} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Row 3: Interacciones por tipo */}
      {interactionTypes.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-5">
          <p className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" /> Interacciones por Tipo
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={interactionTypes}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 14%)" />
              <XAxis dataKey="tipo" tick={{ fill: 'hsl(0 0% 50%)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'hsl(0 0% 50%)', fontSize: 10 }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cantidad" name="Cantidad" fill={GOLD} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}