import express from 'express';
import { getDb } from '../db/database.js';
import { authenticate, requireRole, requireFeature } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { cleanText, parseJsonSafe } from '../utils/sanitize.js';
import { createNotification } from '../services/notificationService.js';

const router = express.Router();
router.use(authenticate, requireFeature('assessments'));

const LEVEL_TO_SCORE = {
  Beginner: 45,
  Intermediate: 68,
  Advanced: 84,
  Expert: 95,
};

function normalizeSkillKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#]/g, '');
}

function skillsMatch(studentSkillName, reqSkillName) {
  const a = normalizeSkillKey(studentSkillName);
  const b = normalizeSkillKey(reqSkillName);
  if (!a || !b) return false;
  if (a === b) return true;

  // Handle common explicit aliases deterministically (no fake guesses)
  const aliases = [
    ['reactjs', 'react'],
    ['nodejs', 'node'],
    ['gitgithub', 'git'],
    ['dsa', 'datastructures'],
    ['pandasnumpy', 'pandas'],
    ['pandasnumpy', 'numpy'],
    ['djangofastapi', 'django'],
    ['djangofastapi', 'fastapi'],
    ['websecurityowasp', 'owasp'],
    ['cicdpipelines', 'cicd'],
    ['unittestingjunit', 'junit'],
    ['deeplearningnlp', 'nlp'],
  ];
  for (const [x, y] of aliases) {
    if ((a === x && b === y) || (a === y && b === x)) return true;
  }
  return a.includes(b) || b.includes(a);
}

function getRolesWithRequirements(db, includeInactive = false) {
  const roles = db
    .prepare(
      `SELECT * FROM job_roles ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY title ASC`
    )
    .all();

  const reqStmt = db.prepare(
    'SELECT * FROM job_requirements WHERE job_role_id = ? ORDER BY importance ASC, weight DESC, skill_name ASC'
  );
  return roles.map((r) => ({
    ...r,
    requirements: reqStmt.all(r.id),
  }));
}

/**
 * GET /api/skill-gap/roles
 */
router.get('/roles', authenticate, (req, res) => {
  const db = getDb();
  const includeInactive = req.user.role === 'admin' && req.query.all === 'true';
  return sendSuccess(res, getRolesWithRequirements(db, includeInactive));
});

/**
 * POST /api/skill-gap/roles (Admin creates a job role and its requirements)
 */
router.post('/roles', authenticate, requireRole('admin'), (req, res) => {
  const b = req.body || {};
  const title = cleanText(b.title, 120);
  const category = cleanText(b.category, 80) || 'Software Engineering';
  const description = cleanText(b.description, 800);
  const requirements = Array.isArray(b.requirements) ? b.requirements : [];

  if (!title || requirements.length === 0) {
    return sendError(res, 'Role title and at least one skill requirement are required.', 400);
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const db = getDb();
  const exists = db
    .prepare('SELECT id FROM job_roles WHERE LOWER(title) = LOWER(?) OR slug = ?')
    .get(title, slug);
  if (exists) return sendError(res, 'A job role with this title already exists.', 409);

  const tx = db.transaction(() => {
    const r = db
      .prepare(
        `INSERT INTO job_roles (slug, title, category, description, avg_ctc, demand_level, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        category,
        description,
        cleanText(b.avgCtc, 40) || '7.0 - 12 LPA',
        cleanText(b.demandLevel, 30) || 'High',
        req.user.id
      );

    const roleId = r.lastInsertRowid;
    const insReq = db.prepare(
      `INSERT INTO job_requirements (
        job_role_id, skill_name, required_level, required_score, importance, weight,
        recommended_activity, recommended_project
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const item of requirements) {
      const sk = cleanText(item.skillName || item.skill_name, 80);
      if (!sk) continue;
      const lvl = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(
        item.requiredLevel || item.required_level
      )
        ? item.requiredLevel || item.required_level
        : 'Intermediate';
      const reqScore = Math.min(
        100,
        Math.max(10, Number(item.requiredScore || item.required_score) || LEVEL_TO_SCORE[lvl])
      );
      const imp = item.importance === 'preferred' ? 'preferred' : 'core';
      const wt = Math.max(0.5, Number(item.weight) || (imp === 'core' ? 1.3 : 0.9));
      insReq.run(
        roleId,
        sk,
        lvl,
        reqScore,
        imp,
        wt,
        cleanText(item.recommendedActivity || item.recommended_activity, 250) ||
          `Practice ${sk} modules and labs in NeoPAT Courses`,
        cleanText(item.recommendedProject || item.recommended_project, 250) ||
          `Build a hands-on ${sk} portfolio project`
      );
    }

    return roleId;
  });

  const roleId = tx();
  const created = getRolesWithRequirements(db, true).find((r) => r.id === roleId);
  return sendSuccess(res, created, `Job role "${title}" created.`, 201);
});

/**
 * PUT /api/skill-gap/roles/:id (Admin updates role & requirements)
 */
router.put('/roles/:id', authenticate, requireRole('admin'), (req, res) => {
  const roleId = Number(req.params.id);
  const b = req.body || {};
  const title = cleanText(b.title, 120);
  const requirements = Array.isArray(b.requirements) ? b.requirements : [];

  const db = getDb();
  const curr = db.prepare('SELECT * FROM job_roles WHERE id = ?').get(roleId);
  if (!curr) return sendError(res, 'Job role not found.', 404);

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE job_roles
       SET title = ?, category = ?, description = ?, avg_ctc = ?, demand_level = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      title || curr.title,
      cleanText(b.category, 80) || curr.category,
      b.description !== undefined ? cleanText(b.description, 800) : curr.description,
      b.avgCtc !== undefined ? cleanText(b.avgCtc, 40) : curr.avg_ctc,
      b.demandLevel !== undefined ? cleanText(b.demandLevel, 30) : curr.demand_level,
      roleId
    );

    if (requirements.length > 0) {
      db.prepare('DELETE FROM job_requirements WHERE job_role_id = ?').run(roleId);
      const insReq = db.prepare(
        `INSERT INTO job_requirements (
          job_role_id, skill_name, required_level, required_score, importance, weight,
          recommended_activity, recommended_project
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const item of requirements) {
        const sk = cleanText(item.skillName || item.skill_name, 80);
        if (!sk) continue;
        const lvl = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(
          item.requiredLevel || item.required_level
        )
          ? item.requiredLevel || item.required_level
          : 'Intermediate';
        const reqScore = Math.min(
          100,
          Math.max(10, Number(item.requiredScore || item.required_score) || LEVEL_TO_SCORE[lvl])
        );
        const imp = item.importance === 'preferred' ? 'preferred' : 'core';
        const wt = Math.max(0.5, Number(item.weight) || (imp === 'core' ? 1.3 : 0.9));
        insReq.run(
          roleId,
          sk,
          lvl,
          reqScore,
          imp,
          wt,
          cleanText(item.recommendedActivity || item.recommended_activity, 250) ||
            `Practice ${sk} in NeoPAT Labs`,
          cleanText(item.recommendedProject || item.recommended_project, 250) ||
            `Build a ${sk} project`
        );
      }
    }
  });

  tx();
  const updated = getRolesWithRequirements(db, true).find((r) => r.id === roleId);
  return sendSuccess(res, updated, 'Job role requirements updated.');
});

/**
 * DELETE /api/skill-gap/roles/:id (Admin)
 */
router.delete('/roles/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const r = db.prepare('DELETE FROM job_roles WHERE id = ?').run(Number(req.params.id));
  if (r.changes === 0) return sendError(res, 'Job role not found.', 404);
  return sendSuccess(res, null, 'Job role deleted.');
});

/**
 * POST /api/skill-gap/analyze
 * Evaluates the student's actual stored skills (+ optional inline skill proficiency updates)
 * against the selected job role's requirements deterministically.
 */
router.post('/analyze', authenticate, (req, res) => {
  const jobRoleId = Number(req.body?.jobRoleId);
  const submittedSkills = Array.isArray(req.body?.skills) ? req.body.skills : null;
  const persistSubmitted = Boolean(req.body?.saveSkillsToProfile);

  if (!jobRoleId) return sendError(res, 'Please select a target job role.', 400);

  const db = getDb();
  const role = db.prepare('SELECT * FROM job_roles WHERE id = ? AND is_active = 1').get(jobRoleId);
  if (!role) return sendError(res, 'Selected job role was not found.', 404);

  const requirements = db
    .prepare('SELECT * FROM job_requirements WHERE job_role_id = ? ORDER BY importance ASC, weight DESC')
    .all(jobRoleId);

  if (requirements.length === 0) {
    return sendError(res, 'This job role has no skill requirements configured yet.', 400);
  }

  // Optionally persist user's newly entered/evaluated skills directly to student_skills
  if (submittedSkills && persistSubmitted) {
    const txSave = db.transaction(() => {
      for (const item of submittedSkills) {
        const sName = cleanText(item.name || item.skillName, 80);
        if (!sName) continue;
        const level = ['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(
          item.proficiencyLevel
        )
          ? item.proficiencyLevel
          : 'Intermediate';
        const score =
          item.proficiencyScore !== undefined && !Number.isNaN(Number(item.proficiencyScore))
            ? Math.min(100, Math.max(0, Number(item.proficiencyScore)))
            : LEVEL_TO_SCORE[level];
        const existing = db
          .prepare('SELECT id FROM student_skills WHERE user_id = ? AND LOWER(skill_name) = LOWER(?)')
          .get(req.user.id, sName);
        if (existing) {
          db.prepare(
            "UPDATE student_skills SET proficiency_level = ?, proficiency_score = ?, updated_at = datetime('now') WHERE id = ?"
          ).run(level, score, existing.id);
        } else {
          db.prepare(
            `INSERT INTO student_skills (user_id, skill_name, category, proficiency_level, proficiency_score, source)
             VALUES (?, ?, 'technical', ?, ?, 'skill-analyzer')`
          ).run(req.user.id, sName, level, score);
        }
      }
    });
    txSave();
  }

  // Load actual skills from DB (or merge with evaluated preview list if not persisted)
  const dbSkills = db.prepare('SELECT * FROM student_skills WHERE user_id = ?').all(req.user.id);
  const evaluationSkills = [...dbSkills];
  if (submittedSkills && !persistSubmitted) {
    for (const s of submittedSkills) {
      const sName = cleanText(s.name || s.skillName, 80);
      if (!sName) continue;
      const lvl = s.proficiencyLevel || 'Intermediate';
      const score = Number(s.proficiencyScore) || LEVEL_TO_SCORE[lvl] || 65;
      const idx = evaluationSkills.findIndex((d) => d.skill_name.toLowerCase() === sName.toLowerCase());
      if (idx >= 0) {
        evaluationSkills[idx] = { ...evaluationSkills[idx], proficiency_level: lvl, proficiency_score: score };
      } else {
        evaluationSkills.push({ skill_name: sName, proficiency_level: lvl, proficiency_score: score });
      }
    }
  }

  const matchedSkills = [];
  const weakSkills = [];
  const missingSkills = [];
  let totalWeight = 0;
  let earnedWeight = 0;

  for (const reqItem of requirements) {
    const weight = Number(reqItem.weight) || 1;
    totalWeight += weight;

    const match = evaluationSkills.find((s) => skillsMatch(s.skill_name, reqItem.skill_name));
    const studentScore = match ? Number(match.proficiency_score) || 0 : 0;
    const ratio = Math.min(1, studentScore / Math.max(1, reqItem.required_score));
    earnedWeight += ratio * weight;

    const detail = {
      skillName: reqItem.skill_name,
      importance: reqItem.importance,
      requiredLevel: reqItem.required_level,
      requiredScore: reqItem.required_score,
      studentSkillMatched: match ? match.skill_name : null,
      studentLevel: match ? match.proficiency_level : 'None',
      studentScore,
      gap: Math.max(0, reqItem.required_score - studentScore),
      recommendedActivity: reqItem.recommended_activity,
      recommendedProject: reqItem.recommended_project,
    };

    if (!match || studentScore === 0) {
      missingSkills.push(detail);
    } else if (studentScore < reqItem.required_score) {
      weakSkills.push(detail);
    } else {
      matchedSkills.push(detail);
    }
  }

  const matchPercentage = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  // Build deterministic roadmap ordered by Priority: Core Missing -> Core Weak -> Preferred Missing/Weak
  const priorityQueue = [
    ...missingSkills.filter((s) => s.importance === 'core').map((s) => ({ ...s, gapType: 'missing', priority: 'High' })),
    ...weakSkills.filter((s) => s.importance === 'core').map((s) => ({ ...s, gapType: 'weak', priority: 'High' })),
    ...missingSkills.filter((s) => s.importance !== 'core').map((s) => ({ ...s, gapType: 'missing', priority: 'Medium' })),
    ...weakSkills.filter((s) => s.importance !== 'core').map((s) => ({ ...s, gapType: 'weak', priority: 'Low' })),
  ];

  const roadmapSteps = priorityQueue.map((item, idx) => ({
    id: `step-${idx + 1}`,
    order: idx + 1,
    skillName: item.skillName,
    priority: item.priority,
    gapType: item.gapType,
    targetLevel: item.requiredLevel,
    currentScore: item.studentScore,
    targetScore: item.requiredScore,
    activity: item.recommendedActivity || `Complete ${item.skillName} labs in NeoPAT`,
    project: item.recommendedProject || `Build a ${item.skillName} mini-project`,
    completed: false,
  }));

  const recommendedProjects = priorityQueue
    .map((item) => ({
      skillName: item.skillName,
      title: item.recommendedProject,
      priority: item.priority,
    }))
    .filter((p) => Boolean(p.title));

  const recommendations = priorityQueue.map((item) => ({
    skillName: item.skillName,
    priority: item.priority,
    type: item.gapType,
    action: item.recommendedActivity,
    project: item.recommendedProject,
  }));

  let assessmentRow;
  let roadmapRow;

  const tx = db.transaction(() => {
    const aRes = db
      .prepare(
        `INSERT INTO skill_assessments (
          user_id, job_role_id, match_percentage, matched_skills_json,
          weak_skills_json, missing_skills_json, recommendations_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        jobRoleId,
        matchPercentage,
        JSON.stringify(matchedSkills),
        JSON.stringify(weakSkills),
        JSON.stringify(missingSkills),
        JSON.stringify(recommendations)
      );

    assessmentRow = db.prepare('SELECT * FROM skill_assessments WHERE id = ?').get(aRes.lastInsertRowid);

    const existingRoadmap = db
      .prepare('SELECT * FROM learning_roadmaps WHERE user_id = ? AND job_role_id = ?')
      .get(req.user.id, jobRoleId);

    const prevSteps = existingRoadmap ? parseJsonSafe(existingRoadmap.steps_json, []) : [];
    const mergedSteps = roadmapSteps.map((st) => {
      const old = prevSteps.find((p) => p.skillName === st.skillName);
      return old ? { ...st, completed: Boolean(old.completed) } : st;
    });
    const progressPct =
      mergedSteps.length > 0
        ? Math.round((mergedSteps.filter((s) => s.completed).length / mergedSteps.length) * 100)
        : 100;

    if (existingRoadmap) {
      db.prepare(
        `UPDATE learning_roadmaps
         SET assessment_id = ?, title = ?, steps_json = ?, recommended_projects_json = ?,
             progress_percentage = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        assessmentRow.id,
        `${role.title} Personalised Roadmap`,
        JSON.stringify(mergedSteps),
        JSON.stringify(recommendedProjects),
        progressPct,
        existingRoadmap.id
      );
      roadmapRow = db.prepare('SELECT * FROM learning_roadmaps WHERE id = ?').get(existingRoadmap.id);
    } else {
      const rmRes = db
        .prepare(
          `INSERT INTO learning_roadmaps (
            user_id, job_role_id, assessment_id, title, steps_json, recommended_projects_json, progress_percentage
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          req.user.id,
          jobRoleId,
          assessmentRow.id,
          `${role.title} Personalised Roadmap`,
          JSON.stringify(mergedSteps),
          JSON.stringify(recommendedProjects),
          progressPct
        );
      roadmapRow = db.prepare('SELECT * FROM learning_roadmaps WHERE id = ?').get(rmRes.lastInsertRowid);
    }
  });
  tx();

  if (missingSkills.length > 0 || weakSkills.length > 0) {
    createNotification(req.user.id, {
      type: 'skill_reminder',
      title: `Skill Gap Analysis: ${role.title} (${matchPercentage}% Match)`,
      message: `${missingSkills.length} missing and ${weakSkills.length} weak skill(s) identified. Your roadmap is ready.`,
      linkRoute: '/skill-gap',
      metadata: { jobRoleId, matchPercentage },
    });
  }

  return sendSuccess(
    res,
    {
      assessment: {
        id: assessmentRow.id,
        jobRoleId,
        roleTitle: role.title,
        roleCategory: role.category,
        matchPercentage,
        matchedSkills,
        weakSkills,
        missingSkills,
        recommendations,
        evaluatedAt: assessmentRow.evaluated_at,
      },
      roadmap: {
        id: roadmapRow.id,
        title: roadmapRow.title,
        progressPercentage: roadmapRow.progress_percentage,
        steps: parseJsonSafe(roadmapRow.steps_json, []),
        recommendedProjects: parseJsonSafe(roadmapRow.recommended_projects_json, []),
      },
    },
    `Skill gap evaluated for ${role.title}: ${matchPercentage}% match.`
  );
});

/**
 * GET /api/skill-gap/history
 */
router.get('/history', authenticate, (req, res) => {
  const db = getDb();
  const assessments = db
    .prepare(
      `SELECT sa.*, jr.title AS role_title, jr.category AS role_category
       FROM skill_assessments sa
       JOIN job_roles jr ON jr.id = sa.job_role_id
       WHERE sa.user_id = ?
       ORDER BY sa.evaluated_at DESC, sa.id DESC
       LIMIT 20`
    )
    .all(req.user.id)
    .map((a) => ({
      id: a.id,
      jobRoleId: a.job_role_id,
      roleTitle: a.role_title,
      roleCategory: a.role_category,
      matchPercentage: a.match_percentage,
      matchedSkills: parseJsonSafe(a.matched_skills_json, []),
      weakSkills: parseJsonSafe(a.weak_skills_json, []),
      missingSkills: parseJsonSafe(a.missing_skills_json, []),
      recommendations: parseJsonSafe(a.recommendations_json, []),
      evaluatedAt: a.evaluated_at,
    }));

  const roadmaps = db
    .prepare(
      `SELECT lr.*, jr.title AS role_title
       FROM learning_roadmaps lr
       JOIN job_roles jr ON jr.id = lr.job_role_id
       WHERE lr.user_id = ?
       ORDER BY lr.updated_at DESC`
    )
    .all(req.user.id)
    .map((r) => ({
      id: r.id,
      jobRoleId: r.job_role_id,
      roleTitle: r.role_title,
      title: r.title,
      progressPercentage: r.progress_percentage,
      steps: parseJsonSafe(r.steps_json, []),
      recommendedProjects: parseJsonSafe(r.recommended_projects_json, []),
      updatedAt: r.updated_at,
    }));

  return sendSuccess(res, { assessments, roadmaps });
});

/**
 * PATCH /api/skill-gap/roadmaps/:id/step
 * Toggles a roadmap step and updates progress percentage.
 */
router.patch('/roadmaps/:id/step', authenticate, (req, res) => {
  const roadmapId = Number(req.params.id);
  const stepId = String(req.body?.stepId || '');
  const db = getDb();

  const rm = db
    .prepare('SELECT * FROM learning_roadmaps WHERE id = ? AND user_id = ?')
    .get(roadmapId, req.user.id);
  if (!rm) return sendError(res, 'Learning roadmap not found.', 404);

  const steps = parseJsonSafe(rm.steps_json, []);
  const updatedSteps = steps.map((s) =>
    s.id === stepId ? { ...s, completed: !s.completed } : s
  );
  const progress =
    updatedSteps.length > 0
      ? Math.round((updatedSteps.filter((s) => s.completed).length / updatedSteps.length) * 100)
      : 100;

  db.prepare(
    `UPDATE learning_roadmaps
     SET steps_json = ?, progress_percentage = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(JSON.stringify(updatedSteps), progress, roadmapId);

  return sendSuccess(
    res,
    {
      id: rm.id,
      progressPercentage: progress,
      steps: updatedSteps,
    },
    'Roadmap progress updated.'
  );
});

export default router;
