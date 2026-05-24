import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { companyName, totalIngresos, totalGastos, balance, margen, trendIngresos, catGastos, negativMonths, totalMonths } = await req.json();

    const prompt = `Eres un experto en gestión de riesgos financieros y cumplimiento normativo para empresas mexicanas (SAT, IMSS, INFONAVIT, Ley General de Sociedades Mercantiles).

Analiza los siguientes datos financieros de la empresa "${companyName}" y genera un análisis completo de riesgos:

DATOS FINANCIEROS:
- Ingresos totales: $${totalIngresos.toLocaleString()} MXN
- Gastos totales: $${totalGastos.toLocaleString()} MXN  
- Balance neto: $${balance.toLocaleString()} MXN
- Margen operativo: ${margen}%
- Tendencia ingresos últimos 3 meses: ${trendIngresos}%
- Top categorías de gasto: ${catGastos}
- Meses con flujo negativo: ${negativMonths} de ${totalMonths}

Responde ÚNICAMENTE con un JSON con esta estructura exacta:
{
  "resumen_ejecutivo": "párrafo de 2-3 oraciones con el estado general de riesgo",
  "nivel_riesgo_global": "alto|medio|bajo",
  "riesgos": [
    {
      "categoria": "Liquidez|Fiscal|Cumplimiento|Operacional|Concentración|Tendencia",
      "titulo": "...",
      "descripcion": "...",
      "nivel": "alto|medio|bajo",
      "impacto": "...",
      "mitigacion": "acción concreta recomendada"
    }
  ],
  "acciones_inmediatas": ["acción 1", "acción 2", "acción 3"],
  "cumplimiento_normativo": {
    "sat": "observación sobre obligaciones SAT",
    "imss": "observación sobre obligaciones IMSS/INFONAVIT",
    "general": "observación general de cumplimiento"
  }
}`;

    const data = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          resumen_ejecutivo: { type: 'string' },
          nivel_riesgo_global: { type: 'string' },
          riesgos: { type: 'array', items: { type: 'object' } },
          acciones_inmediatas: { type: 'array', items: { type: 'string' } },
          cumplimiento_normativo: { type: 'object' },
        }
      }
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});