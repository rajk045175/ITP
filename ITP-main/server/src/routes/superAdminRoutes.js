import express from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, isValidEmail, parseJsonSafe } from '../utils/sanitize.js';
import { logAudit } from '../services/auditService.js';

const router = express.Router();

// Strictly Super Admin only — Console Manager and Admin are denied (403)
router.use(authenticate, requireRole('super_admin'));

const YEAR_LABELS = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year',
  4: '4th Year',
};

/**
 * GET /api/super-admin/overview
 */
router.get('/overview', (_req, res) => {
  const db = getDb();

  const totalUsers = db.prepare('SELECT COUNT(*) AS c FROM users').get()?.c || 0;
  const totalStudents = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").get()?.c || 0;
  const totalAdmins = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'").get()?.c || 0;
  const totalConsoleManagers = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'console_manager'").get()?.c || 0;
  const totalFaculty = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'faculty'").get()?.c || 0;
  const totalAlumni = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'alumni'").get()?.c || 0;
  const totalSuperAdmins = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'super_admin'").get()?.c || 0;

  const totalModules = db.prepare('SELECT COUNT(*) AS c FROM feature_modules').get()?.c || 0;
  const activeModules = db.prepare('SELECT COUNT(*) AS c FROM feature_modules WHERE is_enabled = 1 AND maintenance_mode = 0').get()?.c || 0;
  const disabledModules = totalModules - activeModules;

  const totalRoles = db.prepare('SELECT COUNT(*) AS c FROM roles').get()?.c || 0;
  const totalPermissions = db.prepare('SELECT COUNT(*) AS c FROM permissions').get()?.c || 0;
  const activeTempPerms = db
    .prepare("SELECT COUNT(*) AS c FROM temporary_permissions WHERE is_revoked = 0 AND datetime(expires_at) > datetime('now')")
    .get()?.c || 0;

  const roleDistribution = [
    { role: 'super_admin', label: 'Super Admin', count: totalSuperAdmins },
    { role: 'console_manager', label: 'Console Manager', count: totalConsoleManagers },
    { role: 'admin', label: 'Admin', count: totalAdmins },
    { role: 'faculty', label: 'Faculty / Staff', count: totalFaculty },
    { role: 'student', label: 'Students', count: totalStudents },
    { role: 'alumni', label: 'Alumni', count: totalAlumni },
  ];

  const recentActivities = db
    .prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 12')
    .all()
    .map((r) => ({ ...r, details: parseJsonSafe(r.details_json, {}) }));

  const permissionChanges = db
    .prepare(
      `SELECT * FROM audit_logs
       WHERE action LIKE '%ROLE%' OR action LIKE '%PERMISSION%'
       ORDER BY id DESC LIMIT 10`
    )
    .all()
    .map((r) => ({ ...r, details: parseJsonSafe(r.details_json, {}) }));

  const configRow = db.prepare("SELECT value_json FROM platform_settings WHERE key = 'platform_config'").get();
  const maintRow = db.prepare("SELECT value_json FROM platform_settings WHERE key = 'maintenance_mode'").get();

  return sendSuccess(res, {
    counts: {
      totalUsers,
      totalStudents,
      totalAdmins,
      totalConsoleManagers,
      totalFaculty,
      totalAlumni,
      totalSuperAdmins,
      totalModules,
      activeModules,
      disabledModules,
      totalRoles,
      totalPermissions,
      activeTempPerms,
    },
    roleDistribution,
    recentActivities,
    permissionChanges,
    platformConfig: parseJsonSafe(configRow?.value_json, {}),
    maintenanceMode: parseJsonSafe(maintRow?.value_json, { enabled: false }),
  });
});

/**
 * GET /api/super-admin/users
 */
router.get('/users', (req, res) => {
  const db = getDb();
  const { role, search } = req.query;

  let query = `
    SELECT u.id, u.name, u.short_name, u.email, u.role, u.academic_year, u.year_label,
           u.register_number, u.department, u.batch, u.is_active, u.created_at, u.updated_at
    FROM users u
    WHERE 1=1
  `;
  const params = [];
  if (role && role !== 'All') {
    query += ' AND u.role = ?';
    params.push(role);
  }
  if (search) {
    query += ' AND (LOWER(u.name) LIKE ? OR LOWER(u.email) LIKE ? OR LOWER(u.register_number) LIKE ?)';
    const like = `%${String(search).toLowerCase()}%`;
    params.push(like, like, like);
  }
  query += ' ORDER BY u.id DESC';

  const users = db.prepare(query).all(...params);
  const roleRows = db
    .prepare(
      `SELECT ur.user_id, r.id AS role_id, r.slug, r.name, ur.expires_at, ur.is_active
       FROM user_roles ur JOIN roles r ON r.id = ur.role_id
       WHERE ur.is_active = 1`
    )
    .all();

  const rolesByUser = new Map();
  for (const rr of roleRows) {
    if (!rolesByUser.has(rr.user_id)) rolesByUser.set(rr.user_id, []);
    rolesByUser.get(rr.user_id).push(rr);
  }

  return sendSuccess(
    res,
    users.map((u) => ({
      ...u,
      assignedRoles: rolesByUser.get(u.id) || [],
    }))
  );
});

/**
 * POST /api/super-admin/users
 * Create a new Admin, Console Manager, Faculty, Student, or Super Admin account.
 */
router.post('/users', (req, res) => {
  const b = req.body || {};
  const name = cleanText(b.name, 120);
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');
  const role = String(b.role || 'admin').toLowerCase();
  const allowedRoles = ['super_admin', 'console_manager', 'admin', 'faculty', 'student', 'alumni'];

  if (!name || !isValidEmail(email) || password.length < 6) {
    return sendError(res, 'Valid name, email, and password (min 6 chars) are required.', 400);
  }
  if (!allowedRoles.includes(role)) {
    return sendError(res, 'Invalid role specified.', 400);
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email);
  if (existing) {
    return sendError(res, 'An account with this email already exists.', 409);
  }

  const academicYear = Math.min(4, Math.max(1, Number(b.academicYear) || (role === 'student' ? 1 : 4)));
  const shortName = name.split(/\s+/)[0].toUpperCase().slice(0, 14);
  const department = cleanText(b.department, 120) || 'ITP Central Administration';
  const registerNumber = cleanText(b.registerNumber, 40) || `ITP${Date.now().toString().slice(-6)}`;
  const batch = cleanText(b.batch, 12) || (role === 'student' ? String(2030 - academicYear) : role.toUpperCase());
  const yearLabel =
    role === 'student'
      ? YEAR_LABELS[academicYear]
      : role === 'super_admin'
      ? 'Master Authority'
      : role === 'console_manager'
      ? 'Feature Controller'
      : role === 'admin'
      ? 'Administrator'
      : 'Faculty Mentor';

  const passwordHash = bcrypt.hashSync(password, 10);

  const tx = db.transaction(() => {
    const resInsert = db
      .prepare(
        `INSERT INTO users (
          name, short_name, email, password_hash, role, academic_year, year_label,
          year_confirmed, register_number, department, batch, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 1)`
      )
      .run(name, shortName, email, passwordHash, role, academicYear, yearLabel, registerNumber, department, batch);

    const newUserId = resInsert.lastInsertRowid;
    db.prepare('INSERT OR IGNORE INTO notification_preferences (user_id) VALUES (?)').run(newUserId);

    if (role === 'student') {
      db.prepare('INSERT OR IGNORE INTO student_profiles (user_id, semester) VALUES (?, ?)').run(
        newUserId,
        `Semester ${academicYear * 2 - 1}`
      );
      db.prepare('INSERT OR IGNORE INTO academic_records (user_id, cgpa) VALUES (?, 0.0)').run(newUserId);
    }

    const roleIds = Array.isArray(b.roleIds) && b.roleIds.length > 0 ? b.roleIds : [];
    if (roleIds.length > 0) {
      const ins = db.prepare(
        'INSERT OR IGNORE INTO user_roles (user_id, role_id, assigned_by, is_active) VALUES (?, ?, ?, 1)'
      );
      for (const rid of roleIds) {
        ins.run(newUserId, Number(rid), req.user.id);
      }
    } else {
      const baseRoleRow = db.prepare('SELECT id FROM roles WHERE slug = ?').get(role);
      if (baseRoleRow) {
        db.prepare(
          'INSERT OR IGNORE INTO user_roles (user_id, role_id, assigned_by, is_active) VALUES (?, ?, ?, 1)'
        ).run(newUserId, baseRoleRow.id, req.user.id);
      }
    }

    return newUserId;
  });

  const newUserId = tx();
  logAudit({
    actor: req.user,
    action: 'USER_CREATED',
    targetType: 'user',
    targetId: newUserId,
    targetLabel: `${name} (${email})`,
    details: { role, department },
    req,
  });

  const created = db
    .prepare('SELECT id, name, short_name, email, role, academic_year, year_label, register_number, department, batch, is_active, created_at FROM users WHERE id = ?')
    .get(newUserId);

  return sendSuccess(res, created, `Account created for ${name}.`, 201);
});

/**
 * PUT /api/super-admin/users/:id
 */
router.put('/users/:id', (req, res) => {
  const targetId = Number(req.params.id);
  const b = req.body || {};
  const db = getDb();

  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  if (!existing) return sendError(res, 'User not found.', 404);

  if (targetId === req.user.id && b.is_active === 0) {
    return sendError(res, 'You cannot deactivate your own Super Admin account.', 400);
  }

  const nextName = b.name ? cleanText(b.name, 120) : existing.name;
  const nextRole = b.role ? String(b.role).toLowerCase() : existing.role;
  const nextDept = b.department !== undefined ? cleanText(b.department, 120) : existing.department;
  const nextActive = b.is_active !== undefined ? (b.is_active ? 1 : 0) : existing.is_active;
  const nextYear = b.academicYear ? Math.min(4, Math.max(1, Number(b.academicYear))) : existing.academic_year;

  db.prepare(
    `UPDATE users SET name = ?, role = ?, department = ?, is_active = ?, academic_year = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextName, nextRole, nextDept, nextActive, nextYear, targetId);

  if (b.password && String(b.password).length >= 6) {
    const hash = bcrypt.hashSync(String(b.password), 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, targetId);
  }

  logAudit({
    actor: req.user,
    action: 'USER_UPDATED',
    targetType: 'user',
    targetId,
    targetLabel: existing.email,
    details: { previousRole: existing.role, nextRole, is_active: nextActive, passwordReset: Boolean(b.password) },
    req,
  });

  const updated = db
    .prepare('SELECT id, name, short_name, email, role, academic_year, year_label, register_number, department, batch, is_active FROM users WHERE id = ?')
    .get(targetId);
  return sendSuccess(res, updated, 'User updated successfully.');
});

/**
 * DELETE /api/super-admin/users/:id
 */
router.delete('/users/:id', (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) {
    return sendError(res, 'You cannot delete your own Super Admin account.', 400);
  }
  const db = getDb();
  const existing = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(targetId);
  if (!existing) return sendError(res, 'User not found.', 404);

  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);

  logAudit({
    actor: req.user,
    action: 'USER_DELETED',
    targetType: 'user',
    targetId,
    targetLabel: `${existing.name} (${existing.email})`,
    details: { deletedRole: existing.role },
    req,
  });

  return sendSuccess(res, { id: targetId }, 'User deleted successfully.');
});

/**
 * GET /api/super-admin/permissions
 */
router.get('/permissions', (_req, res) => {
  const db = getDb();
  const perms = db.prepare('SELECT * FROM permissions ORDER BY module ASC, id ASC').all();
  return sendSuccess(res, perms);
});

/**
 * GET /api/super-admin/roles
 */
router.get('/roles', (_req, res) => {
  const db = getDb();
  const roles = db.prepare('SELECT * FROM roles ORDER BY hierarchy_level ASC, id ASC').all();
  const rpRows = db
    .prepare(
      `SELECT rp.role_id, p.id AS permission_id, p.key
       FROM role_permissions rp JOIN permissions p ON p.id = rp.permission_id`
    )
    .all();
  const userCounts = db
    .prepare('SELECT role_id, COUNT(*) AS c FROM user_roles WHERE is_active = 1 GROUP BY role_id')
    .all();

  const permMap = new Map();
  for (const r of rpRows) {
    if (!permMap.has(r.role_id)) permMap.set(r.role_id, []);
    permMap.get(r.role_id).push({ id: r.permission_id, key: r.key });
  }
  const countMap = new Map(userCounts.map((c) => [c.role_id, c.c]));

  return sendSuccess(
    res,
    roles.map((r) => ({
      ...r,
      permissions: permMap.get(r.id) || [],
      permissionKeys: (permMap.get(r.id) || []).map((p) => p.key),
      userCount: countMap.get(r.id) || 0,
    }))
  );
});

/**
 * POST /api/super-admin/roles
 */
router.post('/roles', (req, res) => {
  const b = req.body || {};
  const name = cleanText(b.name, 80);
  const description = cleanText(b.description, 300);
  const hierarchyLevel = Number(b.hierarchyLevel) || 35;
  const permissionIds = Array.isArray(b.permissionIds) ? b.permissionIds.map(Number).filter(Boolean) : [];

  if (!name) return sendError(res, 'Role name is required.', 400);
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  const db = getDb();
  const existing = db.prepare('SELECT id FROM roles WHERE slug = ? OR LOWER(name) = ?').get(slug, name.toLowerCase());
  if (existing) return sendError(res, 'A role with this name already exists.', 409);

  const roleId = db.transaction(() => {
    const r = db
      .prepare('INSERT INTO roles (slug, name, description, hierarchy_level, is_system, created_by) VALUES (?, ?, ?, ?, 0, ?)')
      .run(slug, name, description, hierarchyLevel, req.user.id);
    const id = r.lastInsertRowid;
    const ins = db.prepare('INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)');
    for (const pid of permissionIds) {
      ins.run(id, pid);
    }
    return id;
  })();

  logAudit({
    actor: req.user,
    action: 'ROLE_CREATED',
    targetType: 'role',
    targetId: roleId,
    targetLabel: name,
    details: { slug, permissionCount: permissionIds.length },
    req,
  });

  return sendSuccess(res, { id: roleId, slug, name, description, hierarchyLevel }, `Custom role "${name}" created.`, 201);
});

/**
 * PUT /api/super-admin/roles/:id
 */
router.put('/roles/:id', (req, res) => {
  const roleId = Number(req.params.id);
  const b = req.body || {};
  const db = getDb();

  const role = db.prepare('SELECT * FROM roles WHERE id = ?').get(roleId);
  if (!role) return sendError(res, 'Role not found.', 404);

  const name = b.name ? cleanText(b.name, 80) : role.name;
  const description = b.description !== undefined ? cleanText(b.description, 300) : role.description;
  const permissionIds = Array.isArray(b.permissionIds) ? b.permissionIds.map(Number).filter(Boolean) : null;

  db.transaction(() => {
    db.prepare("UPDATE roles SET name = ?, description = ?, updated_at = datetime('now') WHERE id = ?").run(
      name,
      description,
      roleId
    );
    if (permissionIds !== null) {
      db.prepare('DELETE FROM role_permissions WHERE role_id = ?').run(roleId);
      const ins = db.prepare('INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)');
      for (const pid of permissionIds) {
        ins.run(roleId, pid);
      }
    }
  })();

  logAudit({
    actor: req.user,
    action: 'ROLE_PERMISSIONS_UPDATED',
    targetType: 'role',
    targetId: roleId,
    targetLabel: name,
    details: { permissionCount: permissionIds?.length },
    req,
  });

  return sendSuccess(res, { id: roleId, name, description }, `Role "${name}" updated.`);
});

/**
 * DELETE /api/super-admin/roles/:id
 */
router.delete('/roles/:id', (req, res) => {
  const roleId = Number(req.params.id);
  const db = getDb();
  const role = db.prepare('SELECT * FROM roles WHERE id = ?').get(roleId);
  if (!role) return sendError(res, 'Role not found.', 404);
  if (role.is_system) return sendError(res, 'System roles cannot be deleted.', 400);

  db.prepare('DELETE FROM roles WHERE id = ?').run(roleId);

  logAudit({
    actor: req.user,
    action: 'ROLE_DELETED',
    targetType: 'role',
    targetId: roleId,
    targetLabel: role.name,
    req,
  });

  return sendSuccess(res, { id: roleId }, `Role "${role.name}" deleted.`);
});

/**
 * POST /api/super-admin/users/:id/roles
 * Assign a role to a user with optional expiration date.
 */
router.post('/users/:id/roles', (req, res) => {
  const userId = Number(req.params.id);
  const roleId = Number(req.body?.roleId);
  const expiresAt = req.body?.expiresAt ? String(req.body.expiresAt).trim() : null;

  if (!roleId) return sendError(res, 'roleId is required.', 400);
  const db = getDb();
  const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(userId);
  const role = db.prepare('SELECT id, name, slug FROM roles WHERE id = ?').get(roleId);
  if (!user || !role) return sendError(res, 'User or role not found.', 404);

  db.prepare(
    `INSERT INTO user_roles (user_id, role_id, assigned_by, expires_at, is_active)
     VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(user_id, role_id) DO UPDATE SET
       assigned_by = excluded.assigned_by,
       expires_at = excluded.expires_at,
       is_active = 1`
  ).run(userId, roleId, req.user.id, expiresAt);

  logAudit({
    actor: req.user,
    action: 'USER_ROLE_ASSIGNED',
    targetType: 'user',
    targetId: userId,
    targetLabel: user.email,
    details: { roleId, roleName: role.name, expiresAt },
    req,
  });

  return sendSuccess(res, { userId, roleId, expiresAt }, `Assigned "${role.name}" to ${user.name}.`);
});

/**
 * DELETE /api/super-admin/users/:id/roles/:roleId
 */
router.delete('/users/:id/roles/:roleId', (req, res) => {
  const userId = Number(req.params.id);
  const roleId = Number(req.params.roleId);
  const db = getDb();
  const user = db.prepare('SELECT id, email FROM users WHERE id = ?').get(userId);
  const role = db.prepare('SELECT id, name FROM roles WHERE id = ?').get(roleId);
  if (!user || !role) return sendError(res, 'User or role not found.', 404);

  db.prepare('DELETE FROM user_roles WHERE user_id = ? AND role_id = ?').run(userId, roleId);

  logAudit({
    actor: req.user,
    action: 'USER_ROLE_REVOKED',
    targetType: 'user',
    targetId: userId,
    targetLabel: user.email,
    details: { roleId, roleName: role.name },
    req,
  });

  return sendSuccess(res, { userId, roleId }, `Revoked "${role.name}" from user.`);
});

/**
 * GET /api/super-admin/temporary-permissions
 */
router.get('/temporary-permissions', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT tp.*, u.name AS user_name, u.email AS user_email, u.role AS user_role,
              p.key AS permission_key, p.module, p.action,
              g.name AS granted_by_name
       FROM temporary_permissions tp
       JOIN users u ON u.id = tp.user_id
       JOIN permissions p ON p.id = tp.permission_id
       LEFT JOIN users g ON g.id = tp.granted_by
       ORDER BY tp.created_at DESC`
    )
    .all();
  return sendSuccess(res, rows);
});

/**
 * POST /api/super-admin/temporary-permissions
 */
router.post('/temporary-permissions', (req, res) => {
  const b = req.body || {};
  const userId = Number(b.userId);
  const permissionId = Number(b.permissionId);
  const expiresAt = String(b.expiresAt || '').trim();
  const reason = cleanText(b.reason, 300) || 'Temporary elevated access';

  if (!userId || !permissionId || !expiresAt) {
    return sendError(res, 'userId, permissionId, and expiresAt are required.', 400);
  }

  const db = getDb();
  const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(userId);
  const perm = db.prepare('SELECT id, key FROM permissions WHERE id = ?').get(permissionId);
  if (!user || !perm) return sendError(res, 'User or permission not found.', 404);

  const r = db
    .prepare(
      `INSERT INTO temporary_permissions (user_id, permission_id, granted_by, reason, expires_at, is_revoked)
       VALUES (?, ?, ?, ?, ?, 0)`
    )
    .run(userId, permissionId, req.user.id, reason, expiresAt);

  logAudit({
    actor: req.user,
    action: 'TEMP_PERMISSION_GRANTED',
    targetType: 'user',
    targetId: userId,
    targetLabel: user.email,
    details: { permissionKey: perm.key, expiresAt, reason },
    req,
  });

  return sendSuccess(res, { id: r.lastInsertRowid }, `Granted temporary permission "${perm.key}" to ${user.name}.`, 201);
});

/**
 * DELETE /api/super-admin/temporary-permissions/:id
 */
router.delete('/temporary-permissions/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const tp = db.prepare('SELECT * FROM temporary_permissions WHERE id = ?').get(id);
  if (!tp) return sendError(res, 'Temporary permission record not found.', 404);

  db.prepare('UPDATE temporary_permissions SET is_revoked = 1 WHERE id = ?').run(id);

  logAudit({
    actor: req.user,
    action: 'TEMP_PERMISSION_REVOKED',
    targetType: 'temporary_permission',
    targetId: id,
    details: { userId: tp.user_id, permissionId: tp.permission_id },
    req,
  });

  return sendSuccess(res, { id }, 'Temporary permission revoked.');
});

/**
 * GET /api/super-admin/audit-logs
 */
router.get('/audit-logs', (req, res) => {
  const db = getDb();
  const { search, actorRole, action, limit = 100 } = req.query;
  let query = 'SELECT * FROM audit_logs WHERE 1=1';
  const params = [];

  if (actorRole && actorRole !== 'All') {
    query += ' AND actor_role = ?';
    params.push(actorRole);
  }
  if (action && action !== 'All') {
    query += ' AND action LIKE ?';
    params.push(`%${action}%`);
  }
  if (search) {
    query += ' AND (LOWER(actor_email) LIKE ? OR LOWER(action) LIKE ? OR LOWER(target_label) LIKE ?)';
    const like = `%${String(search).toLowerCase()}%`;
    params.push(like, like, like);
  }
  query += ' ORDER BY id DESC LIMIT ?';
  params.push(Math.min(500, Number(limit) || 100));

  const logs = db
    .prepare(query)
    .all(...params)
    .map((r) => ({ ...r, details: parseJsonSafe(r.details_json, {}) }));
  return sendSuccess(res, logs);
});

/**
 * GET /api/super-admin/config & PUT /api/super-admin/config
 */
router.get('/config', (_req, res) => {
  const db = getDb();
  const row = db.prepare("SELECT value_json, updated_at FROM platform_settings WHERE key = 'platform_config'").get();
  return sendSuccess(res, {
    ...parseJsonSafe(row?.value_json, {}),
    updatedAt: row?.updated_at || null,
  });
});

router.put('/config', (req, res) => {
  const b = req.body || {};
  const db = getDb();
  const existingRow = db.prepare("SELECT value_json FROM platform_settings WHERE key = 'platform_config'").get();
  const current = parseJsonSafe(existingRow?.value_json, {});

  const nextConfig = {
    platformName: cleanText(b.platformName, 120) || current.platformName || 'ITP — Integrated Training Platform',
    shortName: cleanText(b.shortName, 20) || current.shortName || 'ITP',
    institution: cleanText(b.institution, 120) || current.institution || 'Integrated Training Platform',
    allowSelfRegistration: b.allowSelfRegistration !== undefined ? Boolean(b.allowSelfRegistration) : current.allowSelfRegistration !== false,
    sessionTimeoutMinutes: Number(b.sessionTimeoutMinutes) || current.sessionTimeoutMinutes || 1440,
  };

  db.prepare(
    `INSERT INTO platform_settings (key, value_json, updated_by, updated_at)
     VALUES ('platform_config', ?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_by = excluded.updated_by, updated_at = datetime('now')`
  ).run(JSON.stringify(nextConfig), req.user.id);

  logAudit({
    actor: req.user,
    action: 'PLATFORM_CONFIG_UPDATED',
    targetType: 'platform_settings',
    targetId: 'platform_config',
    details: nextConfig,
    req,
  });

  return sendSuccess(res, nextConfig, 'Platform configuration updated.');
});

export default router;
