import React from 'react';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

export default function AlertsPanel({ alerts }) {
  const getSeverityConfig = (severity) => {
    const configs = {
      high: { icon: AlertTriangle, bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-500' },
      medium: { icon: AlertCircle, bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30', dot: 'bg-yellow-500' },
      low: { icon: Info, bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30', dot: 'bg-blue-500' },
    };
    return configs[severity] || configs.low;
  };

  return (
    <div className="bg-gradient-to-br from-[#0B0B0B] to-[#0F0F0F] border border-[#D4AF37]/30 rounded-lg p-5 shadow-sm min-w-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[#F5F1E8] whitespace-nowrap">ALERTAS ACTIVAS</h3>
        <a href="/audit" className="text-[10px] text-[#D4AF37] hover:underline transition-all font-medium whitespace-nowrap">Ver todas</a>
      </div>

      <div className="space-y-2">
        {alerts.map((alert, idx) => {
          const config = getSeverityConfig(alert.severity);
          const Icon = config.icon;
          
          return (
            <div
              key={idx}
              className={`flex gap-2.5 p-2.5 rounded-md border ${config.bg} ${config.border} transition-all hover:border-[#D4AF37]/40`}
            >
              <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${config.text}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-[10px] font-semibold ${config.text} whitespace-nowrap`}>{alert.title}</p>
                <p className="text-[10px] text-[#A7A7A7] mt-0.5">{alert.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}