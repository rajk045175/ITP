import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { sendError } from '../utils/response.js';
import { getUserAccessContext, isFeatureEnabledForUser, userHasPermission } from '../services/rbacService.js';
import { parseJsonSafe } from '../utils/sanitize.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      academicYear: user.academic_year,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Verifies Bearer JWT token, loads active user record + RBAC permissions onto req.user.
 */
export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return sendError(res, 'Authentication required. Please sign in.', 401);
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, name, short_name, email, role, academic_year, year_label,
                year_confirmed, register_number, department, batch, is_active
         FROM users WHERE id = ?`
      )
      .get(decoded.sub);

    if (!user || !user.is_active) {
      return sendError(res, 'Account not found or deactivated.', 401);
    }

    const accessCtx = getUserAccessContext(user.id, user.role);
    req.user = {
      ...user,
      permissions: accessCtx.permissions,
      permissionSet: accessCtx.permissionSet,
      assignedRoles: accessCtx.assignedRoles,
      temporaryPermissions: accessCtx.temporaryPermissions,
    };
    next();
  } catch {
    return sendError(res, 'Invalid or expired session token. Please sign in again.', 401);
  }
}

/**
 * Enforces role-based access control on protected endpoints.
 * Super Admin automatically satisfies 'admin' checks unless strictly excluded.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401);
    }
    const effectiveMatch =
      allowedRoles.includes(req.user.role) ||
      (req.user.role === 'super_admin' && allowedRoles.includes('admin'));

    if (!effectiveMatch) {
      return sendError(
        res,
        `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
        403
      );
    }
    next();
  };
}

/**
 * Enforces dynamic permission checks (user must hold at least one of the specified permissions).
 */
export function requirePermission(...permissionKeys) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401);
    }
    if (userHasPermission(req.user, ...permissionKeys)) {
      return next();
    }
    return sendError(
      res,
      `Permission denied. Missing required permission: ${permissionKeys.join(' or ')}.`,
      403
    );
  };
}

/**
 * Enforces Console Manager feature availability at the backend API level.
 * Disabling a feature immediately returns 403 for non-privileged users without deleting data.
 */
export function requireFeature(moduleKey) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401);
    }
    const db = getDb();
    const maint = db.prepare("SELECT value_json FROM platform_settings WHERE key = 'maintenance_mode'").get();
    const maintData = parseJsonSafe(maint?.value_json, { enabled: false, message: '' });
    if (
      maintData.enabled &&
      req.user.role !== 'super_admin' &&
      req.user.role !== 'console_manager'
    ) {
      return sendError(
        res,
        maintData.message || 'ITP is currently in maintenance mode.',
        503
      );
    }

    const status = isFeatureEnabledForUser(moduleKey, req.user);
    if (!status.enabled) {
      return sendError(res, status.reason || `Module "${moduleKey}" is currently disabled.`, 403);
    }
    next();
  };
}
