// Centralized Year-Wise Personalization Configuration for NeoPAT
// Defines the 4 academic stages, dynamic sidebar navigation, route permissions,
// welcome copy, and personalized feature sets.

export const ACADEMIC_YEAR_OPTIONS = [
  {
    year: 1,
    optionLabel: 'First Year',
    shortLabel: '1st Year',
    stageTitle: 'LEARN & EXPLORE',
    subtitle: 'Foundation Stage',
    welcomeMessage:
      'Welcome to NeoPAT! Start your learning journey and build strong foundations.',
    description:
      'Build programming fundamentals, aptitude fluency, communication confidence, and hackathon habits.',
    accentColor: '#2563eb',
    accentBg: '#eff6ff',
    badgeText: '1st Year • Learn & Explore',
  },
  {
    year: 2,
    optionLabel: 'Second Year',
    shortLabel: '2nd Year',
    stageTitle: 'PRACTISE & DEVELOP',
    subtitle: 'Skill Development Stage',
    welcomeMessage:
      'Develop your technical skills, build projects and improve your career profile.',
    description:
      'Master DSA, track skill gaps, build your first ATS-ready resume, complete mock tests, and connect with alumni.',
    accentColor: '#7c3aed',
    accentBg: '#f5f3ff',
    badgeText: '2nd Year • Practise & Develop',
  },
  {
    year: 3,
    optionLabel: 'Third Year',
    shortLabel: '3rd Year',
    stageTitle: 'PREPARE FOR COMPANIES',
    subtitle: 'Career Preparation Stage',
    welcomeMessage:
      'Prepare strategically for company placements and become interview-ready.',
    description:
      'Target specific companies, match eligibility, sharpen mock & HR interviews, practice GD, and secure internships.',
    accentColor: '#0284c7',
    accentBg: '#e0f2fe',
    badgeText: '3rd Year • Prepare for Companies',
  },
  {
    year: 4,
    optionLabel: 'Fourth Year',
    shortLabel: '4th Year',
    stageTitle: 'ATTEND INTERVIEWS & GET PLACED',
    subtitle: 'Placement Stage',
    welcomeMessage:
      'Your placement journey is here. Track opportunities, attend interviews and secure your dream job.',
    description:
      'Track live drives, book interviews, analyze rejections, compare offers, leverage alumni referrals, and get placed.',
    accentColor: '#059669',
    accentBg: '#ecfdf5',
    badgeText: '4th Year • Attend Interviews & Get Placed',
  },
];

export function getYearStageMeta(academicYear) {
  const yr = Math.min(4, Math.max(1, Number(academicYear) || 1));
  return ACADEMIC_YEAR_OPTIONS.find((item) => item.year === yr) || ACADEMIC_YEAR_OPTIONS[0];
}

// Dynamic Sidebar Navigation strictly tailored to each academic year.
// Icon keys are resolved in Sidebar.jsx via lucide-react.
export const YEAR_SIDEBAR_NAV = {
  1: [
    { id: 'Dashboard', label: 'Dashboard', route: '/dashboard', icon: 'LayoutGrid' },
    { id: 'Programming', label: 'Programming', route: '/courses/fundamentals', icon: 'Code2' },
    { id: 'Aptitude', label: 'Aptitude', route: '/aptitude', icon: 'Brain' },
    { id: 'Communication', label: 'Communication', route: '/communication', icon: 'MessageSquare' },
    { id: 'Daily Tasks', label: 'Daily Tasks', route: '/gamification', icon: 'Trophy', visKey: 'gamification' },
    { id: 'Hackathons', label: 'Hackathons', route: '/hackathons', icon: 'CalendarDays' },
    { id: 'Certificates', label: 'Certificates', route: '/placement-tools/certificate-vault', icon: 'Award' },
    { id: 'Community', label: 'Community', route: '/forum', icon: 'MessageCircleQuestion' },
  ],
  2: [
    { id: 'Dashboard', label: 'Dashboard', route: '/dashboard', icon: 'LayoutGrid' },
    { id: 'DSA', label: 'DSA', route: '/dsa-practice', icon: 'Code2' },
    { id: 'Skill Gap', label: 'Skill Gap', route: '/skill-gap', icon: 'Sparkles' },
    { id: 'Readiness Score', label: 'Readiness Score', route: '/readiness', icon: 'Target', visKey: 'readinessScore' },
    { id: 'Resume Builder', label: 'Resume Builder', route: '/resume-builder', icon: 'FileText' },
    { id: 'ATS Checker', label: 'ATS Checker', route: '/placement-tools/resume-ats', icon: 'FileCheck' },
    { id: 'Mock Tests', label: 'Mock Tests', route: '/practice-tracker', icon: 'ClipboardCheck', visKey: 'practiceTracker' },
    { id: 'Projects', label: 'Projects', route: '/placement-tools/projects', icon: 'FolderKanban' },
    { id: 'Certifications', label: 'Certifications', route: '/placement-tools/certificate-vault', icon: 'Award' },
    { id: 'Internships', label: 'Internships', route: '/internships', icon: 'Briefcase' },
    { id: 'Alumni', label: 'Alumni', route: '/alumni', icon: 'Users' },
  ],
  3: [
    { id: 'Dashboard', label: 'Dashboard', route: '/dashboard', icon: 'LayoutGrid' },
    { id: 'Company Preparation', label: 'Company Prep', route: '/company-prep', icon: 'Briefcase', visKey: 'companyPrepHub' },
    { id: 'Eligibility Matcher', label: 'Eligibility Matcher', route: '/eligibility', icon: 'Building2', visKey: 'eligibilityMatcher' },
    { id: 'Skill Gap', label: 'Skill Gap', route: '/skill-gap', icon: 'Sparkles' },
    { id: 'Readiness Score', label: 'Readiness Score', route: '/readiness', icon: 'Target', visKey: 'readinessScore' },
    { id: 'Resume Builder', label: 'Resume Builder', route: '/resume-builder', icon: 'FileText' },
    { id: 'Resume ATS', label: 'Resume ATS', route: '/placement-tools/resume-ats', icon: 'FileCheck' },
    { id: 'Mock Interviews', label: 'Mock Interviews', route: '/practice-tracker', icon: 'ClipboardCheck', visKey: 'practiceTracker' },
    { id: 'GD Practice', label: 'GD Practice', route: '/placement-tools/gd-practice', icon: 'Mic' },
    { id: 'Internships', label: 'Internships', route: '/internships', icon: 'BookOpen' },
    { id: 'Interview Booking', label: 'Interview Booking', route: '/interviews', icon: 'CalendarCheck' },
    { id: 'Company Alerts', label: 'Company Alerts', route: '/notifications', icon: 'Bell' },
    { id: 'Placement Chatbot', label: 'AI Chatbot', route: '/chatbot', icon: 'Bot' },
    { id: 'Alumni Referrals', label: 'Alumni Referrals', route: '/referrals', icon: 'Share2' },
  ],
  4: [
    { id: 'Dashboard', label: 'Dashboard', route: '/dashboard', icon: 'LayoutGrid' },
    { id: 'Live Drives', label: 'Live Drives', route: '/live-drives', icon: 'Radio' },
    { id: 'Eligibility Matcher', label: 'Eligibility Matcher', route: '/eligibility', icon: 'Building2', visKey: 'eligibilityMatcher' },
    { id: 'Company Prep', label: 'Company Prep', route: '/company-prep', icon: 'Briefcase', visKey: 'companyPrepHub' },
    { id: 'Readiness Score', label: 'Readiness Score', route: '/readiness', icon: 'Target', visKey: 'readinessScore' },
    { id: 'Resume & ATS', label: 'Resume & ATS', route: '/placement-tools/resume-ats', icon: 'FileCheck' },
    { id: 'Mock Interviews', label: 'Mock Interviews', route: '/practice-tracker', icon: 'ClipboardCheck', visKey: 'practiceTracker' },
    { id: 'Interview Booking', label: 'Interview Booking', route: '/interviews', icon: 'CalendarCheck' },
    { id: 'Applications', label: 'Applications', route: '/applications', icon: 'Layers' },
    { id: 'Rejection Insights', label: 'Rejection Insights', route: '/placement-tools/rejection-insights', icon: 'TrendingDown' },
    { id: 'Offer Comparison', label: 'Offer Comparison', route: '/placement-tools/offer-comparison', icon: 'Scale' },
    { id: 'Alumni Referrals', label: 'Alumni Referrals', route: '/referrals', icon: 'Share2' },
    { id: 'Smart Alerts', label: 'Smart Alerts', route: '/notifications', icon: 'Bell' },
    { id: 'Placement Cell', label: 'Placement Cell', route: '/placement-cell', icon: 'ShieldCheck' },
  ],
};

// Routes allowed per academic year (in addition to common routes shared by all students)
const COMMON_STUDENT_PREFIXES = [
  '/dashboard',
  '/profile',
  '/notifications',
  '/ide',
  '/courses',
  '/labs',
  '/certificates',
  '/leaderboard',
  '/forum',
  '/roadmap',
];

const YEAR_SPECIFIC_PREFIXES = {
  1: [
    '/aptitude',
    '/communication',
    '/gamification',
    '/hackathons',
    '/placement-tools/certificate-vault',
    '/code-adventure',
    '/interactive-coding-lab',
    '/logic-debugging-lab',
    '/digital-logic-lab',
    '/predict-output',
    '/coding-playground',
  ],
  2: [
    '/dsa-practice',
    '/skill-gap',
    '/readiness',
    '/resume-builder',
    '/placement-tools/resume-ats',
    '/practice-tracker',
    '/placement-tools/projects',
    '/placement-tools/certificate-vault',
    '/internships',
    '/alumni',
    '/codex-lab',
    '/project-studio',
    '/logic-debugging-lab',
    '/professional-courses',
  ],
  3: [
    '/company-prep',
    '/eligibility',
    '/skill-gap',
    '/readiness',
    '/resume-builder',
    '/placement-tools/resume-ats',
    '/practice-tracker',
    '/placement-tools/gd-practice',
    '/internships',
    '/logbook',
    '/interviews',
    '/chatbot',
    '/referrals',
    '/alumni',
    '/drives',
    '/tests',
    '/career-studio',
    '/codex-lab',
    '/companies',
    '/professional-courses',
    '/placement-tools/projects',
    '/placement-tools/certificate-vault',
  ],
  4: [
    '/live-drives',
    '/drives',
    '/eligibility',
    '/company-prep',
    '/readiness',
    '/resume-builder',
    '/placement-tools/resume-ats',
    '/practice-tracker',
    '/interviews',
    '/applications',
    '/placement-tools/rejection-insights',
    '/rejection-feedback',
    '/placement-tools/offer-comparison',
    '/referrals',
    '/alumni',
    '/placement-cell',
    '/techdetective',
    '/tests',
    '/companies',
    '/chatbot',
    '/placement-tools/gd-practice',
    '/placement-tools/projects',
    '/placement-tools/certificate-vault',
  ],
};

export function isPathAllowedForStudentYear(path, academicYear) {
  const yr = Math.min(4, Math.max(1, Number(academicYear) || 3));
  if (!path || path === '/') return true;
  if (COMMON_STUDENT_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return true;
  }
  const yearList = YEAR_SPECIFIC_PREFIXES[yr] || [];
  return yearList.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function getActiveNavForPath(path, academicYear) {
  const yr = Math.min(4, Math.max(1, Number(academicYear) || 3));
  const items = YEAR_SIDEBAR_NAV[yr] || [];

  // Exact match first
  const exact = items.find((i) => i.route === path);
  if (exact) return exact.id;

  // Sub-route mapping
  if (yr === 1) {
    if (
      path.startsWith('/courses') ||
      path.startsWith('/code-adventure') ||
      path.startsWith('/interactive-coding-lab') ||
      path.startsWith('/logic-debugging-lab') ||
      path.startsWith('/digital-logic-lab') ||
      path.startsWith('/ide') ||
      path.startsWith('/coding-playground')
    ) {
      return 'Programming';
    }
    if (path.startsWith('/aptitude')) return 'Aptitude';
    if (path.startsWith('/communication')) return 'Communication';
    if (path.startsWith('/gamification') || path.startsWith('/leaderboard')) return 'Daily Tasks';
    if (path.startsWith('/hackathons')) return 'Hackathons';
    if (path.startsWith('/placement-tools/certificate-vault') || path.startsWith('/certificates')) {
      return 'Certificates';
    }
    if (path.startsWith('/forum')) return 'Community';
  }

  if (yr === 2) {
    if (path.startsWith('/dsa-practice') || path.startsWith('/codex-lab') || path.startsWith('/ide')) {
      return 'DSA';
    }
    if (path.startsWith('/skill-gap')) return 'Skill Gap';
    if (path.startsWith('/readiness')) return 'Readiness Score';
    if (path.startsWith('/resume-builder')) return 'Resume Builder';
    if (path.startsWith('/placement-tools/resume-ats')) return 'ATS Checker';
    if (path.startsWith('/practice-tracker')) return 'Mock Tests';
    if (path.startsWith('/placement-tools/projects') || path.startsWith('/project-studio')) {
      return 'Projects';
    }
    if (path.startsWith('/placement-tools/certificate-vault') || path.startsWith('/certificates')) {
      return 'Certifications';
    }
    if (path.startsWith('/internships')) return 'Internships';
    if (path.startsWith('/alumni')) return 'Alumni';
  }

  if (yr === 3) {
    if (path.startsWith('/company-prep') || path.startsWith('/tests') || path.startsWith('/drives')) {
      return 'Company Preparation';
    }
    if (path.startsWith('/eligibility')) return 'Eligibility Matcher';
    if (path.startsWith('/skill-gap')) return 'Skill Gap';
    if (path.startsWith('/readiness')) return 'Readiness Score';
    if (path.startsWith('/resume-builder')) return 'Resume Builder';
    if (path.startsWith('/placement-tools/resume-ats')) return 'Resume ATS';
    if (path.startsWith('/practice-tracker')) return 'Mock Interviews';
    if (path.startsWith('/placement-tools/gd-practice')) return 'GD Practice';
    if (path.startsWith('/internships') || path.startsWith('/logbook')) return 'Internships';
    if (path.startsWith('/interviews')) return 'Interview Booking';
    if (path.startsWith('/notifications')) return 'Company Alerts';
    if (path.startsWith('/chatbot')) return 'Placement Chatbot';
    if (path.startsWith('/referrals') || path.startsWith('/alumni')) return 'Alumni Referrals';
  }

  if (yr === 4) {
    if (path.startsWith('/live-drives') || path.startsWith('/drives')) return 'Live Drives';
    if (path.startsWith('/eligibility')) return 'Eligibility Matcher';
    if (path.startsWith('/company-prep') || path.startsWith('/tests')) return 'Company Prep';
    if (path.startsWith('/readiness')) return 'Readiness Score';
    if (path.startsWith('/placement-tools/resume-ats') || path.startsWith('/resume-builder')) {
      return 'Resume & ATS';
    }
    if (path.startsWith('/practice-tracker')) return 'Mock Interviews';
    if (path.startsWith('/interviews')) return 'Interview Booking';
    if (path.startsWith('/applications')) return 'Applications';
    if (path.startsWith('/placement-tools/rejection-insights') || path.startsWith('/rejection-feedback')) {
      return 'Rejection Insights';
    }
    if (path.startsWith('/placement-tools/offer-comparison')) return 'Offer Comparison';
    if (path.startsWith('/referrals') || path.startsWith('/alumni')) return 'Alumni Referrals';
    if (path.startsWith('/notifications')) return 'Smart Alerts';
    if (path.startsWith('/placement-cell')) return 'Placement Cell';
  }

  return 'Dashboard';
}
