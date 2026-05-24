import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// ─── Helpers ────────────────────────────────────────────────────────────────

function chunkText(text, maxChars = 800, overlap = 100) {
  if (typeof text !== 'string' || text.length === 0) return [];

  const safeMaxChars = Number.isFinite(maxChars) ? Math.max(1, Math.floor(maxChars)) : 800;
  const safeOverlapRaw = Number.isFinite(overlap) ? Math.max(0, Math.floor(overlap)) : 100;
  const safeOverlap = Math.min(safeOverlapRaw, safeMaxChars - 1);
  const step = safeMaxChars - safeOverlap;

  const chunks = [];
  for (let start = 0; start < text.length; start += step) {
    const end = Math.min(start + safeMaxChars, text.length);
    const chunk = text.slice(start, end).trim();
    if (chunk.length > 40) chunks.push(chunk);
    if (end >= text.length) break;
  }

  return chunks;
}

// Validates fiscal math: subtotal + IVA - retenciones ≈ total (±1% tolerance)
function validateFiscalMath(normalized) {
  const issues = [];
  const { subtotal, iva, total, retenciones_isr, retenciones_iva } = normalized;
  if (subtotal != null && iva != null && total != null) {
    const retISR = retenciones_isr || 0;
    const retIVA = retenciones_iva || 0;
    const computed = subtotal + iva - retISR - retIVA;
    const diff = Math.abs(computed - total);
    const tolerance = total * 0.01 + 0.10; // 1% + 10 cents
    if (diff > tolerance) {
      issues.push(`Descuadre fiscal: Subtotal(${subtotal}) + IVA(${iva}) - Retenciones(${retISR + retIVA}) = ${computed.toFixed(2)}, pero Total declarado = ${total}. Diferencia: $${diff.toFixed(2)}`);
    }
  }
  return issues;
}

// ─── Pipeline stages ────────────────────────────────────────────────────────

async function stageOCR(base44, docId, fileUrl) {
  await base44.asServiceRole.entities.Document.update(docId, {
    status: 'ocr', pipeline_stage: '1/5 — Extrayendo texto (OCR)'
  });

  const ocrResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `Extrae TODO el texto de este documento de forma fiel y completa. 
Si es una factura XML o CFDI, extrae TODOS los campos: UUID, RFC emisor/receptor, subtotal, IVA, retenciones, total, folio, serie, fecha, uso CFDI, conceptos.
Si es un PDF o imagen, transcribe el texto completo incluyendo números, fechas, RFC, importes y conceptos.
No interpretes ni resumas — solo extrae el texto raw.`,
    file_urls: [fileUrl],
    response_json_schema: {
      type: 'object',
      properties: {
        raw_text: { type: 'string', description: 'Texto completo extraído del documento' },
        detected_language: { type: 'string' },
        page_count: { type: 'number' },
        cfdi_uuid: { type: 'string', description: 'UUID del CFDI si aplica' }
      }
    }
  });

  return ocrResult;
}

async function stageNormalize(base44, docId, ocrText, docTitle) {
  await base44.asServiceRole.entities.Document.update(docId, {
    status: 'normalizing', pipeline_stage: '2/5 — Normalizando datos estructurados'
  });

  const normalized = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `Normaliza y estructura los datos de este documento fiscal/financiero mexicano.
Texto extraído:
${ocrText.slice(0, 4000)}

Documento: ${docTitle}

Extrae y estructura exactamente todos los campos. Presta especial atención a UUID, retenciones, y la matemática fiscal.`,
    response_json_schema: {
      type: 'object',
      properties: {
        doc_type: { type: 'string', enum: ['factura', 'nota_credito', 'recibo', 'contrato', 'estado_cuenta', 'declaración', 'nómina', 'otro'] },
        rfc_emisor: { type: 'string' },
        rfc_receptor: { type: 'string' },
        nombre_emisor: { type: 'string' },
        nombre_receptor: { type: 'string' },
        subtotal: { type: 'number' },
        iva: { type: 'number' },
        retenciones_isr: { type: 'number' },
        retenciones_iva: { type: 'number' },
        total: { type: 'number' },
        currency: { type: 'string' },
        doc_date: { type: 'string' },
        folio: { type: 'string' },
        serie: { type: 'string' },
        uuid: { type: 'string', description: 'UUID del CFDI' },
        uso_cfdi: { type: 'string' },
        metodo_pago: { type: 'string' },
        forma_pago: { type: 'string' },
        concepts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              description: { type: 'string' },
              quantity: { type: 'number' },
              unit_price: { type: 'number' },
              amount: { type: 'number' },
              clave_sat: { type: 'string' }
            }
          }
        },
        tags: { type: 'array', items: { type: 'string' } },
        ai_classification: { type: 'string' }
      }
    }
  });

  return normalized;
}

async function stageDuplicateCheck(base44, docId, companyId, normalized) {
  const alerts = [];

  // Check by UUID (strongest signal)
  if (normalized.uuid && normalized.uuid.length > 10) {
    const existing = await base44.asServiceRole.entities.Document.filter({
      company_id: companyId,
      'normalized_data.uuid': normalized.uuid
    });
    const others = existing.filter(d => d.id !== docId);
    if (others.length > 0) {
      alerts.push({
        type: 'duplicate_uuid',
        message: `UUID duplicado: ${normalized.uuid}. Ya existe el documento "${others[0].title}" (ID: ${others[0].id})`
      });
    }
  }

  // Check by RFC + Folio + Total (secondary signal)
  if (normalized.rfc_emisor && normalized.folio && normalized.total) {
    const existing = await base44.asServiceRole.entities.Document.filter({
      company_id: companyId,
      rfc_emisor: normalized.rfc_emisor,
      total: normalized.total
    });
    const others = existing.filter(d => d.id !== docId && d.normalized_data?.folio === normalized.folio);
    if (others.length > 0) {
      alerts.push({
        type: 'duplicate_folio',
        message: `Posible duplicado por RFC+Folio+Total: "${others[0].title}"`
      });
    }
  }

  return alerts;
}

async function stageFinancialAnalysis(base44, docId, normalized, ocrText, fiscalIssues, duplicateAlerts) {
  await base44.asServiceRole.entities.Document.update(docId, {
    status: 'analyzing', pipeline_stage: '3/5 — Análisis financiero y fiscal IA'
  });

  const allKnownIssues = [
    ...fiscalIssues,
    ...duplicateAlerts.map(a => a.message)
  ].join('\n') || 'Ninguno detectado automáticamente.';

  const analysis = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `Eres un analista financiero experto en fiscalidad mexicana (SAT, CFDI, IVA, ISR, retenciones).

Documento normalizado:
- Tipo: ${normalized.doc_type}
- RFC Emisor: ${normalized.rfc_emisor} (${normalized.nombre_emisor || ''})
- RFC Receptor: ${normalized.rfc_receptor} (${normalized.nombre_receptor || ''})
- UUID: ${normalized.uuid || 'No detectado'}
- Subtotal: $${normalized.subtotal || 0} | IVA: $${normalized.iva || 0} | Total: $${normalized.total || 0} ${normalized.currency || 'MXN'}
- Retenciones ISR: $${normalized.retenciones_isr || 0} | IVA: $${normalized.retenciones_iva || 0}
- Fecha: ${normalized.doc_date || 'N/A'} | Folio: ${normalized.folio || ''} | Serie: ${normalized.serie || ''}
- Uso CFDI: ${normalized.uso_cfdi || ''} | Método pago: ${normalized.metodo_pago || ''} | Forma pago: ${normalized.forma_pago || ''}
- Conceptos: ${JSON.stringify(normalized.concepts || []).slice(0, 800)}

PROBLEMAS DETECTADOS AUTOMÁTICAMENTE:
${allKnownIssues}

Texto original (extracto): ${ocrText.slice(0, 1000)}

Realiza análisis completo:
1. Riesgos tributarios o inconsistencias adicionales
2. Impacto en flujo de caja
3. Deducibilidad y acreditamiento IVA
4. Resumen ejecutivo claro para directivo
5. Recomendaciones específicas y accionables`,
    response_json_schema: {
      type: 'object',
      properties: {
        ai_summary: { type: 'string' },
        risk_level: { type: 'string', enum: ['bajo', 'medio', 'alto'] },
        anomalies: { type: 'array', items: { type: 'string' } },
        recommendations: { type: 'array', items: { type: 'string' } },
        tax_implications: { type: 'string' },
        cash_flow_impact: { type: 'string' },
        deductible: { type: 'boolean' },
        iva_creditable: { type: 'boolean' }
      }
    }
  });

  // Merge auto-detected issues into anomalies
  analysis.anomalies = [
    ...(analysis.anomalies || []),
    ...fiscalIssues,
    ...duplicateAlerts.map(a => `⚠️ ${a.message}`)
  ];

  return analysis;
}

async function stageIndexRAG(base44, docId, ocrText, normalized, analysis) {
  await base44.asServiceRole.entities.Document.update(docId, {
    status: 'indexing', pipeline_stage: '4/5 — Indexación semántica RAG'
  });

  const semanticText = [
    `DOCUMENTO: ${normalized.doc_type || 'desconocido'} | FOLIO: ${normalized.folio || ''} | SERIE: ${normalized.serie || ''}`,
    `UUID: ${normalized.uuid || 'sin UUID'}`,
    `RFC EMISOR: ${normalized.rfc_emisor || ''} | NOMBRE: ${normalized.nombre_emisor || ''}`,
    `RFC RECEPTOR: ${normalized.rfc_receptor || ''} | NOMBRE: ${normalized.nombre_receptor || ''}`,
    `IMPORTES: Subtotal $${normalized.subtotal || 0} | IVA $${normalized.iva || 0} | Ret.ISR $${normalized.retenciones_isr || 0} | Total $${normalized.total || 0} ${normalized.currency || 'MXN'}`,
    `FECHA: ${normalized.doc_date || ''} | USO CFDI: ${normalized.uso_cfdi || ''} | MÉTODO PAGO: ${normalized.metodo_pago || ''}`,
    `CONCEPTOS: ${(normalized.concepts || []).map(c => `${c.description} x${c.quantity} $${c.amount}`).join(' | ')}`,
    `CLASIFICACIÓN IA: ${normalized.ai_classification || ''}`,
    `RESUMEN EJECUTIVO: ${analysis.ai_summary || ''}`,
    `RIESGO: ${analysis.risk_level || 'bajo'} | DEDUCIBLE: ${analysis.deductible ? 'Sí' : 'No'} | IVA ACREDITABLE: ${analysis.iva_creditable ? 'Sí' : 'No'}`,
    `ANOMALÍAS: ${(analysis.anomalies || []).join(' | ')}`,
    `RECOMENDACIONES: ${(analysis.recommendations || []).join(' | ')}`,
    `IMPLICACIONES FISCALES: ${analysis.tax_implications || ''}`,
    `FLUJO DE CAJA: ${analysis.cash_flow_impact || ''}`,
    `TEXTO ORIGINAL: ${ocrText.slice(0, 800)}`
  ].join('\n');

  return chunkText(semanticText, 600, 80);
}

// ─── Main handler ────────────────────────────────────────────────────────────

async function runDocumentPipeline(base44, doc, docId) {
  try {
    // Stage 1: OCR
    const ocrResult = await stageOCR(base44, docId, doc.file_url);
    const ocrText = ocrResult.raw_text || '';

    // Stage 2: Normalize + extract UUID
    const normalized = await stageNormalize(base44, docId, ocrText, doc.title);
    if (ocrResult.cfdi_uuid && !normalized.uuid) normalized.uuid = ocrResult.cfdi_uuid;

    // Stage 3a: Fiscal math validation
    const fiscalIssues = validateFiscalMath(normalized);

    // Stage 3b: Duplicate check
    const duplicateAlerts = await stageDuplicateCheck(base44, docId, doc.company_id, normalized);

    // Stage 3c: Full financial analysis (includes issues from 3a+3b)
    const analysis = await stageFinancialAnalysis(base44, docId, normalized, ocrText, fiscalIssues, duplicateAlerts);

    // Stage 4: RAG indexing
    const ragChunks = await stageIndexRAG(base44, docId, ocrText, normalized, analysis);

    // Stage 5: Save all results
    await base44.asServiceRole.entities.Document.update(docId, {
      status: 'analyzed',
      pipeline_stage: '5/5 — Completado ✓',
      ocr_text: ocrText,
      normalized_data: normalized,
      financial_insights: {
        risk_level: analysis.risk_level || 'bajo',
        anomalies: analysis.anomalies || [],
        recommendations: analysis.recommendations || [],
        tax_implications: analysis.tax_implications || '',
        cash_flow_impact: analysis.cash_flow_impact || '',
        deductible: analysis.deductible,
        iva_creditable: analysis.iva_creditable
      },
      rag_chunks: ragChunks,
      doc_type: normalized.doc_type || doc.doc_type,
      rfc_emisor: normalized.rfc_emisor || '',
      rfc_receptor: normalized.rfc_receptor || '',
      subtotal: normalized.subtotal || 0,
      iva: normalized.iva || 0,
      total: normalized.total || 0,
      currency: normalized.currency || 'MXN',
      doc_date: normalized.doc_date || '',
      concepts: normalized.concepts || [],
      tags: normalized.tags || [],
      ai_summary: analysis.ai_summary || '',
      ai_classification: normalized.ai_classification || '',
      pipeline_error: null
    });

    // Create actionable alerts for any issues found
    const alertsToCreate = [];

    if (duplicateAlerts.length > 0) {
      for (const da of duplicateAlerts) {
        alertsToCreate.push({
          company_id: doc.company_id,
          title: `Documento duplicado detectado: ${doc.title}`,
          description: da.message,
          severity: 'alta',
          category: 'documental',
          status: 'abierta',
          source: 'pipeline_ia',
          entity_type: 'Document',
          entity_id: docId,
          metadata: { doc_title: doc.title, duplicate_type: da.type }
        });
      }
    }

    if (fiscalIssues.length > 0) {
      alertsToCreate.push({
        company_id: doc.company_id,
        title: `Descuadre fiscal en: ${doc.title}`,
        description: fiscalIssues.join('\n'),
        severity: 'critica',
        category: 'fiscal',
        status: 'abierta',
        source: 'pipeline_ia',
        entity_type: 'Document',
        entity_id: docId,
        metadata: { doc_title: doc.title }
      });
    }

    if (analysis.risk_level === 'alto') {
      alertsToCreate.push({
        company_id: doc.company_id,
        title: `Riesgo fiscal ALTO: ${doc.title}`,
        description: (analysis.anomalies || []).join('\n') || analysis.tax_implications || '',
        severity: 'alta',
        category: 'fiscal',
        status: 'abierta',
        source: 'pipeline_ia',
        entity_type: 'Document',
        entity_id: docId,
        metadata: { risk_level: analysis.risk_level, doc_title: doc.title }
      });
    }

    for (const alert of alertsToCreate) {
      await base44.asServiceRole.entities.Alert.create(alert);
    }
  } catch (error) {
    console.error('Pipeline error:', error);
    await base44.asServiceRole.entities.Document.update(docId, {
      status: 'error',
      pipeline_stage: '⚠️ Error en pipeline',
      pipeline_error: error.message
    });
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let payload = {};
    try {
      payload = await req.json();
    } catch {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { doc_id } = payload as { doc_id?: string };
    if (!doc_id) {
      return Response.json({ error: 'doc_id is required' }, { status: 400 });
    }

    const doc = await base44.asServiceRole.entities.Document.get(doc_id);
    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Verify user belongs to the document's company
    const memberships = await base44.asServiceRole.entities.CompanyMember.filter({
      company_id: doc.company_id,
      user_email: user.email,
      status: 'active'
    });
    if (!memberships || memberships.length === 0) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (doc.status === 'processing' || doc.status === 'ocr' || doc.status === 'normalizing' || doc.status === 'analyzing' || doc.status === 'indexing') {
      return Response.json({
        success: true,
        accepted: true,
        doc_id,
        status: doc.status,
        message: 'El documento ya está en procesamiento.'
      }, { status: 202 });
    }

    await base44.asServiceRole.entities.Document.update(doc_id, {
      status: 'processing',
      pipeline_stage: '0/5 — En cola para procesamiento IA',
      pipeline_error: null
    });

    queueMicrotask(() => {
      runDocumentPipeline(base44, doc, doc_id).catch((error) => {
        console.error('Unexpected async pipeline failure:', error);
      });
    });

    return Response.json({
      success: true,
      accepted: true,
      doc_id,
      status: 'processing',
      message: 'Documento recibido. El análisis continuará en segundo plano.'
    }, { status: 202 });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
