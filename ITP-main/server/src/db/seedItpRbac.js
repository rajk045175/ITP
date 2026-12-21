import bcrypt from 'bcryptjs';

export const SYSTEM_ROLES = [
  { slug: 'super_admin', name: 'Super Admin', description: 'Master authority over all ITP users, roles, permissions, security, and platform configuration.', hierarchy_level: 1, is_system: 1 },
  { slug: 'console_manager', name: 'Console Manager', description: 'Global feature controller managing module availability, role/year visibility, and maintenance mode.', hierarchy_level: 2, is_system: 1 },
  { slug: 'admin', name: 'Admin', description: 'Operational administrator with dynamically assigned module permissions.', hierarchy_level: 3, is_system: 1 },
  { slug: 'faculty', name: 'Faculty / Staff', description: 'Academic mentor and placement coordinator.', hierarchy_level: 4, is_system: 1 },
  { slug: 'student', name: 'Student', description: 'Enrolled learner accessing permitted training and placement modules.', hierarchy_level: 5, is_system: 1 },
  { slug: 'alumni', name: 'Alumni', description: 'Graduated mentor supporting mock interviews, referrals, and mentorship.', hierarchy_level: 6, is_system: 1 },
];

export const PERMISSION_DEFINITIONS = [
  // Users & Accounts
  { key: 'users.view', module: 'users', action: 'View', description: 'View user directory and profiles' },
  { key: 'users.create', module: 'users', action: 'Create', description: 'Create new user accounts' },
  { key: 'users.edit', module: 'users', action: 'Edit', description: 'Edit user details and academic metadata' },
  { key: 'users.delete', module: 'users', action: 'Delete', description: 'Permanently delete user accounts' },
  { key: 'users.manage', module: 'users', action: 'Manage', description: 'Activate, deactivate, or reset user accounts' },

  // Students
  { key: 'students.view', module: 'students', action: 'View', description: 'View student profiles and performance' },
  { key: 'students.manage', module: 'students', action: 'Manage', description: 'Manage student cohorts and readiness' },
  { key: 'students.export', module: 'students', action: 'Export', description: 'Export student reports and placement data' },

  // Faculty
  { key: 'faculty.view', module: 'faculty', action: 'View', description: 'View faculty directory' },
  { key: 'faculty.manage', module: 'faculty', action: 'Manage', description: 'Manage faculty assignments and mentors' },

  // Admins & Console Managers (Super Admin only by default)
  { key: 'admins.manage', module: 'admins', action: 'Manage', description: 'Create, edit, and delete Admin accounts' },
  { key: 'console_managers.manage', module: 'console_managers', action: 'Manage', description: 'Create, edit, and manage Console Manager accounts' },

  // Roles & Permissions (Super Admin only by default)
  { key: 'roles.view', module: 'roles', action: 'View', description: 'View roles and permission matrices' },
  { key: 'roles.create', module: 'roles', action: 'Create', description: 'Create custom roles' },
  { key: 'roles.edit', module: 'roles', action: 'Edit', description: 'Modify role metadata and permissions' },
  { key: 'roles.delete', module: 'roles', action: 'Delete', description: 'Delete custom roles' },
  { key: 'roles.manage', module: 'roles', action: 'Manage', description: 'Full RBAC role & temporary permission management' },
  { key: 'permissions.configure', module: 'permissions', action: 'Configure', description: 'Assign and revoke dynamic permissions' },

  // Assessments
  { key: 'assessments.view', module: 'assessments', action: 'View', description: 'View assessments and skill gap evaluations' },
  { key: 'assessments.create', module: 'assessments', action: 'Create', description: 'Create new assessments and tests' },
  { key: 'assessments.edit', module: 'assessments', action: 'Edit', description: 'Edit existing assessments' },
  { key: 'assessments.delete', module: 'assessments', action: 'Delete', description: 'Delete assessments' },
  { key: 'assessments.manage', module: 'assessments', action: 'Manage', description: 'Manage assessment schedules and grading' },
  { key: 'assessments.approve', module: 'assessments', action: 'Approve', description: 'Approve assessment results and certifications' },

  // Learning Resources
  { key: 'learning_resources.view', module: 'learning_resources', action: 'View', description: 'View courses, labs, and learning resources' },
  { key: 'learning_resources.create', module: 'learning_resources', action: 'Create', description: 'Create learning resources and courses' },
  { key: 'learning_resources.edit', module: 'learning_resources', action: 'Edit', description: 'Edit learning resources' },
  { key: 'learning_resources.manage', module: 'learning_resources', action: 'Manage', description: 'Manage curriculum and roadmaps' },

  // Placement
  { key: 'placement.view', module: 'placement', action: 'View', description: 'View placement drives and applications' },
  { key: 'placement.create', module: 'placement', action: 'Create', description: 'Create new placement drives' },
  { key: 'placement.edit', module: 'placement', action: 'Edit', description: 'Edit placement drive details' },
  { key: 'placement.manage', module: 'placement', action: 'Manage', description: 'Manage placement activities and company CRM' },
  { key: 'placement.approve', module: 'placement', action: 'Approve', description: 'Approve student drive applications' },
  { key: 'placement.export', module: 'placement', action: 'Export', description: 'Export placement drive reports' },

  // Interviews
  { key: 'interviews.view', module: 'interviews', action: 'View', description: 'View interview schedules and bookings' },
  { key: 'interviews.create', module: 'interviews', action: 'Create', description: 'Create mock interview schedules' },
  { key: 'interviews.manage', module: 'interviews', action: 'Manage', description: 'Manage interview panels and feedback' },
  { key: 'interviews.approve', module: 'interviews', action: 'Approve', description: 'Approve interview evaluations' },

  // Alumni
  { key: 'alumni.view', module: 'alumni', action: 'View', description: 'View alumni mentor directory' },
  { key: 'alumni.manage', module: 'alumni', action: 'Manage', description: 'Manage alumni mentorships and referrals' },
  { key: 'alumni.approve', module: 'alumni', action: 'Approve', description: 'Approve alumni mentor profiles' },

  // Analytics
  { key: 'analytics.view', module: 'analytics', action: 'View', description: 'View platform and student analytics' },
  { key: 'analytics.export', module: 'analytics', action: 'Export', description: 'Export analytics reports' },

  // Feature Control Center (Console Manager & Super Admin)
  { key: 'features.view', module: 'features', action: 'View', description: 'View Feature Control Center and module status' },
  { key: 'features.enable', module: 'features', action: 'Enable', description: 'Enable or restore platform modules' },
  { key: 'features.disable', module: 'features', action: 'Disable', description: 'Disable or suspend platform modules' },
  { key: 'features.configure', module: 'features', action: 'Configure', description: 'Configure role-wise and year-wise feature access' },
  { key: 'features.manage', module: 'features', action: 'Manage', description: 'Full Feature Control Center management' },

  // Platform & Audit
  { key: 'platform.configure', module: 'platform', action: 'Configure', description: 'Configure platform-wide settings and maintenance' },
  { key: 'audit_logs.view', module: 'audit_logs', action: 'View', description: 'View security and administrative audit logs' },
  { key: 'audit_logs.export', module: 'audit_logs', action: 'Export', description: 'Export audit logs and security reports' },
];

export const DEFAULT_ROLE_PERMISSIONS = {
  super_admin: PERMISSION_DEFINITIONS.map((p) => p.key),
  console_manager: [
    'features.view',
    'features.enable',
    'features.disable',
    'features.configure',
    'features.manage',
    'platform.configure',
    'analytics.view',
    'students.view',
    'faculty.view',
    'assessments.view',
    'learning_resources.view',
    'placement.view',
    'interviews.view',
    'alumni.view',
  ],
  admin: [
    'users.view',
    'users.manage',
    'students.view',
    'students.manage',
    'students.export',
    'faculty.view',
    'assessments.view',
    'assessments.create',
    'assessments.edit',
    'assessments.manage',
    'learning_resources.view',
    'learning_resources.manage',
    'placement.view',
    'placement.create',
    'placement.edit',
    'placement.manage',
    'placement.approve',
    'placement.export',
    'interviews.view',
    'interviews.create',
    'interviews.manage',
    'alumni.view',
    'alumni.manage',
    'analytics.view',
    'analytics.export',
  ],
  faculty: [
    'users.view',
    'students.view',
    'assessments.view',
    'assessments.create',
    'learning_resources.view',
    'placement.view',
    'interviews.view',
    'interviews.create',
    'interviews.manage',
    'alumni.view',
    'analytics.view',
  ],
  student: [
    'assessments.view',
    'learning_resources.view',
    'placement.view',
    'interviews.view',
    'alumni.view',
  ],
  alumni: [
    'interviews.view',
    'alumni.view',
  ],
};

export const DEFAULT_FEATURE_MODULES = [
  {
    module_key: 'aptitude_prep',
    name: 'Aptitude Preparation',
    description: 'Quantitative, logical reasoning, and verbal aptitude drills and timed tests.',
    category: 'Training',
    route_keys: ['My Tests', 'Practice & Track'],
  },
  {
    module_key: 'coding_practice',
    name: 'Coding Practice',
    description: 'Interactive coding labs, Open IDE, CodeX Lab, Code Adventure, and debugging studios.',
    category: 'Training',
    route_keys: ['My Labs', 'Open IDE', 'CodeX Lab', 'Code Adventure', 'Predict Output', 'Interactive Coding Lab', 'Logic Debugging Lab', 'Digital Logic Lab'],
  },
  {
    module_key: 'technical_interview',
    name: 'Technical Interview',
    description: 'Company-specific technical interview prep, Tech Detective, and system design drills.',
    category: 'Interview',
    route_keys: ['Company Prep', 'Tech Detective'],
  },
  {
    module_key: 'mock_interviews',
    name: 'Mock Interviews',
    description: 'Slot-based mock interview scheduling with faculty and alumni panels.',
    category: 'Interview',
    route_keys: ['Interview Booking'],
  },
  {
    module_key: 'resume_builder',
    name: 'Resume Builder',
    description: 'ATS Resume Analyzer, Resume Builder, and Student Portfolio showcase.',
    category: 'Career',
    route_keys: ['Resume Builder', 'Resume ATS', 'My Portfolio'],
  },
  {
    module_key: 'placement_training',
    name: 'Placement Training',
    description: 'Placement drives, live drive tracker, eligibility matcher, readiness score, and internships.',
    category: 'Placement',
    route_keys: ['Placement Drives', 'Live Drive Tracker', 'Eligibility Matcher', 'Readiness Score', 'Internships', 'Internship Logbook', 'Company CRM'],
  },
  {
    module_key: 'learning_resources',
    name: 'Learning Resources',
    description: 'Courses, professional certifications, project studio, project showcase, and personalized roadmaps.',
    category: 'Learning',
    route_keys: ['Courses', 'My Courses', 'Professional Courses', 'Project Studio', 'Project Showcase', 'Certificate Vault', 'Certificates', 'Personalized Roadmap'],
  },
  {
    module_key: 'assessments',
    name: 'Assessments',
    description: 'Skill Gap Analyzer, leaderboard rankings, and gamification XP universe.',
    category: 'Assessment',
    route_keys: ['Skill Gap Analyzer', 'Leaderboard', 'Gamification'],
  },
  {
    module_key: 'analytics',
    name: 'Analytics',
    description: 'Placement Hub, cohort analytics, reports & exports, and governance dashboards.',
    category: 'Analytics',
    route_keys: ['Reports & Exports', 'Role Hub', 'Policy Governance'],
  },
  {
    module_key: 'alumni_mentorship',
    name: 'Alumni Connect & Referrals',
    description: '1:1 alumni mentorship requests, referrals, and doubt forum.',
    category: 'Community',
    route_keys: ['Alumni Connect', 'Alumni Referrals', 'Doubt Forum'],
  },
  {
    module_key: 'ai_assistant',
    name: 'AI Training Assistant',
    description: 'Interactive AI mentor for career, coding, and placement guidance.',
    category: 'AI',
    route_keys: ['AI Assistant'],
  },
];

export function ensureItpRbacAndFeaturesSeeded(db) {
  const tx = db.transaction(() => {
    // 1. Seed Super Admin & Console Manager accounts if missing
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (
        name, short_name, email, password_hash, role, academic_year, year_label,
        register_number, department, batch, is_active, year_confirmed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
    `);

    const superAdminExists = db.prepare("SELECT id FROM users WHERE email = 'superadmin@itp.edu'").get();
    if (!superAdminExists) {
      const hash = bcrypt.hashSync('SuperAdmin@123', 10);
      insertUser.run(
        'ITP Super Admin',
        'SUPERADMIN',
        'superadmin@itp.edu',
        hash,
        'super_admin',
        4,
        'Master Authority',
        'SUP1001',
        'ITP Central Governance',
        'HQ'
      );
    }

    const consoleMgrExists = db.prepare("SELECT id FROM users WHERE email = 'console@itp.edu'").get();
    if (!consoleMgrExists) {
      const hash = bcrypt.hashSync('Console@123', 10);
      insertUser.run(
        'ITP Console Manager',
        'CONSOLE',
        'console@itp.edu',
        hash,
        'console_manager',
        4,
        'Feature Controller',
        'CON1001',
        'ITP Platform Operations',
        'OPS'
      );
    }

    // Ensure notification preferences for new accounts
    const allUsers = db.prepare('SELECT id, role FROM users').all();
    const insertPref = db.prepare('INSERT OR IGNORE INTO notification_preferences (user_id) VALUES (?)');
    for (const u of allUsers) {
      insertPref.run(u.id);
    }

    // 2. Seed System Roles
    const insertRole = db.prepare(`
      INSERT OR IGNORE INTO roles (slug, name, description, hierarchy_level, is_system)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const r of SYSTEM_ROLES) {
      insertRole.run(r.slug, r.name, r.description, r.hierarchy_level, r.is_system);
    }

    // 3. Seed Permissions
    const insertPerm = db.prepare(`
      INSERT OR IGNORE INTO permissions (key, module, action, description)
      VALUES (?, ?, ?, ?)
    `);
    for (const p of PERMISSION_DEFINITIONS) {
      insertPerm.run(p.key, p.module, p.action, p.description);
    }

    // 4. Seed Role-Permission mappings (only for roles that have 0 permissions mapped yet)
    const insertRolePerm = db.prepare(`
      INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
      VALUES (?, ?)
    `);
    const permByKey = new Map(
      db.prepare('SELECT id, key FROM permissions').all().map((p) => [p.key, p.id])
    );
    const roleBySlug = new Map(
      db.prepare('SELECT id, slug FROM roles').all().map((r) => [r.slug, r.id])
    );

    for (const [roleSlug, permKeys] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
      const roleId = roleBySlug.get(roleSlug);
      if (!roleId) continue;
      const countRow = db.prepare('SELECT COUNT(*) AS c FROM role_permissions WHERE role_id = ?').get(roleId);
      if (countRow && countRow.c > 0) continue;
      for (const pk of permKeys) {
        const permId = permByKey.get(pk);
        if (permId) insertRolePerm.run(roleId, permId);
      }
    }

    // 5. Assign user_roles for existing users if they have none yet
    const insertUserRole = db.prepare(`
      INSERT OR IGNORE INTO user_roles (user_id, role_id, is_active)
      VALUES (?, ?, 1)
    `);
    for (const u of allUsers) {
      const roleId = roleBySlug.get(u.role);
      if (roleId) insertUserRole.run(u.id, roleId);
    }

    // 6. Seed Feature Modules
    const superAdminUser = db.prepare("SELECT id FROM users WHERE role = 'super_admin' LIMIT 1").get();
    const insertFeature = db.prepare(`
      INSERT OR IGNORE INTO feature_modules (
        module_key, name, description, category, is_enabled, maintenance_mode, route_keys_json, last_modified_by
      ) VALUES (?, ?, ?, ?, 1, 0, ?, ?)
    `);
    for (const fm of DEFAULT_FEATURE_MODULES) {
      insertFeature.run(
        fm.module_key,
        fm.name,
        fm.description,
        fm.category,
        JSON.stringify(fm.route_keys),
        superAdminUser?.id || null
      );
    }

    // 7. Seed default platform settings
    db.prepare(`
      INSERT OR IGNORE INTO platform_settings (key, value_json, updated_by)
      VALUES ('platform_config', ?, ?)
    `).run(
      JSON.stringify({
        platformName: 'ITP — Integrated Training Platform',
        shortName: 'ITP',
        institution: 'Integrated Training Platform',
        allowSelfRegistration: true,
        sessionTimeoutMinutes: 1440,
      }),
      superAdminUser?.id || null
    );

    db.prepare(`
      INSERT OR IGNORE INTO platform_settings (key, value_json, updated_by)
      VALUES ('maintenance_mode', ?, ?)
    `).run(
      JSON.stringify({
        enabled: false,
        message: 'ITP is undergoing scheduled maintenance. Please check back shortly.',
      }),
      superAdminUser?.id || null
    );
  });

  tx();
}
