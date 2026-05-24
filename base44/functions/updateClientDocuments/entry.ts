import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Verify admin access
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { event, data, old_data, payload_too_large } = await req.json();

    // If payload was too large, fetch the full data
    let currentData = data;
    let previousData = old_data;
    
    if (payload_too_large) {
      currentData = await base44.entities.get('CRMClient', event.entity_id);
      previousData = currentData; // Can't get old data if payload was too large
    }

    // Check if RFC changed
    if (!previousData?.rfc || !currentData?.rfc || previousData.rfc === currentData.rfc) {
      return Response.json({ updated: 0, reason: 'RFC did not change' });
    }

    // Find documents with the old RFC as receptor
    const documents = await base44.entities.Document.filter({ 
      company_id: currentData.company_id,
      rfc_receptor: previousData.rfc 
    });

    if (!documents || documents.length === 0) {
      return Response.json({ updated: 0, reason: 'No documents found with old RFC' });
    }

    // Update all matching documents with new RFC
    let updatedCount = 0;
    for (const doc of documents) {
      await base44.entities.Document.update(doc.id, {
        rfc_receptor: currentData.rfc,
        notes: doc.notes ? `${doc.notes}\n[Actualizado automáticamente: RFC cambiado de ${previousData.rfc} a ${currentData.rfc} el ${new Date().toISOString()}]` : `[Actualizado automáticamente: RFC cambiado de ${previousData.rfc} a ${currentData.rfc} el ${new Date().toISOString()}]`
      });
      updatedCount++;
    }

    return Response.json({ 
      updated: updatedCount,
      old_rfc: previousData.rfc,
      new_rfc: currentData.rfc,
      client_name: currentData.name
    });
  } catch (error) {
    console.error('Error updating documents:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});