import React from 'react';
import { CheckCircle2, FileText, AlertTriangle, BarChart3 } from 'lucide-react';

export default function RecentActivitySection({ transactions = [], documents = [] }) {
  const activities = [
    { icon: CheckCircle2, text: 'Análisis completado - Tecnova S.A.', time: 'Hoy, 09:15 AM', type: 'analysis' },
    { icon: FileText, text: 'Documento cargado - Estados Q1.pdf', time: 'Hoy, 08:45 AM', type: 'document' },
    { icon: AlertTriangle, text: 'Alerta - Riesgo tributario', time: 'Hoy, 08:22 AM', type: 'alert' },
    { icon: BarChart3, text: 'Reporte - Resumen Mayo 2025', time: 'Ayer, 05:45 PM', type: 'report' },
  ];

  return (
    <div className="bg-gradient-to-br from-[#0B0B0B] to-[#0F0F0F] border border-[#D4AF37]/30 rounded-lg p-4 sm:p-5 shadow-sm min-w-0 w-full">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <h3 className="text-[10px] sm:text-sm font-bold text-[#F5F1E8] whitespace-nowrap">ACTIVIDAD RECIENTE</h3>
        <a href="/activity" className="text-[9px] sm:text-[10px] text-[#D4AF37] hover:underline transition-all font-medium whitespace-nowrap">Ver todas</a>
      </div>

      <div className="space-y-1.5 sm:space-y-2 max-h-64 overflow-y-auto">
        {activities.map((activity, idx) => (
          <div key={idx} className="flex gap-2 sm:gap-2.5 p-2 rounded-md sm:rounded-md hover:bg-[#D4AF37]/5 transition-colors group">
            <div className="p-1.5 sm:p-2 rounded-md bg-[#D4AF37]/15 group-hover:bg-[#D4AF37]/25 transition-colors shrink-0">
              <activity.icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#D4AF37]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[9px] sm:text-[10px] text-[#F5F1E8] font-medium truncate">{activity.text}</p>
              <p className="text-[9px] sm:text-[10px] text-[#A7A7A7] mt-0.5">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}