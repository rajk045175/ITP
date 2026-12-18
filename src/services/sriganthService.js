// Client-side localStorage-persisted service for Sriganth's PlaceMate modules
// (Logbook, Doubt Forum, Alumni Referrals, Live Drive Tracker, Company CRM, Rejection Feedback, Chatbot, Reports & Admin)

const STORAGE_KEY = 'neopat_placemate_suite_v1';

function isoDaysOffset(days) {
  return new Date(Date.now() + days * 86400000).toISOString();
}

function dateDaysOffset(days) {
  return isoDaysOffset(days).slice(0, 10);
}

function createInitialStore() {
  return {
    logbook: [
      {
        id: 1,
        student_name: 'MURUGAN',
        roll_number: '19112022',
        company: 'Zoho Corporation',
        entry_date: dateDaysOffset(-3),
        period_type: 'Weekly',
        tasks_done: 'Built REST endpoints for candidate tracking and wrote integration unit tests.',
        skills_used: ['Java', 'SQL', 'REST APIs'],
        hours_worked: 38,
        learnings: 'Learned query indexing optimization and clean API error handling.',
        attachment_name: 'Week4_Zoho_Report.pdf',
        status: 'Approved',
        comments: [
          { id: 1, author_name: 'Dr. Priya Nair', comment: 'Great technical depth and clear weekly reflection.', created_at: isoDaysOffset(-2) },
        ],
      },
      {
        id: 2,
        student_name: 'MURUGAN',
        roll_number: '19112022',
        company: 'Zoho Corporation',
        entry_date: dateDaysOffset(-1),
        period_type: 'Weekly',
        tasks_done: 'Implemented pagination and CSV export for placement analytics dashboard.',
        skills_used: ['React', 'JavaScript', 'CSS'],
        hours_worked: 36,
        learnings: 'Improved component memoization and accessibility attributes.',
        attachment_name: 'Week5_UI_Summary.pdf',
        status: 'Pending',
        comments: [],
      },
    ],
    forumPosts: [
      {
        id: 1,
        author_name: 'MURUGAN',
        author_role: 'student',
        title: 'How to optimize dynamic programming space complexity in Zoho Round 3?',
        body: 'I often get TLE or memory limits on 2D DP grid problems. When can we safely reduce 2D DP to 1D rolling arrays?',
        tags: ['DSA', 'Dynamic Programming', 'Zoho'],
        is_pinned: true,
        is_locked: false,
        is_flagged: false,
        upvotes_count: 14,
        answers: [
          {
            id: 1,
            author_name: 'Arjun Krishnan',
            author_role: 'alumni',
            body: 'Whenever dp[i][j] only depends on dp[i-1][...] and dp[i][j-1], you can compress the row dimension to a 1D array of size cols.',
            is_accepted: true,
            upvotes_count: 9,
          },
        ],
      },
      {
        id: 2,
        author_name: 'DIVYA B',
        author_role: 'student',
        title: 'Best way to structure STAR answers for TCS Digital HR round?',
        body: 'What kind of project conflict or deadline examples do interviewers expect from freshers?',
        tags: ['HR', 'TCS Digital', 'Communication'],
        is_pinned: false,
        is_locked: false,
        is_flagged: false,
        upvotes_count: 8,
        answers: [
          {
            id: 2,
            author_name: 'Dr. Priya Nair',
            author_role: 'faculty',
            body: 'Keep Situation and Task to 20%, Action to 50% (focus on what YOU built/debugged), and Result with concrete metrics.',
            is_accepted: false,
            upvotes_count: 5,
          },
        ],
      },
    ],
    referrals: [
      {
        id: 1,
        author_name: 'Arjun Krishnan',
        author_role: 'alumni',
        company_name: 'Zoho Corporation',
        role_title: 'Software Developer (2026/2027 Batch)',
        description: 'Looking for strong problem solvers in Java/C++ with clean project portfolios.',
        eligibility: 'CGPA >= 7.5, 0 Standing Arrears, CSE/IT/ECE',
        target_batches: [2026, 2027],
        apply_link: 'https://careers.zoho.com',
        contact_info: 'arjun.zoho@alumni.srit.edu',
        deadline: dateDaysOffset(14),
        interests: [],
      },
      {
        id: 2,
        author_name: 'Vikram Selvam',
        author_role: 'alumni',
        company_name: 'Freshworks',
        role_title: 'Frontend Engineering Intern',
        description: 'React + TypeScript product team internship with PPO conversion opportunity.',
        eligibility: 'CGPA >= 7.0, Strong React & JS fundamentals',
        target_batches: [2027],
        apply_link: 'https://freshworks.com/company/careers',
        contact_info: 'vikram.freshworks@alumni.srit.edu',
        deadline: dateDaysOffset(20),
        interests: [],
      },
    ],
    companies: [
      {
        id: 1,
        name: 'Zoho Corporation',
        industry: 'SaaS & Cloud Products',
        location: 'Chennai',
        relationship_status: 'Active Partner',
        mou_status: 'Signed (Valid till 2028)',
        notes: 'Prefers strong C/Java/DSA fundamentals and live coding.',
        avg_package_lpa: 8.4,
        highest_package_lpa: 12.0,
        total_visits: 6,
        total_offers_made: 42,
        total_offers_accepted: 39,
        next_followup_date: dateDaysOffset(10),
        contacts: [{ id: 1, name: 'Suresh Menon', designation: 'Campus Hiring Lead', email: 'campus@zohocorp.com', phone: '+91 98400 12345' }],
        interactions: [{ id: 1, interaction_type: 'Campus Drive', summary: 'Confirmed Jan 2027 technical hiring drive for CSE/IT/ECE.', interaction_date: dateDaysOffset(-5), offers_count: 14, academic_year: '2026-27' }],
      },
      {
        id: 2,
        name: 'TCS Digital',
        industry: 'Enterprise IT & Consulting',
        location: 'Chennai / Bengaluru',
        relationship_status: 'Active Partner',
        mou_status: 'Signed (Valid till 2027)',
        notes: 'Conducts NQT + Digital coding + Technical/HR interview.',
        avg_package_lpa: 7.0,
        highest_package_lpa: 9.0,
        total_visits: 8,
        total_offers_made: 68,
        total_offers_accepted: 61,
        next_followup_date: dateDaysOffset(18),
        contacts: [{ id: 2, name: 'Anitha Krishnan', designation: 'Academic Relationship Manager', email: 'anitha.k@tcs.com', phone: '+91 98400 54321' }],
        interactions: [{ id: 2, interaction_type: 'Pre-Placement Talk', summary: 'Scheduled Digital & Prime readiness orientation.', interaction_date: dateDaysOffset(-10), offers_count: 22, academic_year: '2026-27' }],
      },
      {
        id: 3,
        name: 'Freshworks',
        industry: 'CRM & SaaS',
        location: 'Chennai',
        relationship_status: 'Warm Lead',
        mou_status: 'In Review',
        notes: 'High bar for web engineering & system design.',
        avg_package_lpa: 11.5,
        highest_package_lpa: 15.0,
        total_visits: 3,
        total_offers_made: 14,
        total_offers_accepted: 12,
        next_followup_date: dateDaysOffset(7),
        contacts: [{ id: 3, name: 'Deepak Rao', designation: 'University Recruiter', email: 'university@freshworks.com', phone: '+91 98400 99887' }],
        interactions: [],
      },
    ],
    drives: [
      {
        id: 1,
        company_name: 'Zoho Corporation',
        title: 'Zoho Campus Drive 2026–27',
        role_title: 'Member Technical Staff',
        ctc_lpa: 8.4,
        eligibility_cgpa: 7.5,
        eligible_departments: ['CSE', 'IT', 'ECE'],
        drive_date: dateDaysOffset(12),
        venue: 'Main Auditorium & Coding Lab 1',
        status: 'Live',
        rounds: [
          { id: 101, round_number: 1, name: 'Aptitude & C/Java Output', round_type: 'Online Test', status: 'Completed' },
          { id: 102, round_number: 2, name: 'Basic Coding (5 Problems)', round_type: 'Coding', status: 'In Progress' },
          { id: 103, round_number: 3, name: 'Advanced Application Design', round_type: 'System Coding', status: 'Upcoming' },
          { id: 104, round_number: 4, name: 'Technical & HR Interview', round_type: 'Interview', status: 'Upcoming' },
        ],
        candidates: [
          { id: 1, student_name: 'MURUGAN', roll_number: '19112022', department: 'CSE', cgpa: 8.4, current_round_name: 'Basic Coding (5 Problems)', status: 'Shortlisted', remarks: 'Cleared Round 1 with 92%' },
          { id: 2, student_name: 'DIVYA B', roll_number: '22110409', department: 'CSE', cgpa: 9.1, current_round_name: 'Basic Coding (5 Problems)', status: 'Shortlisted', remarks: 'Top 5 in Round 1' },
        ],
        announcements: [
          { id: 1, message: 'Round 2 coding starts at 10:30 AM in Coding Lab 1. Bring student ID.', created_at: isoDaysOffset(0) },
        ],
      },
      {
        id: 2,
        company_name: 'TCS Digital',
        title: 'TCS Digital & Prime Hiring',
        role_title: 'Systems Engineer — Digital',
        ctc_lpa: 7.0,
        eligibility_cgpa: 7.0,
        eligible_departments: ['CSE', 'IT', 'ECE', 'EEE'],
        drive_date: dateDaysOffset(22),
        venue: 'Placement Block Seminar Hall',
        status: 'Upcoming',
        rounds: [
          { id: 201, round_number: 1, name: 'TCS NQT Cognitive & Coding', round_type: 'Online Test', status: 'Upcoming' },
          { id: 202, round_number: 2, name: 'Technical + Managerial + HR', round_type: 'Interview', status: 'Upcoming' },
        ],
        candidates: [],
        announcements: [
          { id: 2, message: 'Registrations open! Ensure NQT hall ticket is uploaded.', created_at: isoDaysOffset(-1) },
        ],
      },
    ],
    rejections: [
      {
        id: 1,
        student_name: 'MURUGAN',
        company_name: 'Freshworks',
        role_title: 'Software Engineer Intern',
        round_failed: 'Round 2 — Live DSA & API Design',
        rejection_date: dateDaysOffset(-15),
        self_reflection: 'Got stuck optimizing the sliding-window edge case under time pressure and ran out of time for unit test cases.',
        skill_gaps: ['Sliding Window', 'Time Management', 'Edge Case Testing'],
        officer_feedback: 'Strong fundamentals! Practice 3 timed 45-minute mock coding rounds and narrate your approach before coding.',
        ai_suggestions: 'Focus on two-pointer/sliding window patterns in Practice & Track and book a Freshworks mock interview.',
      },
    ],
    chatMessages: [
      {
        id: 1,
        role: 'assistant',
        content: 'Hello! I am PlaceMate AI Assistant. Ask me about upcoming placement drives, CGPA eligibility, resume ATS tips, DSA preparation, or interview strategies.',
      },
    ],
    reports: [
      {
        id: 1,
        report_type: 'Department Placement Readiness Summary',
        period_label: 'Q4 2026',
        academic_year: '2026–27',
        generated_by_name: 'Placement Cell Admin',
        created_at: isoDaysOffset(-2),
        summary_data: { totalStudents: 240, eligibleStudents: 198, offersMade: 124, avgPackageLpa: 7.8 },
      },
    ],
    auditLogs: [
      { id: 1, action: 'Published Live Drive: Zoho Campus Drive 2026–27', entity_type: 'Drive', created_at: isoDaysOffset(-1) },
      { id: 2, action: 'Approved Weekly Logbook Entry #1 for MURUGAN', entity_type: 'Logbook', created_at: isoDaysOffset(-2) },
    ],
    settings: [
      { key: 'min_eligibility_cgpa', value: '6.5', description: 'Default minimum CGPA for campus drive registration' },
      { key: 'allow_dream_offer_upgrade', value: 'true', description: 'Allow placed students to apply for 2x CTC dream offers' },
      { key: 'digest_auto_send', value: 'true', description: 'Send weekly placement digest every Sunday' },
    ],
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialStore();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialStore();
  }
}

function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

export const sriganthService = {
  // Logbook
  getLogbookEntries() {
    return loadStore().logbook;
  },
  addLogbookEntry(entry) {
    const store = loadStore();
    const item = {
      id: Date.now(),
      status: 'Pending',
      comments: [],
      ...entry,
      skills_used: Array.isArray(entry.skills_used)
        ? entry.skills_used
        : String(entry.skills_used || '').split(',').map((s) => s.trim()).filter(Boolean),
    };
    store.logbook.unshift(item);
    saveStore(store);
    return item;
  },
  reviewLogbookEntry(id, status, comment, reviewerName) {
    const store = loadStore();
    store.logbook = store.logbook.map((item) => {
      if (item.id !== id) return item;
      const comments = comment
        ? [...(item.comments || []), { id: Date.now(), author_name: reviewerName || 'Faculty Mentor', comment, created_at: new Date().toISOString() }]
        : item.comments;
      return { ...item, status, comments };
    });
    saveStore(store);
    return store.logbook;
  },

  // Doubt Forum
  getForumPosts() {
    return loadStore().forumPosts;
  },
  createForumPost(post) {
    const store = loadStore();
    const item = {
      id: Date.now(),
      is_pinned: false,
      is_locked: false,
      is_flagged: false,
      upvotes_count: 1,
      answers: [],
      ...post,
      tags: Array.isArray(post.tags)
        ? post.tags
        : String(post.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
    };
    store.forumPosts.unshift(item);
    saveStore(store);
    return item;
  },
  upvoteForumPost(id) {
    const store = loadStore();
    store.forumPosts = store.forumPosts.map((p) => (p.id === id ? { ...p, upvotes_count: (p.upvotes_count || 0) + 1 } : p));
    saveStore(store);
    return store.forumPosts;
  },
  addForumAnswer(postId, answer) {
    const store = loadStore();
    store.forumPosts = store.forumPosts.map((p) =>
      p.id === postId
        ? { ...p, answers: [...(p.answers || []), { id: Date.now(), is_accepted: false, upvotes_count: 0, ...answer }] }
        : p
    );
    saveStore(store);
    return store.forumPosts;
  },
  acceptForumAnswer(postId, answerId) {
    const store = loadStore();
    store.forumPosts = store.forumPosts.map((p) =>
      p.id === postId
        ? { ...p, answers: p.answers.map((a) => ({ ...a, is_accepted: a.id === answerId })) }
        : p
    );
    saveStore(store);
    return store.forumPosts;
  },

  // Alumni Referrals
  getReferrals() {
    return loadStore().referrals;
  },
  createReferral(ref) {
    const store = loadStore();
    const item = {
      id: Date.now(),
      interests: [],
      target_batches: [2026, 2027],
      ...ref,
    };
    store.referrals.unshift(item);
    saveStore(store);
    return item;
  },
  applyReferral(id, studentName) {
    const store = loadStore();
    store.referrals = store.referrals.map((r) => {
      if (r.id !== id) return r;
      const exists = (r.interests || []).some((i) => i.student_name === studentName);
      if (exists) return r;
      return { ...r, interests: [...(r.interests || []), { student_name: studentName, status: 'Applied' }] };
    });
    saveStore(store);
    return store.referrals;
  },

  // Company CRM
  getCompanies() {
    return loadStore().companies;
  },
  createCompany(comp) {
    const store = loadStore();
    const item = {
      id: Date.now(),
      total_visits: 1,
      total_offers_made: 0,
      total_offers_accepted: 0,
      contacts: [],
      interactions: [],
      ...comp,
    };
    store.companies.unshift(item);
    saveStore(store);
    return item;
  },
  addCompanyInteraction(companyId, interaction) {
    const store = loadStore();
    store.companies = store.companies.map((c) =>
      c.id === companyId
        ? { ...c, interactions: [{ id: Date.now(), ...interaction }, ...(c.interactions || [])] }
        : c
    );
    saveStore(store);
    return store.companies;
  },

  // Live Drive Tracker
  getDrives() {
    return loadStore().drives;
  },
  registerForDrive(driveId, candidate) {
    const store = loadStore();
    store.drives = store.drives.map((d) => {
      if (d.id !== driveId) return d;
      const already = (d.candidates || []).some((c) => c.student_name === candidate.student_name);
      if (already) return d;
      const firstRound = d.rounds?.[0]?.name || 'Registered';
      return {
        ...d,
        candidates: [
          ...(d.candidates || []),
          { id: Date.now(), current_round_name: firstRound, status: 'Registered', remarks: 'Registered via Live Drive Tracker', ...candidate },
        ],
      };
    });
    saveStore(store);
    return store.drives;
  },
  advanceRound(driveId, roundId) {
    const store = loadStore();
    store.drives = store.drives.map((d) => {
      if (d.id !== driveId) return d;
      return {
        ...d,
        rounds: d.rounds.map((r) =>
          r.id === roundId
            ? { ...r, status: r.status === 'Upcoming' ? 'In Progress' : 'Completed' }
            : r
        ),
      };
    });
    saveStore(store);
    return store.drives;
  },
  postDriveAnnouncement(driveId, message) {
    const store = loadStore();
    store.drives = store.drives.map((d) =>
      d.id === driveId
        ? { ...d, announcements: [{ id: Date.now(), message, created_at: new Date().toISOString() }, ...(d.announcements || [])] }
        : d
    );
    saveStore(store);
    return store.drives;
  },

  // Rejection Feedback
  getRejections() {
    return loadStore().rejections;
  },
  addRejection(entry) {
    const store = loadStore();
    const gaps = Array.isArray(entry.skill_gaps)
      ? entry.skill_gaps
      : String(entry.skill_gaps || '').split(',').map((s) => s.trim()).filter(Boolean);
    const item = {
      id: Date.now(),
      officer_feedback: '',
      ai_suggestions: `Recommended: Practice ${gaps[0] || 'core DSA'} timed drills and book a mock interview before the next drive.`,
      ...entry,
      skill_gaps: gaps,
    };
    store.rejections.unshift(item);
    saveStore(store);
    return item;
  },
  addRejectionFeedback(id, feedback) {
    const store = loadStore();
    store.rejections = store.rejections.map((r) =>
      r.id === id ? { ...r, officer_feedback: feedback } : r
    );
    saveStore(store);
    return store.rejections;
  },

  // Chatbot
  getChatMessages() {
    return loadStore().chatMessages;
  },
  sendChatMessage(content) {
    const store = loadStore();
    const userMsg = { id: Date.now(), role: 'user', content };
    const q = content.toLowerCase();
    let reply = 'I can help with placement drives, resume ATS optimization, DSA practice, mock interviews, and internship logbooks. Try asking about Zoho prep, CGPA eligibility, or ATS score tips!';
    if (q.includes('zoho') || q.includes('drive')) {
      reply = 'Zoho Campus Drive 2026–27 (8.4 LPA) is currently Live! Focus on C/Java pointer & output questions for Round 1, clean modular coding without shortcuts for Round 2, and application design for Round 3.';
    } else if (q.includes('resume') || q.includes('ats')) {
      reply = 'Use the Resume & ATS Checker under Placement Tools to upload your PDF/DOCX resume against a target job description. Aim for 75%+ keyword alignment and quantified project metrics.';
    } else if (q.includes('interview') || q.includes('mock')) {
      reply = 'You can book a live 1-on-1 Mock Interview with alumni or faculty in the Interview Booking module, or practice group discussions in GD & Communication Practice.';
    } else if (q.includes('cgpa') || q.includes('eligib')) {
      reply = 'Open Eligibility Matcher to check your real-time eligibility across all active companies based on your CGPA, standing arrears, and skill match.';
    }
    const botMsg = { id: Date.now() + 1, role: 'assistant', content: reply };
    store.chatMessages = [...store.chatMessages, userMsg, botMsg];
    saveStore(store);
    return store.chatMessages;
  },
  clearChat() {
    const store = loadStore();
    store.chatMessages = createInitialStore().chatMessages;
    saveStore(store);
    return store.chatMessages;
  },

  // Reports & Admin
  getReports() {
    return loadStore().reports;
  },
  generateReport(report_type, period_label, generated_by_name) {
    const store = loadStore();
    const item = {
      id: Date.now(),
      report_type,
      period_label,
      academic_year: '2026–27',
      generated_by_name: generated_by_name || 'Placement Cell Admin',
      created_at: new Date().toISOString(),
      summary_data: {
        totalDrives: store.drives.length,
        totalCompanies: store.companies.length,
        logbookEntries: store.logbook.length,
        referralsActive: store.referrals.length,
      },
    };
    store.reports.unshift(item);
    store.auditLogs.unshift({ id: Date.now() + 1, action: `Generated report: ${report_type}`, entity_type: 'Report', created_at: new Date().toISOString() });
    saveStore(store);
    return store.reports;
  },
  getAdminData() {
    const store = loadStore();
    return { settings: store.settings, auditLogs: store.auditLogs };
  },
  updateSetting(key, value) {
    const store = loadStore();
    store.settings = store.settings.map((s) => (s.key === key ? { ...s, value } : s));
    store.auditLogs.unshift({ id: Date.now(), action: `Updated setting ${key} = ${value}`, entity_type: 'Setting', created_at: new Date().toISOString() });
    saveStore(store);
    return { settings: store.settings, auditLogs: store.auditLogs };
  },
};
