import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, parseJsonSafe } from '../utils/sanitize.js';
import { logAudit } from '../services/auditService.js';
import { evaluateFeatureAccess } from '../services/rbacService.js';

const router = express.Router();

// Console Manager & Super Admin have operational control over Feature Control Center
router.use(authenticate, requireRole('console_manager', 'super_admin'));

function formatFeatureModule(db, mod) {
  const modifier = mod.last_modified_by
    ? db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(mod.last_modified_by)
    : null;
  const rules = db
    .prepare('SELECT role_slug, academic_year, is_enabled, updated_at FROM feature_access WHERE feature_id = ?')
    .all(mod.id);

  return {
    id: mod.id,
    moduleKey: mod.module_key,
    name: mod.name,
    description: mod.description,
    category: mod.category,
    isEnabled: Boolean(mod.is_enabled),
    maintenanceMode: Boolean(mod.maintenance_mode),
    suspendedUntil: mod.suspended_until,
    routeKeys: parseJsonSafe(mod.route_keys_json, []),
    usageCount: mod.usage_count || 0,
    lastModifiedAt: mod.last_modified_at,
    lastModifiedBy: modifier ? { id: modifier.id, name: modifier.name, email: modifier.email, role: modifier.role } : null,
    accessRules: rules.map((r) => ({
      roleSlug: r.role_slug,
      academicYear: Number(r.academic_year),
      isEnabled: Boolean(r.is_enabled),
      updatedAt: r.updated_at,
    })),
  };
}

/**
 * GET /api/console/overview
 */
router.get('/overview', (_req, res) => {
  const db = getDb();
  const modules = db.prepare('SELECT * FROM feature_modules ORDER BY id ASC').all();
  const formatted = modules.map((m) => formatFeatureModule(db, m));

  const totalModules = formatted.length;
  const activeModules = formatted.filter((m) => m.isEnabled && !m.maintenanceMode).length;
  const disabledModules = formatted.filter((m) => !m.isEnabled).length;
  const maintenanceModules = formatted.filter((m) => m.maintenanceMode).length;

  const academicYearMatrix = [1, 2, 3, 4].map((year) => {
    const enabledCount = modules.filter((m) => evaluateFeatureAccess(m, 'student', year).enabled).length;
    return {
      year,
      label: `${year}${year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'} Year`,
      enabledCount,
      restrictedCount: totalModules - enabledCount,
    };
  });

  const maintRow = db.prepare("SELECT value_json FROM platform_settings WHERE key = 'maintenance_mode'").get();
  const recentModifications = db
    .prepare(
      `SELECT * FROM audit_logs
       WHERE action LIKE 'FEATURE_%' OR action = 'MAINTENANCE_MODE_UPDATED'
       ORDER BY id DESC LIMIT 12`
    )
    .all()
    .map((r) => ({ ...r, details: parseJsonSafe(r.details_json, {}) }));

  return sendSuccess(res, {
    counts: {
      totalModules,
      activeModules,
      disabledModules,
      maintenanceModules,
    },
    maintenanceMode: parseJsonSafe(maintRow?.value_json, { enabled: false, message: '' }),
    academicYearMatrix,
    featureUsageStats: formatted.map((f) => ({
      moduleKey: f.moduleKey,
      name: f.name,
      category: f.category,
      isEnabled: f.isEnabled,
      usageCount: f.usageCount,
    })),
    recentModifications,
  });
});

/**
 * GET /api/console/features
 */
router.get('/features', (_req, res) => {
  const db = getDb();
  const modules = db.prepare('SELECT * FROM feature_modules ORDER BY id ASC').all();
  return sendSuccess(res, modules.map((m) => formatFeatureModule(db, m)));
});

/**
 * PATCH /api/console/features/:moduleKey/toggle
 */
router.patch('/features/:moduleKey/toggle', (req, res) => {
  const { moduleKey } = req.params;
  const b = req.body || {};
  const db = getDb();

  const mod = db.prepare('SELECT * FROM feature_modules WHERE module_key = ?').get(moduleKey);
  if (!mod) return sendError(res, 'Feature module not found.', 404);

  const nextEnabled = b.isEnabled !== undefined ? (b.isEnabled ? 1 : 0) : mod.is_enabled ? 0 : 1;
  const nextMaintenance = b.maintenanceMode !== undefined ? (b.maintenanceMode ? 1 : 0) : mod.maintenance_mode;
  const nextSuspended = b.suspendedUntil !== undefined ? (b.suspendedUntil || null) : mod.suspended_until;

  db.prepare(
    `UPDATE feature_modules
     SET is_enabled = ?, maintenance_mode = ?, suspended_until = ?,
         last_modified_by = ?, last_modified_at = datetime('now')
     WHERE id = ?`
  ).run(nextEnabled, nextMaintenance, nextSuspended, req.user.id, mod.id);

  logAudit({
    actor: req.user,
    action: nextEnabled ? 'FEATURE_ENABLED' : 'FEATURE_DISABLED',
    targetType: 'feature_module',
    targetId: moduleKey,
    targetLabel: mod.name,
    details: { isEnabled: Boolean(nextEnabled), maintenanceMode: Boolean(nextMaintenance), suspendedUntil: nextSuspended },
    req,
  });

  const updated = db.prepare('SELECT * FROM feature_modules WHERE id = ?').get(mod.id);
  return sendSuccess(
    res,
    formatFeatureModule(db, updated),
    `${mod.name} ${nextEnabled ? 'enabled' : 'disabled'}.`
  );
});

/**
 * PUT /api/console/features/:moduleKey/access
 * Configure role-wise and academic-year-wise availability for a feature.
 * Body: { rules: [{ roleSlug, academicYear, isEnabled }] }
 */
router.put('/features/:moduleKey/access', (req, res) => {
  const { moduleKey } = req.params;
  const rules = Array.isArray(req.body?.rules) ? req.body.rules : null;
  if (!rules) return sendError(res, 'rules array is required.', 400);

  const db = getDb();
  const mod = db.prepare('SELECT * FROM feature_modules WHERE module_key = ?').get(moduleKey);
  if (!mod) return sendError(res, 'Feature module not found.', 404);

  db.transaction(() => {
    db.prepare('DELETE FROM feature_access WHERE feature_id = ?').run(mod.id);
    const ins = db.prepare(
      `INSERT INTO feature_access (feature_id, role_slug, academic_year, is_enabled, updated_by, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))`
    );
    for (const r of rules) {
      const roleSlug = cleanText(r.roleSlug, 40) || 'all';
      const academicYear = Math.min(4, Math.max(0, Number(r.academicYear) || 0));
      const isEnabled = r.isEnabled ? 1 : 0;
      ins.run(mod.id, roleSlug, academicYear, isEnabled, req.user.id);
    }
    db.prepare("UPDATE feature_modules SET last_modified_by = ?, last_modified_at = datetime('now') WHERE id = ?").run(
      req.user.id,
      mod.id
    );
  })();

  logAudit({
    actor: req.user,
    action: 'FEATURE_ACCESS_CONFIGURED',
    targetType: 'feature_module',
    targetId: moduleKey,
    targetLabel: mod.name,
    details: { rulesCount: rules.length, rules },
    req,
  });

  const updated = db.prepare('SELECT * FROM feature_modules WHERE id = ?').get(mod.id);
  return sendSuccess(res, formatFeatureModule(db, updated), `Access rules updated for ${mod.name}.`);
});

/**
 * POST /api/console/features/restore-all
 * Restores all disabled, suspended, or maintenance-mode modules without deleting data.
 */
router.post('/features/restore-all', (req, res) => {
  const db = getDb();
  db.prepare(
    `UPDATE feature_modules
     SET is_enabled = 1, maintenance_mode = 0, suspended_until = NULL,
         last_modified_by = ?, last_modified_at = datetime('now')`
  ).run(req.user.id);

  logAudit({
    actor: req.user,
    action: 'FEATURE_BULK_RESTORE',
    targetType: 'feature_module',
    targetLabel: 'All Platform Modules',
    req,
  });

  const modules = db.prepare('SELECT * FROM feature_modules ORDER BY id ASC').all();
  return sendSuccess(
    res,
    modules.map((m) => formatFeatureModule(db, m)),
    'All platform modules have been restored.'
  );
});

/**
 * PUT /api/console/maintenance
 */
router.put('/maintenance', (req, res) => {
  const enabled = Boolean(req.body?.enabled);
  const message =
    cleanText(req.body?.message, 300) ||
    'ITP is undergoing scheduled maintenance. Please check back shortly.';

  const db = getDb();
  const payload = { enabled, message };
  db.prepare(
    `INSERT INTO platform_settings (key, value_json, updated_by, updated_at)
     VALUES ('maintenance_mode', ?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_by = excluded.updated_by, updated_at = datetime('now')`
  ).run(JSON.stringify(payload), req.user.id);

  logAudit({
    actor: req.user,
    action: 'MAINTENANCE_MODE_UPDATED',
    targetType: 'platform_settings',
    targetId: 'maintenance_mode',
    details: payload,
    req,
  });

  return sendSuccess(res, payload, `Maintenance mode ${enabled ? 'enabled' : 'disabled'}.`);
});

export default router;
