import React from 'react';
import { TrendingUp, AlertTriangle, CheckCircle2, BarChart3, ArrowRight } from 'lucide-react';

export default function InsightsSection() {
  const insights = [
    {
      icon: TrendingUp,
      title: 'Optimización Fiscal',
      description: 'Ahorro fiscal por $245,700 en 3 empresas.',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
    },
    {
      icon: AlertTriangle,
      title: 'Riesgo de Liquidez',
      description: '2 empresas con riesgo en próximos 30 días.',
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
    },
    {
      icon: CheckCircle2,
      title: 'Cumplimiento',
      description: '8 documentos requieren revisión.',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
    },
    {
      icon: BarChart3,
      title: 'Benchmark Sectorial',
      description: 'Rentabilidad 15% sobre promedio.',
      color: 'text-[#D4AF37]',
      bgColor: 'bg-[#D4AF37]/10',
      borderColor: 'border-[#D4AF37]/30',
    },
  ];

  return (
    <div className="bg-gradient-to-br from-[#0B0B0B] to-[#0F0F0F] border border-[#D4AF37]/30 rounded-lg p-4 sm:p-5 shadow-sm min-w-0 w-full">
      <h3 className="text-[10px] sm:text-sm font-bold text-[#F5F1E8] mb-3 sm:mb-4 whitespace-nowrap">INSIGHTS INTELIGENTES</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className={`group p-3 sm:p-4 rounded-md border transition-all cursor-pointer hover:shadow-md ${insight.bgColor} ${insight.borderColor} hover:border-[#D4AF37]/50`}
          >
            <div className="flex items-start gap-2 sm:gap-2.5">
              <insight.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 mt-0.5 shrink-0 ${insight.color}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-[9px] sm:text-[10px] font-semibold ${insight.color} mb-1`}>{insight.title}</p>
                <p className="text-[9px] sm:text-[10px] text-[#A7A7A7] leading-tight">{insight.description}</p>
              </div>
            </div>
            <button className="text-[9px] sm:text-[10px] text-[#D4AF37] hover:text-[#D4AF37]/80 mt-2 sm:mt-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
              Ver detalle <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}