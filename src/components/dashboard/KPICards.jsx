import React, { memo } from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const KPICards = memo(function KPICards({ stats }) {
  return (
    <>
      {stats.map((stat, idx) => (
        <div
          key={idx}
          className="bg-gradient-to-br from-[#0B0B0B] to-[#0F0F0F] border border-[#D4AF37]/30 rounded-lg p-3 sm:p-4 hover:border-[#D4AF37]/60 hover:shadow-lg hover:shadow-[#D4AF37]/10 transition-all duration-300 group min-w-0 w-full"
        >
          <div className="flex items-start justify-between mb-2 sm:mb-3">
            <div className="min-w-0 flex-1">
              <p className="text-[8px] sm:text-[9px] font-bold text-[#A7A7A7] uppercase tracking-wider mb-1 leading-tight">{stat.label}</p>
              <p className="text-xl sm:text-2xl font-bold text-[#F5F1E8] truncate">{stat.value}</p>
            </div>
            <div className="p-1.5 sm:p-2 rounded-lg bg-[#D4AF37]/15 group-hover:bg-[#D4AF37]/25 transition-colors shrink-0">
              <stat.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF37]" />
            </div>
          </div>
          
          {/* Sparkline */}
          <div className="h-8 sm:h-10 -mx-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stat.data}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#D4AF37"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-2 sm:mt-3 pt-2 border-t border-[#D4AF37]/20">
            <span className="text-[8px] sm:text-[9px] text-[#A7A7A7] whitespace-nowrap hidden xs:inline">vs mes anterior</span>
            <span className={`text-[8px] sm:text-[9px] font-bold ${stat.change ? (stat.change.startsWith('+') ? 'text-emerald-400' : 'text-red-400') : 'text-[#A7A7A7]'}`}>
              {stat.change || '—'}
            </span>
          </div>
        </div>
      ))}
    </>
  );
});

export default KPICards;