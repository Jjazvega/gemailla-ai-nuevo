import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { format, addMonths, startOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';

export function useCashFlowPrediction() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const predict = async (transactions, historicalData) => {
    if (!transactions.length || loading) return;
    setLoading(true);

    const monthlySummary = historicalData.map(d => ({
      month: d.month,
      ingresos: d.ingresos,
      gastos: d.gastos,
      balance: d.ingresos - d.gastos,
    }));

    const categoryBreakdown = transactions.reduce((acc, t) => {
      if (!acc[t.type]) acc[t.type] = {};
      acc[t.type][t.category] = (acc[t.type][t.category] || 0) + (t.amount || 0);
      return acc;
    }, {});

    const next3Months = [1, 2, 3].map(i =>
      format(addMonths(startOfMonth(new Date()), i), 'MMM yy', { locale: es })
    );

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Eres un experto en análisis financiero y predicción de flujos de caja. 
Analiza los datos históricos de esta empresa y genera una predicción para los próximos 3 meses.

Datos históricos mensuales (últimos 6 meses):
${JSON.stringify(monthlySummary, null, 2)}

Desglose por categoría:
${JSON.stringify(categoryBreakdown, null, 2)}

Genera predicciones para los meses: ${next3Months.join(', ')}

Considera:
- Tendencias de crecimiento o decrecimiento en ingresos
- Patrones estacionales si los hay
- Crecimiento promedio mensual
- Variabilidad en gastos fijos vs variables
- Ratio gastos/ingresos histórico

Sé realista y conservador. Basa las predicciones en los datos reales proporcionados.`,
      response_json_schema: {
        type: 'object',
        properties: {
          predictions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                month: { type: 'string' },
                ingresos_pred: { type: 'number' },
                gastos_pred: { type: 'number' },
                confidence: { type: 'number' },
              }
            }
          },
          methodology: { type: 'string' },
          trend: { type: 'string', enum: ['positiva', 'negativa', 'estable'] },
          trend_note: { type: 'string' },
        }
      }
    });

    // Map month labels from AI to our expected labels
    const mapped = (result.predictions || []).map((p, i) => ({
      month: next3Months[i] || p.month,
      ingresos_pred: Math.round(p.ingresos_pred || 0),
      gastos_pred: Math.round(p.gastos_pred || 0),
      confidence: p.confidence,
    }));

    setPrediction({ ...result, predictions: mapped });
    setLoading(false);
    return { ...result, predictions: mapped };
  };

  return { prediction, loading, predict };
}