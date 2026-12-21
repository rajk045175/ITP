import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb, getDb, closeDb } from './database.js';
import { runMigrations } from './runMigrations.js';
import { ensureItpRbacAndFeaturesSeeded } from './seedItpRbac.js';

const __filename = fileURLToPath(import.meta.url);

export async function seedDatabase({ force = false } = {}) {
  await runMigrations();
  const db = getDb();

  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (!force && existingUsers?.count > 0) {
    ensureItpRbacAndFeaturesSeeded(db);
    return { seeded: false, message: 'Database already seeded.' };
  }

  const demoPassHash = bcrypt.hashSync('Demo@123', 10);
  const facultyPassHash = bcrypt.hashSync('Faculty@123', 10);
  const adminPassHash = bcrypt.hashSync('Admin@123', 10);
  const alumniPassHash = bcrypt.hashSync('Alumni@123', 10);

  const tx = db.transaction(() => {
    // 1. Seed Users
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (
        name, short_name, email, password_hash, role, academic_year, year_label,
        register_number, department, batch, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const usersSeed = [
      ['MURUGA', 'MURUGA', 'firstyear@srit.edu', demoPassHash, 'student', 1, '1st Year', '25110104', 'Computer Science & Engineering (CSE)', '2029'],
      ['KARTHIK S', 'KARTHIK', 'secondyear@srit.edu', demoPassHash, 'student', 2, '2nd Year', '24110218', 'Computer Science & Engineering (CSE)', '2028'],
      ['MURUGAN', 'MURUGAN', 'demo.student@srit.edu', demoPassHash, 'student', 3, '3rd Year', '19112022', 'Computer Science & Engineering (CSE)', '2027'],
      ['DIVYA B', 'DIVYA', 'fourthyear@srit.edu', demoPassHash, 'student', 4, '4th Year', '22110409', 'Computer Science & Engineering (CSE)', '2026'],
      ['Dr. Priya Nair', 'PRIYA', 'faculty@srit.edu', facultyPassHash, 'faculty', 4, 'Faculty Mentor', 'FAC1001', 'Computer Science & Engineering (CSE)', 'Faculty'],
      ['Placement Cell Admin', 'ADMIN', 'admin@srit.edu', adminPassHash, 'admin', 4, 'Administrator', 'ADM1001', 'Training & Placement Cell', 'Admin'],
      ['Arjun Krishnan', 'ARJUN', 'arjun.zoho@alumni.srit.edu', alumniPassHash, 'alumni', 4, 'Alumni 2022', 'ALM202201', 'Computer Science & Engineering (CSE)', '2022'],
      ['Kavya Sundaram', 'KAVYA', 'kavya.tcs@alumni.srit.edu', alumniPassHash, 'alumni', 4, 'Alumni 2023', 'ALM202304', 'Information Technology (IT)', '2023'],
      ['Rohan Venkatesh', 'ROHAN', 'rohan.infosys@alumni.srit.edu', alumniPassHash, 'alumni', 4, 'Alumni 2021', 'ALM202109', 'Computer Science & Engineering (CSE)', '2021'],
      ['Meera Narayanan', 'MEERA', 'meera.aws@alumni.srit.edu', alumniPassHash, 'alumni', 4, 'Alumni 2022', 'ALM202215', 'Electronics & Communication (ECE)', '2022'],
      ['Vikram Selvam', 'VIKRAM', 'vikram.freshworks@alumni.srit.edu', alumniPassHash, 'alumni', 4, 'Alumni 2024', 'ALM202402', 'Computer Science & Engineering (CSE)', '2024'],
    ];

    for (const u of usersSeed) {
      insertUser.run(...u);
    }

    const getUser = (email) => db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    const y1 = getUser('firstyear@srit.edu');
    const y2 = getUser('secondyear@srit.edu');
    const y3 = getUser('demo.student@srit.edu');
    const y4 = getUser('fourthyear@srit.edu');
    const faculty = getUser('faculty@srit.edu');
    const admin = getUser('admin@srit.edu');
    const almArjun = getUser('arjun.zoho@alumni.srit.edu');
    const almKavya = getUser('kavya.tcs@alumni.srit.edu');
    const almRohan = getUser('rohan.infosys@alumni.srit.edu');
    const almMeera = getUser('meera.aws@alumni.srit.edu');
    const almVikram = getUser('vikram.freshworks@alumni.srit.edu');

    // 2. Notification preferences for all users
    const insertPref = db.prepare(`INSERT OR IGNORE INTO notification_preferences (user_id) VALUES (?)`);
    for (const usr of [y1, y2, y3, y4, faculty, admin, almArjun, almKavya, almRohan, almMeera, almVikram]) {
      if (usr) insertPref.run(usr.id);
    }

    // 3. Student Profiles & Academic Records
    const insertProfile = db.prepare(`
      INSERT OR IGNORE INTO student_profiles (
        user_id, phone, degree, degree_short, campus, college, semester,
        linkedin, github, about_me, languages_known, interests,
        target_roles, preferred_domains, preferred_locations, last_updated
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertAcademic = db.prepare(`
      INSERT OR IGNORE INTO academic_records (
        user_id, cgpa, tenth_percent, twelfth_percent, standing_arrears,
        semester_marks_json, academic_achievements_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const studentConfigs = [
      {
        user: y1,
        phone: '+91 98421 11204',
        semester: 'Semester 1',
        cgpa: 9.1,
        tenth: '95.4%',
        twelfth: '93.6%',
        arrears: 0,
        semMarks: [{ semester: 'Sem 1', gpa: 9.1, credits: 22 }],
        acadAch: ['Merit Scholarship Recipient 2025'],
        linkedin: 'https://linkedin.com/in/muruga-srit',
        github: 'https://github.com/muruga-2029',
        about: 'First-year Computer Science undergraduate building a strong foundation in programming, problem solving, and web fundamentals.',
        interests: 'Problem Solving, C Programming, Python, Web Basics',
        targetRoles: 'Software Engineering Intern, Python Developer',
        skills: [
          ['C Programming', 'programming', 'Intermediate', 70],
          ['Python', 'programming', 'Intermediate', 68],
          ['HTML & CSS', 'technical', 'Intermediate', 65],
          ['Git', 'technical', 'Beginner', 50],
          ['Communication', 'soft', 'Intermediate', 72],
        ],
        projects: [
          ['Student Grade Calculator CLI', 'Python, File I/O', 'Menu-driven GPA and grade tracker with CSV export for coursework.', 'https://github.com/muruga-2029/grade-cli'],
        ],
        certs: [
          ['Python Programming Fundamentals', 'CraffixLMS', 'Jan 2026', 'Python_Fundamentals_Cert.pdf'],
        ],
        internships: [],
      },
      {
        user: y2,
        phone: '+91 98765 22108',
        semester: 'Semester 3',
        cgpa: 8.65,
        tenth: '93.0%',
        twelfth: '90.4%',
        arrears: 0,
        semMarks: [
          { semester: 'Sem 1', gpa: 8.5, credits: 22 },
          { semester: 'Sem 2', gpa: 8.8, credits: 24 },
        ],
        acadAch: ['CodeX Lab Top Performer - Sem 2'],
        linkedin: 'https://linkedin.com/in/karthik-srit',
        github: 'https://github.com/karthik-2028',
        about: 'Second-year Computer Science student passionate about data structures, object-oriented design, and building practical software projects.',
        interests: 'Data Structures, Java, React.js, Operating Systems',
        targetRoles: 'Software Engineering Intern, Web Developer',
        skills: [
          ['Java', 'programming', 'Intermediate', 72],
          ['Python', 'programming', 'Intermediate', 65],
          ['Data Structures', 'technical', 'Intermediate', 70],
          ['SQL', 'technical', 'Intermediate', 68],
          ['React.js', 'technical', 'Beginner', 55],
          ['Teamwork', 'soft', 'Advanced', 80],
        ],
        projects: [
          ['Campus Event & Club Portal', 'React.js, CSS, REST APIs', 'Responsive student club registration and event schedule web application.', 'https://github.com/karthik-2028/campus-portal'],
        ],
        certs: [
          ['Data Structures & Problem Solving', 'CraffixLMS', 'Feb 2026', 'DSA_Problem_Solving_Cert.pdf'],
        ],
        internships: [],
      },
      {
        user: y3,
        phone: '+91 98765 43210',
        semester: 'Semester 6',
        cgpa: 8.74,
        tenth: '94.2%',
        twelfth: '91.8%',
        arrears: 0,
        semMarks: [
          { semester: 'Sem 1', gpa: 8.4, credits: 22 },
          { semester: 'Sem 2', gpa: 8.6, credits: 24 },
          { semester: 'Sem 3', gpa: 8.8, credits: 24 },
          { semester: 'Sem 4', gpa: 8.9, credits: 23 },
          { semester: 'Sem 5', gpa: 9.0, credits: 24 },
        ],
        acadAch: ['Department Top 10% Academic Excellence Award', 'Neo-PAT Level 1 Qualifier'],
        linkedin: 'https://linkedin.com/in/murugan-srit',
        github: 'https://github.com/murugan-2027',
        about: 'Third-year B.E. CSE student focused on full-stack web engineering, database systems, and preparing for software engineering placements.',
        interests: 'Data Structures, Java, Full Stack Web Development',
        targetRoles: 'Full Stack Developer, Software Engineer',
        skills: [
          ['Java', 'programming', 'Advanced', 82],
          ['JavaScript', 'programming', 'Intermediate', 74],
          ['React.js', 'technical', 'Intermediate', 72],
          ['Node.js', 'technical', 'Intermediate', 65],
          ['SQL', 'technical', 'Advanced', 78],
          ['Data Structures', 'technical', 'Intermediate', 75],
          ['REST APIs', 'technical', 'Intermediate', 70],
          ['Git & GitHub', 'technical', 'Intermediate', 74],
          ['Communication', 'soft', 'Advanced', 82],
          ['Problem Solving', 'soft', 'Advanced', 80],
        ],
        projects: [
          ['Smart Placement Readiness Tracker', 'React.js, Node.js, SQLite', 'Full-stack dashboard tracking coding assessments, mock interviews, and skill gaps.', 'https://github.com/murugan-2027/placement-tracker'],
          ['RESTful Library Management API', 'Java, Spring Boot, MySQL', 'Implemented role-based authentication, book inventory search, and fine calculation APIs.', 'https://github.com/murugan-2027/library-api'],
        ],
        certs: [
          ['Java Full Stack Foundations', 'CraffixLMS', 'Mar 2026', 'Java_FullStack_Cert.pdf'],
          ['Database Design & SQL', 'Oracle Academy', 'Jan 2026', 'Database_Design_SQL_Cert.pdf'],
        ],
        internships: [
          ['TechNova Solutions', 'Software Engineering Intern', 'May 2026 - Jul 2026 (8 weeks)', 'Developed reusable React UI components, integrated REST APIs for internal analytics, and participated in daily agile standups.', 'React.js, REST APIs, Git', 'TechNova_Internship_Certificate.pdf'],
        ],
      },
      {
        user: y4,
        phone: '+91 98422 77890',
        semester: 'Semester 7',
        cgpa: 9.02,
        tenth: '96.0%',
        twelfth: '94.2%',
        arrears: 0,
        semMarks: [
          { semester: 'Sem 1', gpa: 8.8, credits: 22 },
          { semester: 'Sem 2', gpa: 9.0, credits: 24 },
          { semester: 'Sem 3', gpa: 8.9, credits: 24 },
          { semester: 'Sem 4', gpa: 9.1, credits: 23 },
          { semester: 'Sem 5', gpa: 9.2, credits: 24 },
          { semester: 'Sem 6', gpa: 9.1, credits: 22 },
        ],
        acadAch: ['Smart India Hackathon Finalist 2025', 'Dean List Scholar'],
        linkedin: 'https://linkedin.com/in/divya-srit',
        github: 'https://github.com/divya-2026',
        about: 'Final-year B.E. CSE student experienced in backend microservices, cloud deployment, and scalable web applications.',
        interests: 'Cloud Architecture, Microservices, System Design, AI Engineering',
        targetRoles: 'Software Engineer, Cloud Engineer',
        skills: [
          ['Java', 'programming', 'Expert', 90],
          ['Python', 'programming', 'Advanced', 80],
          ['Spring Boot', 'technical', 'Advanced', 84],
          ['React.js', 'technical', 'Advanced', 82],
          ['AWS', 'technical', 'Intermediate', 72],
          ['Docker', 'technical', 'Intermediate', 74],
          ['System Design', 'technical', 'Intermediate', 70],
          ['SQL', 'technical', 'Advanced', 85],
          ['Leadership', 'soft', 'Advanced', 86],
        ],
        projects: [
          ['Cloud-Native Microservices E-Commerce', 'Spring Boot, React.js, Docker, AWS', 'Designed containerized order and catalog microservices with CI/CD deployment.', 'https://github.com/divya-2026/cloud-commerce'],
          ['AI Resume Screener & Skill Matcher', 'Python, FastAPI, NLP', 'Built an automated resume parser that scores candidate-role alignment.', 'https://github.com/divya-2026/ai-screener'],
        ],
        certs: [
          ['AWS Cloud Practitioner Essentials', 'AWS Training', 'Feb 2026', 'AWS_Cloud_Practitioner_Cert.pdf'],
          ['Enterprise Software Engineering', 'CraffixLMS', 'Nov 2025', 'Enterprise_SE_Cert.pdf'],
        ],
        internships: [
          ['CloudScale Systems', 'Backend Engineering Intern', 'May 2025 - Aug 2025 (12 weeks)', 'Optimized SQL queries reducing report latency by 35%, wrote automated integration tests, and documented service endpoints.', 'Java, SQL, Integration Testing', 'CloudScale_Internship_Certificate.pdf'],
        ],
      },
    ];

    const insertSkill = db.prepare(`
      INSERT OR IGNORE INTO student_skills (user_id, skill_name, category, proficiency_level, proficiency_score, source)
      VALUES (?, ?, ?, ?, ?, 'profile')
    `);
    const insertProj = db.prepare(`
      INSERT INTO student_projects (user_id, title, tech_stack, description, repo_link, source)
      VALUES (?, ?, ?, ?, ?, 'seed')
    `);
    const insertCert = db.prepare(`
      INSERT INTO certifications (user_id, title, issuer, issued_date, file_name)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insertIntern = db.prepare(`
      INSERT INTO internship_records (user_id, company, role, duration, responsibilities, skills_gained, certificate_name)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertAch = db.prepare(`
      INSERT INTO student_achievements (user_id, title, description, date)
      VALUES (?, ?, ?, ?)
    `);
    const insertEvent = db.prepare(`
      INSERT INTO student_events (user_id, title, event_type, organizer, role, date, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const cfg of studentConfigs) {
      if (!cfg.user) continue;
      insertProfile.run(
        cfg.user.id, cfg.phone, 'B.E - CSE', 'B.E', 'Coimbatore - 10',
        'Sri Ramakrishna Institute of Technology', cfg.semester,
        cfg.linkedin, cfg.github, cfg.about, 'English, Tamil', cfg.interests,
        cfg.targetRoles, 'Web Engineering, Cloud & Backend Systems',
        'Bengaluru, Chennai, Coimbatore, Hyderabad', '10 Dec 2026 | 10:30 AM'
      );
      insertAcademic.run(
        cfg.user.id, cfg.cgpa, cfg.tenth, cfg.twelfth, cfg.arrears,
        JSON.stringify(cfg.semMarks), JSON.stringify(cfg.acadAch)
      );
      for (const s of cfg.skills) insertSkill.run(cfg.user.id, ...s);
      for (const p of cfg.projects) insertProj.run(cfg.user.id, ...p);
      for (const c of cfg.certs) insertCert.run(cfg.user.id, ...c);
      for (const i of cfg.internships) insertIntern.run(cfg.user.id, ...i);
      insertAch.run(cfg.user.id, 'Top 10% in Departmental Coding Contest', 'Solved 4/5 algorithmic problems in the intra-college Neo-PAT sprint.', '2026');
      insertEvent.run(cfg.user.id, 'Smart India Hackathon Internal Round', 'Hackathon', 'SRIT Innovation Cell', 'Team Lead & Developer', 'Feb 2026', 'Presented a prototype for automated campus attendance and analytics.');
      insertEvent.run(cfg.user.id, 'Cloud & DevOps Industry Workshop', 'Workshop', 'Department of CSE', 'Participant', 'Jan 2026', 'Completed hands-on lab on Docker containerization and CI/CD pipelines.');
    }

    // Also create basic profile for faculty/admin
    for (const staff of [faculty, admin]) {
      if (!staff) continue;
      insertProfile.run(
        staff.id, '+91 422 260 5577', staff.role === 'faculty' ? 'Ph.D. Computer Science' : 'Placement Office',
        staff.role === 'faculty' ? 'Ph.D' : 'TPO', 'Coimbatore - 10',
        'Sri Ramakrishna Institute of Technology', 'Staff', '', '',
        staff.role === 'faculty'
          ? 'Faculty Mentor guiding CSE students on DSA, mock interviews, and placement readiness.'
          : 'Training and Placement Cell Administrator managing drives, companies, and student readiness.',
        'English, Tamil', 'Mentoring, Campus Placements, Industry Readiness',
        '', '', 'Coimbatore', '10 Dec 2026'
      );
    }

    // 4. Companies
    const insertCompany = db.prepare(`
      INSERT OR IGNORE INTO companies (name, logo_initials, logo_color, industry, website, location, description, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const companiesSeed = [
      ['Zoho Corporation', 'ZC', '#dc2626', 'Enterprise SaaS & Cloud Software', 'https://www.zoho.com', 'Chennai, Tamil Nadu', 'Builds cloud-based business productivity and enterprise software suites used worldwide.'],
      ['TCS Digital', 'TD', '#1d4ed8', 'IT Services & Digital Consulting', 'https://www.tcs.com', 'Chennai / Bengaluru', 'Focuses on cloud transformation, AI engineering, and enterprise digital solutions.'],
      ['Infosys SP & DSE', 'IN', '#0284c7', 'Global Technology & Consulting', 'https://www.infosys.com', 'Mysuru / Bengaluru', 'Specialist Programmer and Digital Specialist Engineer roles in full-stack & algorithms.'],
      ['Accenture India', 'AC', '#7c3aed', 'Technology Consulting & Services', 'https://www.accenture.com', 'Bengaluru / Chennai / Pune', 'Delivers strategy, consulting, digital technology, and operations services globally.'],
      ['Freshworks', 'FW', '#16a34a', 'Cloud SaaS Products', 'https://www.freshworks.com', 'Chennai / Bengaluru', 'Modern customer engagement and IT service management SaaS platform.'],
    ];
    for (const c of companiesSeed) {
      insertCompany.run(...c, admin?.id || null);
    }
    const getComp = (name) => db.prepare('SELECT * FROM companies WHERE name = ?').get(name);
    const zoho = getComp('Zoho Corporation');
    const tcs = getComp('TCS Digital');
    const infosys = getComp('Infosys SP & DSE');
    const accenture = getComp('Accenture India');
    const freshworks = getComp('Freshworks');

    // 5. Placement Drives
    const insertDrive = db.prepare(`
      INSERT OR IGNORE INTO placement_drives (
        id, company_id, company, logo_initials, logo_color, industry, intro, website, location,
        role, ctc, drive_date, application_deadline, application_open, eligibility, min_cgpa,
        eligible_departments_json, eligible_degrees_json, graduation_year, backlogs_policy,
        other_eligibility, status, job_type, work_location, responsibilities_json,
        required_skills_json, preferred_skills_json, rounds_count, selection_rounds_json,
        required_documents_json, employment_type, training_details, benefits_json, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertDrive.run(
      'd-1', zoho?.id, 'Zoho Corporation', 'ZC', '#dc2626', zoho?.industry, zoho?.description, zoho?.website, zoho?.location,
      'Software Developer', '8.4 LPA', '18 Dec 2026', '16 Dec 2026, 05:00 PM', 1, 'CGPA >= 7.5 | No Standing Arrears', 7.5,
      JSON.stringify(['CSE', 'IT', 'ECE']), JSON.stringify(['B.E', 'B.Tech']), '2027',
      'No standing arrears at the time of drive', 'Strong problem-solving skills in C, C++, or Java', 'Eligible', 'Full-Time', 'Chennai (On-site)',
      JSON.stringify(['Design, develop, and maintain scalable web and backend modules.', 'Write clean, testable, and optimized code for product features.', 'Collaborate with product and QA teams during release cycles.']),
      JSON.stringify(['Java / C++', 'Data Structures', 'Algorithms', 'SQL']),
      JSON.stringify(['JavaScript', 'REST APIs', 'Problem Solving']),
      4,
      JSON.stringify(['Round 1: Online Aptitude & C/Java Output Assessment', 'Round 2: Short Coding Problems (DSA)', 'Round 3: Advanced Programming & Design', 'Round 4: Technical & HR Interview']),
      JSON.stringify(['Updated Resume (PDF)', 'Semester Marksheets (1 to 5)', 'College ID Card']),
      'Full-Time Employment', '6-month onboarding mentorship prior to full-time conversion',
      JSON.stringify(['Health Insurance', 'Subsidized Meals', 'Transport Facility']),
      admin?.id || null
    );

    insertDrive.run(
      'd-2', tcs?.id, 'TCS Digital', 'TD', '#1d4ed8', tcs?.industry, tcs?.description, tcs?.website, tcs?.location,
      'System Engineer', '7.0 LPA', '22 Dec 2026', '20 Dec 2026, 11:59 PM', 1, 'CGPA >= 7.0 | B.E CSE/IT', 7.0,
      JSON.stringify(['CSE', 'IT']), JSON.stringify(['B.E', 'B.Tech']), '2027',
      'Maximum 1 active backlog allowed; cleared before joining', '60% or above in 10th and 12th', 'Eligible', 'Full-Time', 'Pan India',
      JSON.stringify(['Build and support enterprise cloud and digital engineering applications.', 'Participate in agile sprints, code reviews, and automated testing.']),
      JSON.stringify(['Python / Java', 'DBMS & SQL', 'OOP', 'Aptitude']),
      JSON.stringify(['Cloud Basics', 'React / Angular']),
      3,
      JSON.stringify(['Round 1: TCS NQT Integrated Online Assessment', 'Round 2: Technical Interview', 'Round 3: Managerial & HR Interview']),
      JSON.stringify(['Updated Resume (PDF)', '10th, 12th & Semester Marksheets', 'Government Photo ID']),
      'Full-Time Employment', 'Initial Learning Program (ILP) upon onboarding',
      JSON.stringify(['Medical Coverage', 'Relocation Support', 'Learning Allowance']),
      admin?.id || null
    );

    insertDrive.run(
      'd-3', infosys?.id, 'Infosys SP & DSE', 'IN', '#0284c7', infosys?.industry, infosys?.description, infosys?.website, infosys?.location,
      'Specialist Programmer', '9.5 LPA', '28 Dec 2026', '25 Dec 2026, 06:00 PM', 1, 'CGPA >= 8.0 | Neo-PAT Level 1+', 8.0,
      JSON.stringify(['CSE', 'IT', 'ECE']), JSON.stringify(['B.E', 'B.Tech']), '2027',
      'No standing arrears', 'Neo-PAT Level 1 or higher recommended', 'Eligible', 'Full-Time', 'Bengaluru / Hyderabad',
      JSON.stringify(['Architect and develop high-performance microservices and web platforms.', 'Solve complex algorithmic and system design challenges.']),
      JSON.stringify(['DSA', 'Java / Python / C++', 'System Design Basics']),
      JSON.stringify(['Microservices', 'Cloud Native']),
      2,
      JSON.stringify(['Round 1: Online Coding Assessment (3 Problems)', 'Round 2: Technical & HR Interview']),
      JSON.stringify(['Updated Resume (PDF)', 'Academic Transcripts', 'Neo-PAT Score Certificate']),
      'Full-Time Employment', 'Specialized engineering bootcamp at Infosys Mysuru',
      JSON.stringify(['Health Insurance', 'Campus Facilities', 'Performance Bonus']),
      admin?.id || null
    );

    insertDrive.run(
      'd-4', accenture?.id, 'Accenture India', 'AC', '#7c3aed', accenture?.industry, accenture?.description, accenture?.website, accenture?.location,
      'Associate Software Engineer', '6.5 LPA', '06 Jan 2027', '02 Jan 2027, 11:59 PM', 1, 'CGPA >= 6.5 | All Branches', 6.5,
      JSON.stringify(['CSE', 'IT', 'ECE', 'EEE']), JSON.stringify(['B.E', 'B.Tech']), '2027',
      'No active backlogs at the time of assessment', 'All circuit branches eligible', 'Upcoming', 'Full-Time', 'Multiple Locations (India)',
      JSON.stringify(['Design, build, test, and configure software applications for global clients.', 'Collaborate with delivery teams to troubleshoot enterprise tools.']),
      JSON.stringify(['Core Programming', 'SQL', 'Cognitive & Technical Aptitude']),
      JSON.stringify(['Cloud Basics', 'Communication Skills']),
      3,
      JSON.stringify(['Round 1: Cognitive & Technical Assessment + Coding', 'Round 2: Communication Assessment', 'Round 3: Combined Technical & HR Interview']),
      JSON.stringify(['Updated Resume (PDF)', 'Academic Marksheets', 'PAN Card / Passport']),
      'Full-Time Employment', 'Structured technology stream training post-joining',
      JSON.stringify(['Medical Insurance', 'Flexible Work Options']),
      admin?.id || null
    );

    // Seed drive application for Y3 student on Zoho
    if (y3) {
      db.prepare(`
        INSERT OR IGNORE INTO placement_applications (
          user_id, drive_id, application_type, company_name, role_title, status, cover_note, history_json
        ) VALUES (?, 'd-1', 'drive', 'Zoho Corporation', 'Software Developer', 'Shortlisted', ?, ?)
      `).run(
        y3.id,
        'Interested in contributing to Zoho SaaS backend and web engineering teams.',
        JSON.stringify([{ status: 'Applied', date: '05 Dec 2026' }, { status: 'Shortlisted', date: '09 Dec 2026' }])
      );
    }

    // 6. Interview Schedules, Bookings & Feedback (Module 7)
    const insertSched = db.prepare(`
      INSERT INTO interview_schedules (
        company_id, title, interview_type, interviewer_name, interviewer_role,
        interview_date, start_time, end_time, mode, meeting_link_or_room,
        max_slots, booked_slots, target_year, instructions, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const s1 = insertSched.run(
      zoho.id, 'Zoho Mock Coding & Design Panel', 'Mock Interview',
      'Arjun Krishnan', 'Member Technical Staff, Zoho',
      '2026-12-14', '10:00', '11:30', 'Online', 'https://meet.neopat.srit.edu/zoho-mock-01',
      6, 1, 3, 'Be ready with Java/C++ and pen-paper for dry runs on arrays and trees.', 'Open', faculty?.id || admin?.id
    );
    const s2 = insertSched.run(
      tcs.id, 'TCS Digital Technical Readiness Mock', 'Technical',
      'Dr. Priya Nair', 'Faculty Placement Coordinator',
      '2026-12-16', '14:00', '15:30', 'In-Person', 'Placement Block - Seminar Hall B',
      8, 0, 3, 'Carry two copies of your updated NeoPAT resume.', 'Open', faculty?.id || admin?.id
    );
    const s3 = insertSched.run(
      infosys.id, 'Infosys SP Algorithmic Coding Round Prep', 'Coding Round',
      'Rohan Venkatesh', 'Specialist Programmer, Infosys',
      '2026-12-18', '16:00', '17:30', 'Online', 'https://meet.neopat.srit.edu/infosys-sp',
      5, 0, 0, 'Covers dynamic programming, graphs, and time-complexity optimization.', 'Open', admin?.id
    );
    const s4 = insertSched.run(
      freshworks.id, 'Freshworks Full Stack & System Design Mock', 'System Design',
      'Vikram Selvam', 'Software Engineer, Freshworks',
      '2026-12-20', '11:00', '12:15', 'Online', 'https://meet.neopat.srit.edu/freshworks-sd',
      4, 0, 3, 'Prepare REST API design, database schema modeling, and caching tradeoffs.', 'Open', admin?.id
    );
    const s5 = insertSched.run(
      accenture.id, 'HR & Behavioral Communication Drill', 'HR',
      'Placement Cell Panel', 'HR Mentors',
      '2026-12-05', '09:30', '10:30', 'In-Person', 'TPO Interview Room 2',
      10, 1, 3, 'Completed mock HR round for 3rd year batch.', 'Completed', faculty?.id
    );

    if (y3) {
      db.prepare(`
        INSERT OR IGNORE INTO interview_bookings (schedule_id, student_id, status, student_notes, reminder_sent)
        VALUES (?, ?, 'Confirmed', 'Focusing on Zoho Round 2 & 3 problem solving.', 1)
      `).run(s1.lastInsertRowid, y3.id);

      const bPast = db.prepare(`
        INSERT OR IGNORE INTO interview_bookings (schedule_id, student_id, status, student_notes, reminder_sent)
        VALUES (?, ?, 'Completed', 'Practiced STAR method responses.', 1)
      `).run(s5.lastInsertRowid, y3.id);

      if (bPast.lastInsertRowid) {
        db.prepare(`
          INSERT OR IGNORE INTO interview_feedback (
            booking_id, reviewer_id, technical_score, communication_score,
            problem_solving_score, overall_rating, strengths, improvements, comments, recommendation
          ) VALUES (?, ?, 8, 9, 8, 8.3, ?, ?, ?, 'Ready')
        `).run(
          bPast.lastInsertRowid,
          faculty?.id || admin?.id,
          'Clear project explanation, structured STAR storytelling, confident tone.',
          'Quantify internship impact metrics earlier in your introduction.',
          'Very strong behavioral readiness. Keep practicing edge-case coding under time pressure.'
        );
      }
    }

    // 7. Alumni Profiles & Mentorship (Module 8)
    const insertAlumni = db.prepare(`
      INSERT OR IGNORE INTO alumni_profiles (
        user_id, name, email, department, graduation_year, company, job_title,
        location, experience_years, skills_json, bio, linkedin_url,
        placement_experience, success_story, is_available_for_mentorship, max_mentees
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 6)
    `);

    const alumniSeed = [
      [
        almArjun?.id, 'Arjun Krishnan', 'arjun.zoho@alumni.srit.edu',
        'Computer Science & Engineering (CSE)', 2022, 'Zoho Corporation', 'Member Technical Staff',
        'Chennai, Tamil Nadu', 4,
        JSON.stringify(['Java', 'C++', 'Data Structures', 'Algorithms', 'PostgreSQL', 'System Design']),
        'Building distributed backend services at Zoho. Happy to mentor SRIT juniors on DSA, Zoho Round 2/3 prep, and clean OOP design.',
        'https://linkedin.com/in/arjun-zoho-srit',
        'Cleared 4 rounds at Zoho on-campus: Round 1 focused on C pointer/recursion outputs; Round 2 had 5 medium DSA problems without STL shortcuts; Round 3 was building an in-memory console app (Taxi/Railway booking) using clean OOP.',
        'Transitioned from average competitive coder in 2nd year to cracking Zoho MTS by solving 300+ NeoPAT problems and building console OOP projects weekly.'
      ],
      [
        almKavya?.id, 'Kavya Sundaram', 'kavya.tcs@alumni.srit.edu',
        'Information Technology (IT)', 2023, 'TCS Digital', 'Systems Engineer (Cloud & Data)',
        'Bengaluru, Karnataka', 3,
        JSON.stringify(['Python', 'SQL', 'AWS', 'ETL', 'React.js', 'Data Analytics']),
        'Working in TCS Digital Cloud Transformation unit. Can help with TCS NQT Digital upgrade, SQL, Python, and resume reviews.',
        'https://linkedin.com/in/kavya-tcs-srit',
        'Upgraded from Ninja to TCS Digital through NQT Advanced Coding (2 problems in Python) followed by a 40-minute technical interview covering DBMS normalization, joins, and cloud fundamentals.',
        'Consistent mock tests on NeoPAT improved my aptitude speed by 40% and helped me clear TCS Digital in my first attempt.'
      ],
      [
        almRohan?.id, 'Rohan Venkatesh', 'rohan.infosys@alumni.srit.edu',
        'Computer Science & Engineering (CSE)', 2021, 'Infosys', 'Specialist Programmer (SP)',
        'Mysuru / Bengaluru', 5,
        JSON.stringify(['Java', 'Spring Boot', 'Microservices', 'DSA', 'Docker', 'Kubernetes']),
        'Part of Infosys SP core engineering group. Mentoring students aiming for InfyTQ / SP coding rounds and backend architecture.',
        'https://linkedin.com/in/rohan-infosys-srit',
        'Infosys SP online round featured 3 algorithmic problems (Greedy, DP on trees, Graph shortest path). Solving at least 2.5 problems cleanly secured a direct SP interview.',
        'Went from failing 2 mock drives in 6th semester to receiving the 9.5 LPA Infosys Specialist Programmer offer.'
      ],
      [
        almMeera?.id, 'Meera Narayanan', 'meera.aws@alumni.srit.edu',
        'Electronics & Communication (ECE)', 2022, 'Amazon Web Services (AWS)', 'Cloud Support Engineer',
        'Hyderabad, Telangana', 4,
        JSON.stringify(['AWS', 'Linux', 'Networking', 'Python', 'Docker', 'Terraform', 'Cybersecurity']),
        'ECE graduate who pivoted into Cloud & DevOps engineering at AWS. Love guiding students on Linux, networking, and cloud certifications.',
        'https://linkedin.com/in/meera-aws-srit',
        'AWS interviews heavily tested TCP/IP, DNS, HTTP internals, Linux troubleshooting, and Leadership Principles using real project examples.',
        'Proved that branch is no barrier—built 3 cloud automation labs in 3rd year and earned AWS Solutions Architect Associate before graduation.'
      ],
      [
        almVikram?.id, 'Vikram Selvam', 'vikram.freshworks@alumni.srit.edu',
        'Computer Science & Engineering (CSE)', 2024, 'Freshworks', 'Software Engineer (Full Stack)',
        'Chennai, Tamil Nadu', 2,
        JSON.stringify(['React.js', 'TypeScript', 'Node.js', 'Ruby on Rails', 'REST APIs', 'SQL']),
        'Recent 2024 graduate working on Freshworks CRM web platform. Open to reviewing full-stack GitHub portfolios and conducting mock interviews.',
        'https://linkedin.com/in/vikram-freshworks-srit',
        'Freshworks focused on live React & JS debugging, REST API design, and deep dive into my final-year full-stack project architecture.',
        'My internship and open-source React components on GitHub made my resume stand out during product company shortlisting.'
      ],
    ];
    for (const a of alumniSeed) {
      insertAlumni.run(...a);
    }

    const zohoAlumni = db.prepare('SELECT id FROM alumni_profiles WHERE email = ?').get('arjun.zoho@alumni.srit.edu');
    if (y3 && zohoAlumni) {
      const mReq = db.prepare(`
        INSERT INTO mentorship_requests (student_id, alumni_id, topic, message, target_company, status, alumni_response)
        VALUES (?, ?, ?, ?, 'Zoho Corporation', 'Accepted', ?)
      `).run(
        y3.id,
        zohoAlumni.id,
        'Zoho Round 3 Console Application Design Prep',
        'Hi Arjun! I am preparing for the upcoming Zoho Software Developer drive and would love guidance on structuring Round 3 OOP console applications.',
        'Happy to help, Murugan! Let us review your Java OOP patterns and practice a Taxi Booking design problem.'
      );
      if (mReq.lastInsertRowid) {
        db.prepare(`INSERT INTO mentorship_messages (mentorship_request_id, sender_id, message) VALUES (?, ?, ?)`)
          .run(mReq.lastInsertRowid, y3.id, 'Thank you! Should I avoid using external frameworks and stick to pure Java collections for Round 3?');
        db.prepare(`INSERT INTO mentorship_messages (mentorship_request_id, sender_id, message) VALUES (?, ?, ?)`)
          .run(mReq.lastInsertRowid, almArjun.id, 'Yes! Pure Java or C++ with clean classes (Controller, Service, Model) and zero memory leaks is exactly what Zoho panels look for.');
      }
    }

    // 8. Predefined Job Roles & Requirements (Module 9 - Skill Gap Analyzer)
    const insertRole = db.prepare(`
      INSERT OR IGNORE INTO job_roles (slug, title, category, description, avg_ctc, demand_level, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertReq = db.prepare(`
      INSERT OR IGNORE INTO job_requirements (
        job_role_id, skill_name, required_level, required_score, importance, weight,
        recommended_activity, recommended_project
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const jobRolesSeed = [
      {
        slug: 'python-developer',
        title: 'Python Developer',
        category: 'Backend & Automation',
        description: 'Builds scalable backend services, APIs, automation scripts, and data-driven applications using Python.',
        avg_ctc: '6.5 - 11 LPA',
        demand: 'High',
        reqs: [
          ['Python', 'Advanced', 85, 'core', 1.5, 'Complete Python Mastery & OOP Lab in Courses', 'Build a FastAPI Task & Auth Backend'],
          ['Data Structures', 'Intermediate', 75, 'core', 1.3, 'Solve 40 Python DSA problems in Open IDE', 'Implement Custom LRU Cache & Trie Library'],
          ['SQL', 'Intermediate', 75, 'core', 1.2, 'Finish DBMS & SQL Normalization Lab', 'Design Normalized Inventory Database with Analytics Queries'],
          ['REST APIs', 'Intermediate', 70, 'core', 1.1, 'Complete Backend API Engineering module', 'Build a Rate-Limited URL Shortener API'],
          ['Django / FastAPI', 'Intermediate', 70, 'core', 1.1, 'Build FastAPI endpoints in CodeX Lab', 'Develop a Multi-Tenant Student Placement Portal API'],
          ['Git & GitHub', 'Intermediate', 65, 'preferred', 0.9, 'Practice branching & PR workflow in Project Studio', 'Publish documented Python CLI package on GitHub'],
          ['Docker', 'Beginner', 55, 'preferred', 0.8, 'Complete Containerization basics in CodeX Lab', 'Containerize FastAPI + SQLite/Postgres app'],
        ],
      },
      {
        slug: 'java-developer',
        title: 'Java Developer',
        category: 'Enterprise Backend',
        description: 'Designs robust object-oriented enterprise backends and microservices using Java and Spring Boot.',
        avg_ctc: '7.0 - 12 LPA',
        demand: 'Very High',
        reqs: [
          ['Java', 'Advanced', 85, 'core', 1.5, 'Complete Java OOP & Collections track', 'Build Console Railway/Taxi Reservation Engine (Zoho Round 3 style)'],
          ['Spring Boot', 'Intermediate', 75, 'core', 1.3, 'Build REST Controllers & JPA Repositories', 'Develop Student Placement Microservice with JWT Auth'],
          ['Data Structures', 'Advanced', 80, 'core', 1.4, 'Clear DSA Arena Missions in CodeX Lab', 'Solve 50 Graph/Tree/DP challenges in Java'],
          ['SQL', 'Intermediate', 75, 'core', 1.2, 'Practice complex SQL Joins & Indexing', 'Build Relational Order & Billing Engine'],
          ['REST APIs', 'Intermediate', 75, 'core', 1.1, 'Design Swagger-documented REST services', 'Create Role-Based Campus Drive API'],
          ['Unit Testing (JUnit)', 'Beginner', 60, 'preferred', 0.9, 'Write JUnit 5 service tests', 'Achieve 80% test coverage on Spring Boot API'],
          ['Git & GitHub', 'Intermediate', 65, 'preferred', 0.8, 'Use feature-branch workflow', 'Maintain clean commit history on Java repo'],
        ],
      },
      {
        slug: 'full-stack-developer',
        title: 'Full Stack Developer',
        category: 'Web Engineering',
        description: 'Delivers end-to-end modern web applications spanning React frontends, Node/Java APIs, and relational databases.',
        avg_ctc: '7.5 - 14 LPA',
        demand: 'Very High',
        reqs: [
          ['JavaScript', 'Advanced', 80, 'core', 1.4, 'Complete Async JS & ES6+ Lab', 'Build Interactive Browser State Engine'],
          ['React.js', 'Advanced', 80, 'core', 1.4, 'Build component-driven dashboards in Full Stack Studio', 'Create Real-Time Placement Analytics SPA'],
          ['Node.js', 'Intermediate', 75, 'core', 1.3, 'Implement Express middleware & auth flows', 'Build Express + JWT REST API with File Uploads'],
          ['SQL', 'Intermediate', 75, 'core', 1.2, 'Design relational schemas with foreign keys', 'Build Multi-Table University Course Portal DB'],
          ['REST APIs', 'Intermediate', 75, 'core', 1.2, 'Complete API Integration & Validation module', 'Create Full-Stack Interview Scheduler App'],
          ['HTML & CSS', 'Intermediate', 70, 'core', 1.0, 'Practice responsive CSS Grid & Flexbox layouts', 'Build Accessible Responsive Dashboard UI'],
          ['Git & GitHub', 'Intermediate', 65, 'preferred', 0.9, 'Collaborate using Git branches & reviews', 'Deploy Full-Stack App with CI Workflow'],
          ['Docker', 'Beginner', 55, 'preferred', 0.8, 'Complete Cloud & DevOps container lab', 'Dockerize Frontend + Backend Stack'],
        ],
      },
      {
        slug: 'software-engineer',
        title: 'Software Engineer',
        category: 'Core Product Engineering',
        description: 'Solves complex algorithmic and system engineering problems for product-based software companies.',
        avg_ctc: '8.0 - 18 LPA',
        demand: 'Very High',
        reqs: [
          ['Data Structures', 'Advanced', 85, 'core', 1.5, 'Complete Medium/Hard DSA tracks in NeoPAT', 'Implement Graph & Tree Visualizer Toolkit'],
          ['Algorithms', 'Advanced', 80, 'core', 1.4, 'Practice Dynamic Programming & Greedy mocks', 'Build Competitive Programming Solution Benchmark'],
          ['Java', 'Intermediate', 75, 'core', 1.2, 'Strengthen OOP & Concurrency in Java', 'Design Thread-Safe In-Memory Cache'],
          ['SQL', 'Intermediate', 70, 'core', 1.1, 'Master Database Engineering CodeX station', 'Optimize Query Plans on 100k+ Row Dataset'],
          ['System Design', 'Intermediate', 70, 'core', 1.2, 'Complete System Design Lab in 3rd-Year CodeX', 'Architect Scalable Notification & Rate Limiter Design'],
          ['Operating Systems', 'Intermediate', 65, 'preferred', 0.9, 'Complete OS Control Lab simulations', 'Simulate CPU Scheduling & Memory Paging'],
          ['Git & GitHub', 'Intermediate', 65, 'preferred', 0.8, 'Maintain clean open-source portfolio', 'Contribute documented engineering utilities'],
        ],
      },
      {
        slug: 'data-analyst',
        title: 'Data Analyst',
        category: 'Data & Business Intelligence',
        description: 'Transforms raw operational data into actionable insights through SQL, Python, statistics, and dashboards.',
        avg_ctc: '5.5 - 10 LPA',
        demand: 'High',
        reqs: [
          ['SQL', 'Advanced', 85, 'core', 1.5, 'Complete SQL Window Functions & CTE Labs', 'Analyze Placement & Hiring Funnel Metrics in SQL'],
          ['Python', 'Intermediate', 75, 'core', 1.3, 'Complete Python Data Handling module', 'Automate Student Assessment Data Cleaning Pipeline'],
          ['Pandas & NumPy', 'Intermediate', 75, 'core', 1.3, 'Run Exploratory Data Analysis notebooks', 'Build Campus Placement Trend Analyzer'],
          ['Statistics', 'Intermediate', 75, 'core', 1.2, 'Complete Probability & Hypothesis Testing prep', 'Conduct A/B Test & Cohort Analysis Study'],
          ['Data Visualization', 'Intermediate', 70, 'core', 1.1, 'Practice Tableau / Power BI / Matplotlib charts', 'Create Executive Placement KPI Dashboard'],
          ['Excel', 'Intermediate', 70, 'preferred', 0.9, 'Build Pivot Tables & Lookup models', 'Design Automated Placement Tracker Workbook'],
        ],
      },
      {
        slug: 'ai-ml-engineer',
        title: 'AI/ML Engineer',
        category: 'Artificial Intelligence',
        description: 'Builds, trains, evaluates, and deploys machine learning and LLM-powered intelligent systems.',
        avg_ctc: '9.0 - 18 LPA',
        demand: 'Very High',
        reqs: [
          ['Python', 'Advanced', 85, 'core', 1.5, 'Master Python OOP & scientific computing', 'Build Modular ML Training Pipeline'],
          ['Pandas & NumPy', 'Advanced', 80, 'core', 1.3, 'Complete AI/ML Studio data preprocessing tasks', 'Build Feature Engineering & EDA Toolkit'],
          ['Machine Learning', 'Intermediate', 75, 'core', 1.4, 'Complete Career Studio AI/ML Pro Course', 'Train Student Placement Prediction & Risk Classifier'],
          ['Scikit-Learn', 'Intermediate', 75, 'core', 1.2, 'Practice model evaluation & cross-validation', 'Compare Regression & Ensemble Models on Benchmark Data'],
          ['Deep Learning / NLP', 'Intermediate', 65, 'preferred', 1.0, 'Explore neural networks & embeddings', 'Build Semantic Resume-Job Matching Engine'],
          ['SQL', 'Intermediate', 65, 'preferred', 0.9, 'Query feature stores with SQL', 'Build SQL-backed Experiment Tracking DB'],
          ['Docker', 'Beginner', 55, 'preferred', 0.8, 'Package FastAPI ML inference service', 'Deploy Containerized ML Prediction API'],
        ],
      },
      {
        slug: 'cybersecurity-analyst',
        title: 'Cybersecurity Analyst',
        category: 'Security & Infrastructure',
        description: 'Monitors, assesses, and hardens web applications, networks, and cloud workloads against security threats.',
        avg_ctc: '6.5 - 13 LPA',
        demand: 'High',
        reqs: [
          ['Network Security', 'Intermediate', 75, 'core', 1.4, 'Complete Cyber Defence & Network Command Labs', 'Analyze Packet Captures & Detect Port Scans'],
          ['Linux', 'Intermediate', 75, 'core', 1.3, 'Master Linux permissions & shell scripting', 'Write Automated Server Hardening Audit Script'],
          ['Web Security (OWASP)', 'Intermediate', 75, 'core', 1.4, 'Practice SQLi/XSS mitigation in CodeX Cyber Lab', 'Perform OWASP Top 10 Security Audit on Express App'],
          ['Python', 'Intermediate', 70, 'core', 1.1, 'Write security log parsers in Python', 'Build Log Anomaly & Brute-Force Detector'],
          ['SQL', 'Intermediate', 65, 'preferred', 0.9, 'Understand parameterized queries & DB roles', 'Audit RBAC & Injection Defenses'],
          ['Cloud Security', 'Beginner', 60, 'preferred', 0.9, 'Review IAM & least-privilege policies', 'Design Secure VPC & IAM Policy Blueprint'],
        ],
      },
      {
        slug: 'cloud-engineer',
        title: 'Cloud Engineer',
        category: 'Cloud & DevOps',
        description: 'Architects resilient cloud infrastructure, CI/CD automation, containers, and observability pipelines.',
        avg_ctc: '7.5 - 15 LPA',
        demand: 'Very High',
        reqs: [
          ['AWS', 'Intermediate', 75, 'core', 1.5, 'Complete Cloud DevOps Lab missions', 'Deploy Multi-Tier Web App on AWS EC2/RDS/S3'],
          ['Docker', 'Intermediate', 75, 'core', 1.4, 'Containerize backend & frontend services', 'Create Multi-Container Docker Compose Stack'],
          ['Linux', 'Intermediate', 75, 'core', 1.3, 'Complete OS Control & Shell Automation Labs', 'Automate Backup & Healthcheck Cron Scripts'],
          ['CI/CD Pipelines', 'Intermediate', 70, 'core', 1.2, 'Configure GitHub Actions build & test workflows', 'Build Automated Test + Container Build Pipeline'],
          ['Networking', 'Intermediate', 70, 'core', 1.1, 'Complete Network Command Lab scenarios', 'Configure Reverse Proxy, TLS & Load Balancing'],
          ['Python', 'Intermediate', 65, 'preferred', 0.9, 'Write cloud automation scripts', 'Build Infrastructure Health Monitor CLI'],
          ['Kubernetes', 'Beginner', 55, 'preferred', 0.8, 'Learn pod/service deployment manifests', 'Deploy Stateless API to Local Kubernetes Cluster'],
        ],
      },
    ];

    for (const r of jobRolesSeed) {
      const roleRes = insertRole.run(r.slug, r.title, r.category, r.description, r.avg_ctc, r.demand, admin?.id || null);
      const roleRow = db.prepare('SELECT id FROM job_roles WHERE slug = ?').get(r.slug);
      const roleId = roleRow?.id || roleRes.lastInsertRowid;
      for (const reqItem of r.reqs) {
        insertReq.run(roleId, ...reqItem);
      }
    }

    // 9. Initial Notifications & Weekly Digest (Module 10)
    const insertNotif = db.prepare(`
      INSERT INTO notifications (user_id, type, title, message, link_route, is_read)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    if (y3) {
      insertNotif.run(y3.id, 'placement_drive', 'New Placement Drive: Zoho Corporation (8.4 LPA)', 'Applications are open until 16 Dec 2026. Your CGPA (8.74) meets eligibility.', '/drives/d-1', 0);
      insertNotif.run(y3.id, 'mock_interview', 'Mock Interview Confirmed: Zoho Coding & Design Panel', 'Scheduled on 14 Dec 2026 at 10:00 AM with Arjun Krishnan.', '/interviews', 0);
      insertNotif.run(y3.id, 'mentorship', 'Arjun Krishnan (Zoho) accepted your mentorship request!', 'Check your Alumni Connect thread for guidance on Round 3 OOP design.', '/alumni', 0);
      insertNotif.run(y3.id, 'skill_reminder', 'Skill Gap Alert: Full Stack Developer Readiness at 68%', 'Strengthen Docker and React.js in CodeX Lab to boost match above 85%.', '/skill-gap', 1);
      insertNotif.run(y3.id, 'deadline', 'Application Deadline Soon: TCS Digital (7.0 LPA)', 'Submit your updated resume before 20 Dec 2026.', '/drives/d-2', 1);

      db.prepare(`
        INSERT INTO weekly_digests (user_id, week_start, week_end, summary_json)
        VALUES (?, '2026-12-03', '2026-12-10', ?)
      `).run(
        y3.id,
        JSON.stringify({
          headline: 'Strong momentum across placements and mock interviews this week!',
          profileCompletion: 91,
          upcomingInterviews: 1,
          completedInterviews: 1,
          activeMentorships: 1,
          applicationsCount: 1,
          topSkillMatchRole: 'Java Developer',
          topSkillMatchPct: 79,
          highlights: [
            'Shortlisted for Zoho Corporation Software Developer drive',
            'Confirmed mock interview with Zoho alumni panel on 14 Dec 2026',
            'Received 8.3/10 rating in HR & Behavioral Communication Drill',
          ],
          actionItems: [
            'Practice 2 console OOP problems before your Zoho mock interview',
            'Run Skill Gap Analyzer for Full Stack Developer & complete Docker lab',
            'Apply to TCS Digital & Infosys SP drives before deadlines',
          ],
        })
      );
    }

    if (y4) {
      insertNotif.run(y4.id, 'placement_drive', 'Final-Year Placement Drive: Infosys SP & DSE (9.5 LPA)', 'Eligible based on your 9.02 CGPA.', '/drives/d-3', 0);
      insertNotif.run(y4.id, 'interview', 'Book a System Design Mock Interview', 'Freshworks alumni panel slots are now open.', '/interviews', 0);
    }
    if (y1) {
      insertNotif.run(y1.id, 'learning_activity', 'New Code Adventure & Python Fundamentals Labs Available', 'Keep your 1st-year coding streak active!', '/code-adventure', 0);
    }
    if (y2) {
      insertNotif.run(y2.id, 'learning_activity', 'CodeX Lab DSA Arena Missions Unlocked', 'Complete Mission 04 to boost your Data Structures proficiency.', '/codex-lab', 0);
    }
    if (faculty) {
      insertNotif.run(faculty.id, 'interview', '1 Student Confirmed for Zoho Mock Coding Panel', 'MURUGAN (19112022) booked a slot for 14 Dec 2026.', '/interviews', 0);
    }
    if (admin) {
      insertNotif.run(admin.id, 'system', 'Weekly Placement & Readiness Digest Ready', '4 active placement drives and 5 open interview schedules are live.', '/admin', 0);
    }
  });

  tx();
  ensureItpRbacAndFeaturesSeeded(db);
  return { seeded: true, message: 'Database seeded successfully.' };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  initDb()
    .then(() => seedDatabase({ force: true }))
    .then((res) => {
      console.log('[DB]', res.message);
      closeDb();
    })
    .catch((err) => {
      console.error('[DB] Seed failed:', err);
      process.exit(1);
    });
}
