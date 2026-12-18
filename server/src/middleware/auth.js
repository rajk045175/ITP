import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { sendError } from '../utils/response.js';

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
 * Verifies Bearer JWT token and loads active user record onto req.user.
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
                register_number, department, batch, is_active
         FROM users WHERE id = ?`
      )
      .get(decoded.sub);

    if (!user || !user.is_active) {
      return sendError(res, 'Account not found or deactivated.', 401);
    }

    req.user = user;
    next();
  } catch {
    return sendError(res, 'Invalid or expired session token. Please sign in again.', 401);
  }
}

/**
 * Enforces role-based access control on protected endpoints.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
        403
      );
    }
    next();
  };
}
