import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { format, addMonths, startOfMonth } from 'npm:date-fns@3.6.0';
import { es } from 'npm:date-fns@3.6.0/locale';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { avgIngresos, avgGastos, variableDescriptions } = await req.json();

    const next6 = [1, 2, 3, 4, 5, 6].map(i =>
      format(addMonths(startOfMonth(new Date()), i), 'MMM yy', { locale: es })
    );

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un consultor financiero experto en simulación de escenarios de negocio. 

Datos base actuales:
- Ingresos promedio mensual: $${Math.round(avgIngresos).toLocaleString()}
- Gastos promedio mensual: $${Math.round(avgGastos).toLocaleString()}
- Utilidad neta promedio: $${Math.round(avgIngresos - avgGastos).toLocaleString()}
- Margen neto: ${avgIngresos > 0 ? ((avgIngresos - avgGastos) / avgIngresos * 100).toFixed(1) : 0}%

Cambios propuestos por el usuario:
${variableDescriptions}

Meses a proyectar: ${next6.join(', ')}

Simula el impacto de TODOS los cambios combinados y genera:
1. Proyección mensual de ingresos y gastos simulados para los 6 meses.
2. Comparativa con la línea base (sin cambios).
3. Impacto total en utilidad neta (absoluto y porcentual).
4. Punto de equilibrio si aplica.
5. Riesgos y oportunidades clave de este escenario.
6. Recomendación ejecutiva: ¿Vale la pena implementar estos cambios?

Sé específico con los números. Si hay efectos secundarios (ej. subir precio puede bajar volumen), califícalos.`,
      response_json_schema: {
        type: 'object',
        properties: {
          projections: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                month: { type: 'string' },
                ingresos_base: { type: 'number' },
                gastos_base: { type: 'number' },
                ingresos_simulado: { type: 'number' },
                gastos_simulado: { type: 'number' },
              }
            }
          },
          total_impact_amount: { type: 'number' },
          total_impact_percent: { type: 'number' },
          breakeven_month: { type: 'string' },
          risks: { type: 'array', items: { type: 'string' } },
          opportunities: { type: 'array', items: { type: 'string' } },
          recommendation: { type: 'string' },
          verdict: { type: 'string', enum: ['positivo', 'negativo', 'neutral'] },
        }
      }
    });

    const mapped = (res.projections || []).map((p, i) => ({
      month: next6[i] || p.month,
      ingresos_base: Math.round(Number(p.ingresos_base) || avgIngresos),
      gastos_base: Math.round(Number(p.gastos_base) || avgGastos),
      ingresos_simulado: Math.round(Number(p.ingresos_simulado) || 0),
      gastos_simulado: Math.round(Number(p.gastos_simulado) || 0),
      utilidad_base: Math.round((Number(p.ingresos_base) || avgIngresos) - (Number(p.gastos_base) || avgGastos)),
      utilidad_simulado: Math.round((Number(p.ingresos_simulado) || 0) - (Number(p.gastos_simulado) || 0)),
    }));

    return Response.json({ ...res, projections: mapped });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});