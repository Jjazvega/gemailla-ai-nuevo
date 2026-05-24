import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, GitBranch, TrendingDown, Activity, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const pillars = [
  {
    icon: ShieldAlert,
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    glow: 'shadow-red-500/10',
    title: 'Detecta errores antes de auditoría',
    description: 'El motor IA analiza tus documentos fiscales en tiempo real, identifica inconsistencias, comprobantes duplicados y señales de riesgo SAT antes de que el auditor llegue.',
    stat: '94%',
    statLabel: 'de errores detectados previo a auditoría',
    link: '/audit',
    cta: 'Ver alertas de riesgo',
  },
  {
    icon: GitBranch,
    color: 'text-[#D4AF37]',
    bg: 'bg-[#D4AF37]/10',
    border: 'border-[#D4AF37]/20',
    glow: 'shadow-[#D4AF37]/10',
    title: 'Simula escenarios financieros',
    description: 'Proyecta el impacto fiscal de decisiones estratégicas: inversiones, contrataciones, cierres de ejercicio. Toma decisiones con datos, no con suposiciones.',
    stat: '+40',
    statLabel: 'variables simuladas en tiempo real',
    link: '/predictive',
    cta: 'Abrir simulador',
  },
  {
    icon: Activity,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    glow: 'shadow-cyan-500/10',
    title: 'Despliegue: Análisis y Monitoreo Continuo',
    description: 'Implementa tableros inteligentes con alertas 24/7 para vigilar liquidez, desvíos de presupuesto y cumplimiento fiscal de cada empresa desde un solo panel.',
    stat: '24/7',
    statLabel: 'supervisión automatizada en vivo',
    link: '/alerts',
    cta: 'Configurar monitoreo',
  },
  {
    icon: TrendingDown,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    glow: 'shadow-emerald-500/10',
    title: 'Reduce tu riesgo fiscal',
    description: 'Identifica deducciones omitidas, optimiza tu carga tributaria y anticipa obligaciones. El sistema calcula automáticamente el ahorro potencial por empresa.',
    stat: '31%',
    statLabel: 'reducción promedio de carga fiscal',
    link: '/finance',
    cta: 'Analizar finanzas',
  },
];

export default function ValueProposition() {
  return (
    <div className="mb-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-[#D4AF37]/20 bg-gradient-to-r from-[#D4AF37]/5 via-transparent to-transparent">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">Sistema Predictivo Fiscal Empresarial</span>
          </div>
          <h1 className="text-xl font-bold text-foreground leading-tight">
            Anticipa. Simula. <span className="text-[#D4AF37]">Optimiza.</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inteligencia artificial aplicada al cumplimiento fiscal y la toma de decisiones financieras.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wide">Motor IA Activo</span>
          </div>
        </div>
      </div>

      {/* 4 Value Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {pillars.map((pillar, i) => (
          <motion.div
            key={pillar.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`relative rounded-xl border ${pillar.border} bg-card p-5 flex flex-col gap-4 hover:shadow-lg ${pillar.glow} transition-shadow duration-300 group`}
          >
            {/* Icon + Title */}
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-lg ${pillar.bg} flex items-center justify-center shrink-0`}>
                <pillar.icon className={`w-5 h-5 ${pillar.color}`} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground leading-snug">{pillar.title}</h3>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs text-muted-foreground leading-relaxed flex-1">
              {pillar.description}
            </p>

            {/* Stat */}
            <div className={`flex items-end gap-2 pb-3 border-b ${pillar.border}`}>
              <span className={`text-3xl font-black ${pillar.color} leading-none`}>{pillar.stat}</span>
              <span className="text-[10px] text-muted-foreground leading-tight mb-0.5">{pillar.statLabel}</span>
            </div>

            {/* CTA */}
            <Link
              to={pillar.link}
              className={`flex items-center gap-1.5 text-xs font-semibold ${pillar.color} hover:gap-2.5 transition-all duration-200`}
            >
              {pillar.cta}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
