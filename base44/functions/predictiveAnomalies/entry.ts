import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { sample, monthlySummary } = await req.json();
    if (!sample?.length) return Response.json({ error: 'sample requerido' }, { status: 400 });

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un experto en detección de anomalías financieras. Analiza las transacciones y datos mensuales y encuentra desviaciones estadísticas importantes.

Transacciones recientes (muestra):
${JSON.stringify(sample, null, 2)}

Resumen mensual:
${JSON.stringify(monthlySummary, null, 2)}

Detecta:
1. Transacciones individuales que sean outliers (muy por encima o por debajo del promedio de su categoría)
2. Meses con variación inusual en ingresos o gastos (más del 30% de desviación del promedio)
3. Patrones irregulares (gastos duplicados sospechosos, días con muchas transacciones, etc.)

Para cada anomalía, indica: descripción, tipo, monto involucrado, fecha/periodo, severidad (alta/media/baja) y recomendación de acción.`,
      response_json_schema: {
        type: 'object',
        properties: {
          anomalies: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                type: { type: 'string' },
                amount: { type: 'number' },
                period: { type: 'string' },
                severity: { type: 'string', enum: ['alta', 'media', 'baja'] },
                recommendation: { type: 'string' },
              }
            }
          },
          health_score: { type: 'number' },
          summary: { type: 'string' },
          total_anomalies_found: { type: 'number' },
        }
      }
    });

    return Response.json(res);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});