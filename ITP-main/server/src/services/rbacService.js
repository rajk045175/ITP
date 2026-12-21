import { getDb } from '../db/database.js';
import { parseJsonSafe } from '../utils/sanitize.js';

const SUPER_ADMIN_ONLY_PERMISSIONS = new Set([
  'users.delete',
  'admins.manage',
  'console_managers.manage',
  'roles.create',
  'roles.edit',
  'roles.delete',
  'roles.manage',
  'permissions.configure',
  'audit_logs.view',
  'audit_logs.export',
]);

/**
 * Computes effective permission keys and assigned roles for a user.
 * Super Admin gets full authority ('*').
 * Console Manager gets feature control & operational permissions, never Super Admin sensitive controls.
 * All other roles get permissions from active non-expired user_roles + active temporary_permissions.
 */
export function getUserAccessContext(userId, baseRole) {
  const db = getDb();

  if (baseRole === 'super_admin') {
    const allPerms = db.prepare('SELECT key FROM permissions').all().map((p) => p.key);
    return {
      isSuperAdmin: true,
      permissions: allPerms,
      permissionSet: new Set(['*', ...allPerms]),
      assignedRoles: db
        .prepare(
          `SELECT r.id, r.slug, r.name, ur.expires_at
           FROM user_roles ur JOIN roles r ON r.id = ur.role_id
           WHERE ur.user_id = ? AND ur.is_active = 1`
        )
        .all(userId),
      temporaryPermissions: [],
    };
  }

  // Active, non-expired user_roles
  const assignedRoles = db
    .prepare(
      `SELECT r.id, r.slug, r.name, r.hierarchy_level, ur.expires_at
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ?
         AND ur.is_active = 1
         AND (ur.expires_at IS NULL OR datetime(ur.expires_at) > datetime('now'))`
    )
    .all(userId);

  const roleIds = assignedRoles.map((r) => r.id);

  // Fallback to baseRole if user has no explicit user_roles rows
  if (roleIds.length === 0 && baseRole) {
    const baseRoleRow = db.prepare('SELECT id, slug, name, hierarchy_level FROM roles WHERE slug = ?').get(baseRole);
    if (baseRoleRow) {
      roleIds.push(baseRoleRow.id);
      assignedRoles.push({ ...baseRoleRow, expires_at: null });
    }
  }

  const permSet = new Set();

  if (roleIds.length > 0) {
    const placeholders = roleIds.map(() => '?').join(',');
    const rolePerms = db
      .prepare(
        `SELECT DISTINCT p.key
         FROM role_permissions rp
         JOIN permissions p ON p.id = rp.permission_id
         WHERE rp.role_id IN (${placeholders})`
      )
      .all(...roleIds);
    for (const row of rolePerms) {
      permSet.add(row.key);
    }
  }

  // Active, non-revoked, non-expired temporary permissions
  const tempPerms = db
    .prepare(
      `SELECT tp.id, p.key, p.module, p.action, tp.reason, tp.expires_at
       FROM temporary_permissions tp
       JOIN permissions p ON p.id = tp.permission_id
       WHERE tp.user_id = ?
         AND tp.is_revoked = 0
         AND datetime(tp.expires_at) > datetime('now')`
    )
    .all(userId);

  for (const tp of tempPerms) {
    permSet.add(tp.key);
  }

  // Strict guard: Console Manager must never automatically inherit Super Admin sensitive controls
  if (baseRole === 'console_manager') {
    for (const restricted of SUPER_ADMIN_ONLY_PERMISSIONS) {
      permSet.delete(restricted);
    }
  }

  return {
    isSuperAdmin: false,
    permissions: Array.from(permSet),
    permissionSet: permSet,
    assignedRoles,
    temporaryPermissions: tempPerms,
  };
}

export function userHasPermission(user, ...requiredKeys) {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  const set = user.permissionSet || new Set(user.permissions || []);
  if (set.has('*')) return true;
  return requiredKeys.some((k) => set.has(k));
}

/**
 * Evaluates whether a feature module is enabled for a given role and academic year.
 * Super Admin & Console Manager always retain visibility to manage modules.
 */
export function evaluateFeatureAccess(moduleRow, roleSlug, academicYear) {
  if (!moduleRow) {
    return { enabled: true, reason: '' };
  }

  if (!moduleRow.is_enabled) {
    return { enabled: false, reason: `${moduleRow.name} is currently disabled by Console Manager.` };
  }

  if (moduleRow.maintenance_mode) {
    return { enabled: false, reason: `${moduleRow.name} is temporarily in maintenance mode.` };
  }

  if (moduleRow.suspended_until) {
    const until = new Date(moduleRow.suspended_until);
    if (!Number.isNaN(until.getTime()) && until.getTime() > Date.now()) {
      return {
        enabled: false,
        reason: `${moduleRow.name} is temporarily suspended until ${until.toLocaleString()}.`,
      };
    }
  }

  const db = getDb();
  const rules = db
    .prepare('SELECT role_slug, academic_year, is_enabled FROM feature_access WHERE feature_id = ?')
    .all(moduleRow.id);

  if (rules.length === 0) {
    return { enabled: true, reason: '' };
  }

  const year = Number(academicYear) || 0;
  // Precedence: exact (role, year) -> (role, 0) -> ('all', year) -> ('all', 0)
  const findRule = (r, y) => rules.find((x) => x.role_slug === r && Number(x.academic_year) === y);

  const matched =
    findRule(roleSlug, year) ||
    findRule(roleSlug, 0) ||
    findRule('all', year) ||
    findRule('all', 0);

  if (matched && !matched.is_enabled) {
    return {
      enabled: false,
      reason: `${moduleRow.name} is restricted for your role or academic year.`,
    };
  }

  return { enabled: true, reason: '' };
}

export function isFeatureEnabledForUser(moduleKey, user) {
  if (!user) return { enabled: false, reason: 'Authentication required.' };
  if (user.role === 'super_admin' || user.role === 'console_manager') {
    return { enabled: true, reason: '' };
  }
  const db = getDb();
  const mod = db.prepare('SELECT * FROM feature_modules WHERE module_key = ?').get(moduleKey);
  return evaluateFeatureAccess(mod, user.role, user.academic_year);
}

export function getEffectiveFeaturesForUser(roleSlug, academicYear) {
  const db = getDb();
  const modules = db.prepare('SELECT * FROM feature_modules ORDER BY id ASC').all();
  const maintenanceRow = db.prepare("SELECT value_json FROM platform_settings WHERE key = 'maintenance_mode'").get();
  const maintenance = parseJsonSafe(maintenanceRow?.value_json, { enabled: false, message: '' });

  const result = {};
  const routeRestrictions = {};

  for (const mod of modules) {
    const isPrivileged = roleSlug === 'super_admin' || roleSlug === 'console_manager';
    const evalRes = isPrivileged
      ? { enabled: true, reason: '' }
      : evaluateFeatureAccess(mod, roleSlug, academicYear);

    const routeKeys = parseJsonSafe(mod.route_keys_json, []);
    result[mod.module_key] = {
      moduleKey: mod.module_key,
      name: mod.name,
      category: mod.category,
      isEnabledGlobally: Boolean(mod.is_enabled),
      maintenanceMode: Boolean(mod.maintenance_mode),
      suspendedUntil: mod.suspended_until,
      enabledForUser: evalRes.enabled,
      reason: evalRes.reason,
      routeKeys,
    };

    if (!evalRes.enabled) {
      for (const rk of routeKeys) {
        routeRestrictions[rk] = {
          moduleKey: mod.module_key,
          moduleName: mod.name,
          reason: evalRes.reason,
        };
      }
    }
  }

  return {
    maintenanceMode: Boolean(maintenance.enabled),
    maintenanceMessage: maintenance.message || '',
    modules: result,
    routeRestrictions,
  };
}
