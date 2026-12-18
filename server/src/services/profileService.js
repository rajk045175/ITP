import { getDb } from '../db/database.js';
import { parseJsonSafe } from '../utils/sanitize.js';

/**
 * Builds the complete Unified Student Profile payload from relational tables.
 */
export function getUnifiedProfile(userId) {
  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, name, short_name, email, role, academic_year, year_label, year_confirmed,
              register_number, department, batch, is_active, created_at
       FROM users WHERE id = ?`
    )
    .get(userId);

  if (!user) return null;

  const profile = db
    .prepare('SELECT * FROM student_profiles WHERE user_id = ?')
    .get(userId);

  const academics = db
    .prepare('SELECT * FROM academic_records WHERE user_id = ?')
    .get(userId);

  const skills = db
    .prepare(
      `SELECT id, skill_name, category, proficiency_level, proficiency_score, source, updated_at
       FROM student_skills WHERE user_id = ? ORDER BY proficiency_score DESC, skill_name ASC`
    )
    .all(userId);

  const projects = db
    .prepare('SELECT * FROM student_projects WHERE user_id = ? ORDER BY id DESC')
    .all(userId);

  const internships = db
    .prepare('SELECT * FROM internship_records WHERE user_id = ? ORDER BY id DESC')
    .all(userId);

  const certifications = db
    .prepare('SELECT * FROM certifications WHERE user_id = ? ORDER BY id DESC')
    .all(userId);

  const achievements = db
    .prepare('SELECT * FROM student_achievements WHERE user_id = ? ORDER BY id DESC')
    .all(userId);

  const events = db
    .prepare('SELECT * FROM student_events WHERE user_id = ? ORDER BY id DESC')
    .all(userId);

  const resumes = db
    .prepare('SELECT * FROM resume_records WHERE user_id = ? ORDER BY is_primary DESC, id DESC')
    .all(userId);

  const applications = db
    .prepare('SELECT * FROM placement_applications WHERE user_id = ? ORDER BY id DESC')
    .all(userId)
    .map((app) => ({
      ...app,
      history: parseJsonSafe(app.history_json, []),
    }));

  const primaryResume = resumes.find((r) => r.is_primary === 1) || resumes[0] || null;
  const semesterMarks = parseJsonSafe(academics?.semester_marks_json, []);
  const academicAchievements = parseJsonSafe(academics?.academic_achievements_json, []);

  // Compute accurate completion percentage across personal, academic, skills, projects, credentials & resume
  const checks = [
    Boolean(user.name?.trim() && user.email?.trim() && profile?.phone?.trim()),
    Boolean(profile?.about_me?.trim()),
    Boolean(profile?.degree?.trim() && academics?.cgpa > 0),
    Boolean(profile?.github?.trim() || profile?.linkedin?.trim()),
    skills.length >= 3,
    projects.length >= 1,
    internships.length >= 1,
    certifications.length >= 1,
    achievements.length >= 1,
    events.length >= 1,
    Boolean(primaryResume),
    Boolean(profile?.target_roles?.trim()),
  ];
  const completionPercentage = Math.round(
    (checks.filter(Boolean).length / checks.length) * 100
  );

  // Build backwards-compatible `student` and `portfolio` structures + rich normalized fields
  const student = {
    id: user.id,
    name: user.name,
    shortName: user.short_name,
    email: user.email,
    role: user.role,
    registerNumber: user.register_number || `SRIT-${user.id}`,
    degree: profile?.degree || 'B.E - CSE',
    degreeShort: profile?.degree_short || 'B.E',
    department: user.department || 'Computer Science & Engineering (CSE)',
    campus: profile?.campus || 'Coimbatore - 10',
    batch: user.batch || '2027',
    college: profile?.college || 'Sri Ramakrishna Institute of Technology',
    academicYear: user.academic_year || 3,
    yearLabel: user.year_label || '3rd Year',
    yearConfirmed: user.role !== 'student' || Boolean(user.year_confirmed ?? 1),
    academicSession: profile?.academic_session || '',
    semester: profile?.semester || 'Semester 6',
    cgpa: academics?.cgpa !== undefined && academics?.cgpa !== null ? String(academics.cgpa) : '0.00',
    standingArrears: String(academics?.standing_arrears ?? 0),
    tenthPercent: academics?.tenth_percent || '',
    twelfthPercent: academics?.twelfth_percent || '',
    phone: profile?.phone || '',
    linkedin: profile?.linkedin || '',
    github: profile?.github || '',
    languagesKnown: profile?.languages_known || 'English',
    interests: profile?.interests || '',
    avatarUrl: profile?.avatar_url || '',
    lastUpdated: profile?.last_updated || new Date().toLocaleDateString('en-GB'),
    semesterMarks,
    academicAchievements,
  };

  const portfolio = {
    aboutMe: profile?.about_me || '',
    skills: skills.map((s) => s.skill_name),
    detailedSkills: skills.map((s) => ({
      id: s.id,
      name: s.skill_name,
      category: s.category,
      proficiencyLevel: s.proficiency_level,
      proficiencyScore: s.proficiency_score,
      source: s.source,
    })),
    projects: projects.map((p) => ({
      id: p.id,
      title: p.title,
      techStack: p.tech_stack,
      description: p.description,
      link: p.repo_link,
      demoLink: p.demo_link,
      source: p.source,
    })),
    internships: internships.map((i) => ({
      id: i.id,
      company: i.company,
      role: i.role,
      duration: i.duration,
      responsibilities: i.responsibilities,
      skillsGained: i.skills_gained,
      certificateName: i.certificate_name,
      certificateUrl: i.certificate_url,
    })),
    certifications: certifications.map((c) => ({
      id: c.id,
      title: c.title,
      issuer: c.issuer,
      date: c.issued_date,
      credentialUrl: c.credential_url,
      fileName: c.file_name,
      fileUrl: c.file_url,
    })),
    achievements: achievements.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      date: a.date,
    })),
    events: events.map((ev) => ({
      id: ev.id,
      title: ev.title,
      type: ev.event_type,
      organizer: ev.organizer,
      role: ev.role,
      date: ev.date,
      description: ev.description,
    })),
    careerInterests: {
      targetRoles: profile?.target_roles || '',
      preferredDomains: profile?.preferred_domains || '',
      preferredLocations: profile?.preferred_locations || '',
    },
    resumes: resumes.map((r) => ({
      id: r.id,
      name: r.original_name,
      storedName: r.file_name,
      sizeBytes: r.file_size_bytes,
      size: `${Math.max(1, Math.round((r.file_size_bytes || 0) / 1024))} KB`,
      mimeType: r.mime_type,
      isPrimary: Boolean(r.is_primary),
      uploadedAt: r.uploaded_at,
      downloadUrl: `/api/profile/resume/download/${r.id}`,
    })),
    resumeFile: primaryResume
      ? {
          id: primaryResume.id,
          name: primaryResume.original_name,
          size: `${Math.max(1, Math.round((primaryResume.file_size_bytes || 0) / 1024))} KB`,
          uploadedAt: primaryResume.uploaded_at,
          url: `/api/profile/resume/download/${primaryResume.id}`,
        }
      : null,
    placementApplications: applications,
    completionPercentage,
  };

  return { student, portfolio, completionPercentage };
}
