import { getDb } from '../db/database.js';

/**
 * Records an administrative, RBAC, or feature-control action in audit_logs.
 */
export function logAudit({
  actor = null,
  action,
  targetType = '',
  targetId = '',
  targetLabel = '',
  details = {},
  req = null,
}) {
  try {
    const db = getDb();
    const ip =
      req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req?.socket?.remoteAddress ||
      req?.ip ||
      '';

    db.prepare(
      `INSERT INTO audit_logs (
        actor_id, actor_email, actor_role, action,
        target_type, target_id, target_label, details_json, ip_address
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      actor?.id || null,
      actor?.email || 'system',
      actor?.role || 'system',
      String(action || 'UNKNOWN_ACTION'),
      String(targetType || ''),
      String(targetId ?? ''),
      String(targetLabel || ''),
      JSON.stringify(details || {}),
      String(ip)
    );
  } catch (err) {
    console.error('[Audit] Failed to write audit log:', err.message);
  }
}
