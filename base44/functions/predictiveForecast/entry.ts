import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { format, addMonths, startOfMonth } from 'npm:date-fns@3.6.0';
import { es } from 'npm:date-fns@3.6.0/locale';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { monthlySummary } = await req.json();
    if (!monthlySummary?.length) return Response.json({ error: 'monthlySummary requerido' }, { status: 400 });

    const next6 = [1, 2, 3, 4, 5, 6].map(i =>
      format(addMonths(startOfMonth(new Date()), i), 'MMM yy', { locale: es })
    );

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un experto en forecasting de ventas. Analiza los datos históricos mensuales y genera un pronóstico para los próximos 6 meses.

Datos históricos (${monthlySummary.length} meses):
${JSON.stringify(monthlySummary, null, 2)}

Meses a predecir: ${next6.join(', ')}

Instrucciones:
- Detecta tendencia, estacionalidad y ciclos.
- Genera predicciones realistas con intervalos de confianza (optimista y pesimista).
- Calcula tasa de crecimiento promedio mensual.
- Identifica el mes pico y el mes valle del pronóstico.
- Escribe un insight ejecutivo de 2 oraciones.`,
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
                ingresos_optimista: { type: 'number' },
                ingresos_pesimista: { type: 'number' },
                confidence: { type: 'number' },
              }
            }
          },
          trend: { type: 'string', enum: ['positiva', 'negativa', 'estable'] },
          growth_rate: { type: 'number' },
          peak_month: { type: 'string' },
          valley_month: { type: 'string' },
          insight: { type: 'string' },
        }
      }
    });

    const mapped = (res.predictions || []).map((p, i) => ({
      month: next6[i] || p.month,
      ingresos_pred: Math.round(Number(p.ingresos_pred) || 0),
      gastos_pred: Math.round(Number(p.gastos_pred) || 0),
      ingresos_optimista: Math.round(Number(p.ingresos_optimista) || 0),
      ingresos_pesimista: Math.round(Number(p.ingresos_pesimista) || 0),
      confidence: Number(p.confidence) || 0,
      isPrediction: true,
    }));

    return Response.json({ ...res, predictions: mapped, next6 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});