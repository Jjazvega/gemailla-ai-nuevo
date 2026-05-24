import { base44 } from '@/api/base44Client';

/**
 * Logs a user action to the audit trail.
 * Silently fails to avoid blocking the main user flow.
 */
export async function logAction({ companyId, userEmail, userName, action, entityType, entityId, details }) {
  if (!userEmail || !action) return;
  try {
    await base44.entities.AuditLog.create({
      company_id: companyId || '',
      user_email: userEmail,
      user_name: userName || '',
      action,
      entity_type: entityType || '',
      entity_id: entityId || '',
      details: String(details || ''),
    });
  } catch {
    // Non-blocking: audit log failures should not interrupt user actions
  }
}