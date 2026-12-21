-- NeoPAT Full-Stack Relational Database Schema
-- Enforces primary keys, foreign keys, uniqueness, and query indexing across all 21+ core tables.

CREATE TABLE IF NOT EXISTS schema_migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'admin', 'alumni')),
  academic_year INTEGER DEFAULT 3 CHECK (academic_year BETWEEN 1 AND 4),
  year_label TEXT DEFAULT '3rd Year',
  register_number TEXT UNIQUE,
  department TEXT DEFAULT 'Computer Science & Engineering (CSE)',
  batch TEXT DEFAULT '2027',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Student Profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  degree TEXT DEFAULT 'B.E - CSE',
  degree_short TEXT DEFAULT 'B.E',
  campus TEXT DEFAULT 'Coimbatore - 10',
  college TEXT DEFAULT 'Sri Ramakrishna Institute of Technology',
  semester TEXT DEFAULT 'Semester 6',
  linkedin TEXT DEFAULT '',
  github TEXT DEFAULT '',
  about_me TEXT DEFAULT '',
  languages_known TEXT DEFAULT 'English',
  interests TEXT DEFAULT '',
  target_roles TEXT DEFAULT '',
  preferred_domains TEXT DEFAULT '',
  preferred_locations TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  last_updated TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Academic Records
CREATE TABLE IF NOT EXISTS academic_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  cgpa REAL DEFAULT 0.0 CHECK (cgpa >= 0 AND cgpa <= 10),
  tenth_percent TEXT DEFAULT '',
  twelfth_percent TEXT DEFAULT '',
  standing_arrears INTEGER NOT NULL DEFAULT 0 CHECK (standing_arrears >= 0),
  semester_marks_json TEXT NOT NULL DEFAULT '[]',
  academic_achievements_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Student Skills (Technical, Programming Languages, Soft Skills)
CREATE TABLE IF NOT EXISTS student_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  skill_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'technical' CHECK (category IN ('technical', 'programming', 'soft')),
  proficiency_level TEXT NOT NULL DEFAULT 'Intermediate' CHECK (proficiency_level IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  proficiency_score INTEGER NOT NULL DEFAULT 60 CHECK (proficiency_score BETWEEN 0 AND 100),
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, skill_name),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Job Roles
CREATE TABLE IF NOT EXISTS job_roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Software Engineering',
  description TEXT NOT NULL DEFAULT '',
  avg_ctc TEXT DEFAULT '',
  demand_level TEXT DEFAULT 'High',
  created_by INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Job Requirements
CREATE TABLE IF NOT EXISTS job_requirements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_role_id INTEGER NOT NULL,
  skill_name TEXT NOT NULL,
  required_level TEXT NOT NULL DEFAULT 'Intermediate' CHECK (required_level IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  required_score INTEGER NOT NULL DEFAULT 70 CHECK (required_score BETWEEN 10 AND 100),
  importance TEXT NOT NULL DEFAULT 'core' CHECK (importance IN ('core', 'preferred')),
  weight REAL NOT NULL DEFAULT 1.0,
  recommended_activity TEXT DEFAULT '',
  recommended_project TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (job_role_id, skill_name),
  FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE
);

-- 7. Skill Assessments
CREATE TABLE IF NOT EXISTS skill_assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  job_role_id INTEGER NOT NULL,
  match_percentage REAL NOT NULL,
  matched_skills_json TEXT NOT NULL DEFAULT '[]',
  weak_skills_json TEXT NOT NULL DEFAULT '[]',
  missing_skills_json TEXT NOT NULL DEFAULT '[]',
  recommendations_json TEXT NOT NULL DEFAULT '[]',
  evaluated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE
);

-- 8. Learning Roadmaps
CREATE TABLE IF NOT EXISTS learning_roadmaps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  job_role_id INTEGER NOT NULL,
  assessment_id INTEGER,
  title TEXT NOT NULL,
  steps_json TEXT NOT NULL DEFAULT '[]',
  recommended_projects_json TEXT NOT NULL DEFAULT '[]',
  progress_percentage REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, job_role_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
  FOREIGN KEY (assessment_id) REFERENCES skill_assessments(id) ON DELETE SET NULL
);

-- 9. Companies
CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  logo_initials TEXT DEFAULT '',
  logo_color TEXT DEFAULT '#1d4ed8',
  industry TEXT DEFAULT 'Technology',
  website TEXT DEFAULT '',
  location TEXT DEFAULT '',
  description TEXT DEFAULT '',
  created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 10. Interview Schedules
CREATE TABLE IF NOT EXISTS interview_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  interview_type TEXT NOT NULL CHECK (interview_type IN ('Mock Interview', 'Technical', 'HR', 'System Design', 'Coding Round')),
  interviewer_name TEXT NOT NULL,
  interviewer_role TEXT DEFAULT 'Senior Engineer / Faculty Panel',
  interview_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'Online' CHECK (mode IN ('Online', 'In-Person')),
  meeting_link_or_room TEXT DEFAULT '',
  max_slots INTEGER NOT NULL DEFAULT 5 CHECK (max_slots >= 1),
  booked_slots INTEGER NOT NULL DEFAULT 0 CHECK (booked_slots >= 0),
  target_year INTEGER DEFAULT 0,
  instructions TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Closed', 'Completed', 'Cancelled')),
  created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 11. Interview Bookings
CREATE TABLE IF NOT EXISTS interview_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  schedule_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Booked' CHECK (status IN ('Booked', 'Confirmed', 'Completed', 'Cancelled', 'No Show')),
  student_notes TEXT DEFAULT '',
  reminder_sent INTEGER NOT NULL DEFAULT 0,
  booked_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (schedule_id, student_id),
  FOREIGN KEY (schedule_id) REFERENCES interview_schedules(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Interview Feedback
CREATE TABLE IF NOT EXISTS interview_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL UNIQUE,
  reviewer_id INTEGER,
  technical_score INTEGER NOT NULL DEFAULT 0 CHECK (technical_score BETWEEN 0 AND 10),
  communication_score INTEGER NOT NULL DEFAULT 0 CHECK (communication_score BETWEEN 0 AND 10),
  problem_solving_score INTEGER NOT NULL DEFAULT 0 CHECK (problem_solving_score BETWEEN 0 AND 10),
  overall_rating REAL NOT NULL DEFAULT 0 CHECK (overall_rating BETWEEN 0 AND 10),
  strengths TEXT DEFAULT '',
  improvements TEXT DEFAULT '',
  comments TEXT DEFAULT '',
  recommendation TEXT NOT NULL DEFAULT 'Needs Practice' CHECK (recommendation IN ('Strong Hire', 'Ready', 'Needs Practice', 'Follow-up Required')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (booking_id) REFERENCES interview_bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 13. Alumni Profiles
CREATE TABLE IF NOT EXISTS alumni_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  graduation_year INTEGER NOT NULL,
  company TEXT NOT NULL,
  job_title TEXT NOT NULL,
  location TEXT DEFAULT '',
  experience_years REAL DEFAULT 1,
  skills_json TEXT NOT NULL DEFAULT '[]',
  bio TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  placement_experience TEXT DEFAULT '',
  success_story TEXT DEFAULT '',
  is_available_for_mentorship INTEGER NOT NULL DEFAULT 1,
  max_mentees INTEGER NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 14. Mentorship Requests
CREATE TABLE IF NOT EXISTS mentorship_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  alumni_id INTEGER NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  target_company TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Accepted', 'Rejected', 'Completed')),
  alumni_response TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (alumni_id) REFERENCES alumni_profiles(id) ON DELETE CASCADE
);

-- Supporting: Mentorship Messages for Student-Alumni Communication
CREATE TABLE IF NOT EXISTS mentorship_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mentorship_request_id INTEGER NOT NULL,
  sender_id INTEGER NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (mentorship_request_id) REFERENCES mentorship_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 15. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'system' CHECK (type IN (
    'placement_drive', 'deadline', 'interview', 'mock_interview',
    'mentorship', 'learning_activity', 'skill_reminder', 'assignment',
    'weekly_digest', 'system'
  )),
  title TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  link_route TEXT DEFAULT '/dashboard',
  is_read INTEGER NOT NULL DEFAULT 0,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Supporting: Notification Preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  placement_drives INTEGER NOT NULL DEFAULT 1,
  deadlines INTEGER NOT NULL DEFAULT 1,
  interviews INTEGER NOT NULL DEFAULT 1,
  mentorship INTEGER NOT NULL DEFAULT 1,
  learning_activities INTEGER NOT NULL DEFAULT 1,
  skill_reminders INTEGER NOT NULL DEFAULT 1,
  assignments INTEGER NOT NULL DEFAULT 1,
  weekly_digest INTEGER NOT NULL DEFAULT 1,
  email_digest INTEGER NOT NULL DEFAULT 1,
  digest_day TEXT NOT NULL DEFAULT 'Sunday',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 16. Weekly Digests
CREATE TABLE IF NOT EXISTS weekly_digests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  week_start TEXT NOT NULL,
  week_end TEXT NOT NULL,
  summary_json TEXT NOT NULL DEFAULT '{}',
  generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 17. Student Projects
CREATE TABLE IF NOT EXISTS student_projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  tech_stack TEXT DEFAULT '',
  description TEXT DEFAULT '',
  repo_link TEXT DEFAULT '',
  demo_link TEXT DEFAULT '',
  source TEXT DEFAULT 'manual',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 18. Certifications
CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issued_date TEXT DEFAULT '',
  credential_url TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  file_url TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 19. Internship Records
CREATE TABLE IF NOT EXISTS internship_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  duration TEXT DEFAULT '',
  responsibilities TEXT DEFAULT '',
  skills_gained TEXT DEFAULT '',
  certificate_name TEXT DEFAULT '',
  certificate_url TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 20. Resume Records
CREATE TABLE IF NOT EXISTS resume_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  file_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL DEFAULT 'application/pdf',
  file_path TEXT NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 1,
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Supporting: Placement Drives Catalog (DB-backed)
CREATE TABLE IF NOT EXISTS placement_drives (
  id TEXT PRIMARY KEY,
  company_id INTEGER,
  company TEXT NOT NULL,
  logo_initials TEXT DEFAULT '',
  logo_color TEXT DEFAULT '#1d4ed8',
  industry TEXT DEFAULT '',
  intro TEXT DEFAULT '',
  website TEXT DEFAULT '',
  location TEXT DEFAULT '',
  role TEXT NOT NULL,
  ctc TEXT DEFAULT '',
  drive_date TEXT DEFAULT '',
  application_deadline TEXT DEFAULT '',
  application_open INTEGER NOT NULL DEFAULT 1,
  eligibility TEXT DEFAULT '',
  min_cgpa REAL NOT NULL DEFAULT 0,
  eligible_departments_json TEXT NOT NULL DEFAULT '[]',
  eligible_degrees_json TEXT NOT NULL DEFAULT '[]',
  graduation_year TEXT DEFAULT '2027',
  backlogs_policy TEXT DEFAULT '',
  other_eligibility TEXT DEFAULT '',
  status TEXT DEFAULT 'Eligible',
  job_type TEXT DEFAULT 'Full-Time',
  work_location TEXT DEFAULT '',
  responsibilities_json TEXT NOT NULL DEFAULT '[]',
  required_skills_json TEXT NOT NULL DEFAULT '[]',
  preferred_skills_json TEXT NOT NULL DEFAULT '[]',
  rounds_count INTEGER DEFAULT 3,
  selection_rounds_json TEXT NOT NULL DEFAULT '[]',
  required_documents_json TEXT NOT NULL DEFAULT '[]',
  employment_type TEXT DEFAULT 'Full-Time Employment',
  training_details TEXT DEFAULT '',
  benefits_json TEXT NOT NULL DEFAULT '[]',
  created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 21. Placement Applications (Covers Drives & Internships)
CREATE TABLE IF NOT EXISTS placement_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  drive_id TEXT,
  internship_id TEXT,
  application_type TEXT NOT NULL CHECK (application_type IN ('drive', 'internship')),
  company_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Applied',
  cover_note TEXT DEFAULT '',
  resume_id INTEGER,
  history_json TEXT NOT NULL DEFAULT '[]',
  applied_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (drive_id) REFERENCES placement_drives(id) ON DELETE SET NULL,
  FOREIGN KEY (resume_id) REFERENCES resume_records(id) ON DELETE SET NULL
);

-- Supporting: Student Achievements & Hackathons/Events
CREATE TABLE IF NOT EXISTS student_achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  date TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  event_type TEXT DEFAULT 'Hackathon',
  organizer TEXT DEFAULT '',
  role TEXT DEFAULT '',
  date TEXT DEFAULT '',
  description TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_student_skills_user ON student_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_job_requirements_role ON job_requirements(job_role_id);
CREATE INDEX IF NOT EXISTS idx_skill_assessments_user ON skill_assessments(user_id, evaluated_at DESC);
CREATE INDEX IF NOT EXISTS idx_interview_schedules_date ON interview_schedules(interview_date, status);
CREATE INDEX IF NOT EXISTS idx_interview_bookings_student ON interview_bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_interview_bookings_schedule ON interview_bookings(schedule_id);
CREATE INDEX IF NOT EXISTS idx_alumni_company ON alumni_profiles(company);
CREATE INDEX IF NOT EXISTS idx_alumni_dept ON alumni_profiles(department);
CREATE INDEX IF NOT EXISTS idx_alumni_year ON alumni_profiles(graduation_year);
CREATE INDEX IF NOT EXISTS idx_mentorship_student ON mentorship_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_mentorship_alumni ON mentorship_requests(alumni_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_weekly_digests_user ON weekly_digests(user_id, generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_placement_apps_user ON placement_applications(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_drive_app ON placement_applications(user_id, drive_id) WHERE drive_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_intern_app ON placement_applications(user_id, internship_id) WHERE internship_id IS NOT NULL;
