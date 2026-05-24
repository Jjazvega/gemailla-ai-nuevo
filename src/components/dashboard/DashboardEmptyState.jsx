import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sparkles, ShieldAlert, TrendingUp, FileText,
  Building2, ArrowRight, Play, CheckCircle2, AlertTriangle, DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// Simulated "preview" data to sell the value of the AI
const MOCK_ALERTS = [
  { title: 'RFC duplicado detectado', severity: 'high', time: 'hace 2 min', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  { title: 'IVA pendiente de declarar', severity: 'medium', time: 'hace 1 hora', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
  { title: 'Documento por vencer', severity: 'low', time: 'hace 3 horas', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
];

const MOCK_DOCS = [
  { name: 'Factura_Proveedor_001.xml', status: 'analyzed', risk: 'Bajo', amount: '$12,400' },
  { name: 'Estado_Cuenta_Abril.pdf', status: 'analyzed', risk: 'Medio', amount: '$87,200' },
  { name: 'Declaracion_ISR_2024.pdf', status: 'analyzing', risk: '—', amount: '—' },
];

const MOCK_KPIS = [
  { label: 'Ahorro Fiscal Est.', value: '$45K', icon: DollarSign, color: 'text-emerald-400' },
  { label: 'Alertas Detectadas', value: '3', icon: AlertTriangle, color: 'text-yellow-400' },
  { label: 'Docs Analizados', value: '12', icon: FileText, color: 'text-blue-400' },
  { label: 'Riesgo SAT', value: 'Bajo', icon: ShieldAlert, color: 'text-emerald-400' },
];

export default function DashboardEmptyState({ hasCompany }) {
  const [demoVisible, setDemoVisible] = useState(false);

  return (
    <div className="w-full min-h-[70vh] flex flex-col items-center justify-center py-8 px-4">
      {!demoVisible ? (
        /* --- Landing hook --- */
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl w-full text-center space-y-6"
        >
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center shadow-lg shadow-[#D4AF37]/10">
              <Sparkles className="w-9 h-9 text-[#D4AF37]" />
            </div>
          </div>

          {/* Copy */}
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Tu IA fiscal está lista.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {hasCompany
                ? 'Sube tu primer documento o registra una transacción para que GEMAILLA empiece a protegerte.'
                : 'Crea tu primera empresa para que GEMAILLA empiece a detectar riesgos, optimizar tu carga fiscal y anticipar problemas antes de que ocurran.'}
            </p>
          </div>

          {/* Value bullets */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {[
              { icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-500/10', text: 'Detecta errores antes de auditoría' },
              { icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', text: 'Optimiza tu carga tributaria' },
              { icon: Sparkles, color: 'text-[#D4AF37]', bg: 'bg-[#D4AF37]/10', text: 'Predicciones financieras con IA' },
            ].map((item, i) => (
              <div key={i} className={`flex items-start gap-2.5 p-3 rounded-xl border border-white/5 ${item.bg}`}>
                <item.icon className={`w-4 h-4 mt-0.5 shrink-0 ${item.color}`} />
                <span className="text-xs text-foreground leading-snug">{item.text}</span>
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {hasCompany ? (
              <>
                <Link to="/documents">
                  <Button className="bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 font-bold gap-2">
                    <FileText className="w-4 h-4" /> Subir primer documento
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/companies">
                <Button className="bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 font-bold gap-2">
                  <Building2 className="w-4 h-4" /> Crear mi empresa
                </Button>
              </Link>
            )}
            <Button
              variant="outline"
              onClick={() => setDemoVisible(true)}
              className="border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10 gap-2"
            >
              <Play className="w-3.5 h-3.5" /> Ver demo de lo que verías
            </Button>
          </div>
        </motion.div>
      ) : (
        /* --- Simulated dashboard preview --- */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-4xl space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest">Vista previa — Datos simulados</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDemoVisible(false)}
              className="text-muted-foreground hover:text-foreground text-xs"
            >
              ← Volver
            </Button>
          </div>

          {/* Mock KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {MOCK_KPIS.map((kpi, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-card border border-border rounded-lg p-4 relative overflow-hidden"
              >
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.02] to-transparent" />
                <kpi.icon className={`w-4 h-4 mb-2 ${kpi.color}`} />
                <p className="text-xl font-bold text-foreground">{kpi.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{kpi.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Mock alerts + docs side by side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Alerts */}
            <div className="bg-card border border-border rounded-lg p-4 space-y-3">
              <p className="text-xs font-bold text-foreground flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[#D4AF37]" /> Alertas detectadas por IA
              </p>
              {MOCK_ALERTS.map((alert, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border ${alert.bg} ${alert.border}`}
                >
                  <AlertTriangle className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${alert.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-[11px] font-semibold ${alert.color}`}>{alert.title}</p>
                    <p className="text-[10px] text-muted-foreground">{alert.time}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Docs */}
            <div className="bg-card border border-border rounded-lg p-4 space-y-3">
              <p className="text-xs font-bold text-foreground flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#D4AF37]" /> Documentos analizados
              </p>
              {MOCK_DOCS.map((doc, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg bg-secondary/50 border border-border"
                >
                  <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-foreground truncate">{doc.name}</p>
                    <p className="text-[10px] text-muted-foreground">{doc.amount} · Riesgo: {doc.risk}</p>
                  </div>
                  {doc.status === 'analyzed'
                    ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    : <div className="w-3.5 h-3.5 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin shrink-0" />
                  }
                </motion.div>
              ))}
            </div>
          </div>

          {/* CTA overlay */}
          <div className="rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-foreground">¿Listo para ver tus datos reales aquí?</p>
              <p className="text-xs text-muted-foreground mt-0.5">Esto es lo que GEMAILLA construye automáticamente con tus documentos.</p>
            </div>
            <div className="flex gap-2 shrink-0">
              {!hasCompany && (
                <Link to="/companies">
                  <Button className="bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 font-bold gap-2 whitespace-nowrap">
                    <Building2 className="w-4 h-4" /> Crear empresa <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
              {hasCompany && (
                <Link to="/documents">
                  <Button className="bg-[#D4AF37] text-black hover:bg-[#D4AF37]/90 font-bold gap-2 whitespace-nowrap">
                    <FileText className="w-4 h-4" /> Subir documentos <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}