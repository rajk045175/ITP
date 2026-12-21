import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess } from '../utils/response.js';
import { getEffectiveFeaturesForUser } from '../services/rbacService.js';

const router = express.Router();

/**
 * GET /api/features/effective
 * Returns effective module availability and maintenance mode status for the current user.
 */
router.get('/effective', authenticate, (req, res) => {
  const data = getEffectiveFeaturesForUser(req.user.role, req.user.academic_year);
  return sendSuccess(res, data);
});

export default router;
