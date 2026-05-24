import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CheckCircle2, FileText, BarChart3, Shield, AlertCircle } from 'lucide-react';

export default function RealTimeAnalysis() {
  const steps = [
    { icon: FileText, label: 'Extracción de datos', completed: true },
    { icon: CheckCircle2, label: 'Validación documental', completed: true },
    { icon: BarChart3, label: 'Análisis financiero', completed: true },
    { icon: Shield, label: 'Riesgos y cumplimiento', completed: false },
    { icon: AlertCircle, label: 'Generación de informe', completed: false },
  ];

  return (
    <div className="bg-gradient-to-br from-[#0B0B0B] to-[#0F0F0F] border border-[#D4AF37]/30 rounded-lg p-5 shadow-sm min-w-0">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-bold text-[#F5F1E8] whitespace-nowrap">ANÁLISIS IA EN TIEMPO REAL</h3>
        <span className="flex items-center gap-2 text-xs text-emerald-500 font-semibold whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          En ejecución
        </span>
      </div>

      {/* Progress Circle */}
      <div className="flex flex-col items-center mb-5">
        <div className="relative w-28 h-28">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[{ value: 92 }, { value: 8 }]}
                innerRadius={42}
                outerRadius={56}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
              >
                <Cell fill="#D4AF37" />
                <Cell fill="rgba(212, 175, 55, 0.15)" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-bold text-[#F5F1E8]">92%</p>
            <p className="text-[10px] text-[#A7A7A7] mt-0.5">Procesando</p>
          </div>
        </div>
        <p className="text-[10px] text-[#A7A7A7] mt-3 font-mono">Tiempo estimado: 00:01:24</p>
      </div>

      {/* Steps */}
      <div className="space-y-1.5">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-[#D4AF37]/5 transition-colors">
            <div className={`p-1.5 rounded-md ${step.completed ? 'bg-emerald-500/15' : 'bg-[#1A1A1A]'}`}>
              <step.icon className={`w-3.5 h-3.5 ${step.completed ? 'text-emerald-500' : 'text-[#A7A7A7]'}`} />
            </div>
            <span className={`text-[10px] flex-1 ${step.completed ? 'text-[#F5F1E8] font-medium' : 'text-[#A7A7A7]'}`}>
              {step.label}
            </span>
            {step.completed && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}