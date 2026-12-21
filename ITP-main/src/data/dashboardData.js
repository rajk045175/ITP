export const STUDENT_PROFILE = {
  name: 'MURUGAN',
  shortName: 'MURUGAN',
  email: 'murugan.2302163@srit.org',
  registerNumber: '19112022',
  degree: 'B.E - CSE',
  degreeShort: 'B.E',
  department: 'Computer Science & Engineering (CSE)',
  campus: 'Coimbatore - 10',
  batch: '2027',
  college: 'Sri Ramakrishna Institute of Technology',
  lastUpdated: '17/06/2026 | 04:28 PM',
  semester: 'Semester 6',
  cgpa: '8.74',
  rank: '#18 in Batch',
  phone: '+91 98765 43210',
  studentTag: 'Placement Track • 2027',
  isPublished: true,
  standingArrears: '0',
  tenthPercent: '94.2%',
  twelfthPercent: '91.8%',
  linkedin: 'https://linkedin.com/in/murugan-srit',
  github: 'https://github.com/murugan-2027',
  languagesKnown: 'English, Tamil',
  interests: 'Data Structures, Java, Full Stack Web Development',
};

export const CONTINUE_LEARNING = {
  courseName: 'Data Structures and Algorithms',
  lessonTitle: 'Arrays - Introduction',
  moduleLabel: 'Module 2 of 8',
  progress: 60,
  estimatedTime: '22 mins left',
};

export const UPCOMING_ACTIVITIES = [
  {
    id: 'act-1',
    title: 'Java Lab Assessment',
    dateTime: 'Tomorrow, 10:00 AM',
    type: 'lab',
    badgeColor: '#fef3c7',
    iconColor: '#d97706',
    status: 'Scheduled',
  },
  {
    id: 'act-2',
    title: 'Python Test',
    dateTime: '03 Dec, 02:00 PM',
    type: 'test',
    badgeColor: '#dcfce7',
    iconColor: '#16a34a',
    status: 'Upcoming',
  },
  {
    id: 'act-3',
    title: 'Lab Record Submission',
    dateTime: '05 Dec, 11:59 PM',
    type: 'submission',
    badgeColor: '#e0e7ff',
    iconColor: '#4f46e5',
    status: 'Due Soon',
  },
];

export const QUICK_ACCESS_ITEMS = [
  { id: 'courses', label: 'My Courses', route: '/courses', icon: 'BookOpen', tabTarget: 'Course' },
  { id: 'pro-courses', label: 'Pro Courses', route: '/professional-courses', icon: 'GraduationCap', tabTarget: null },
  { id: 'labs', label: 'My Labs', route: '/labs', icon: 'FlaskConical', tabTarget: null },
  { id: 'tests', label: 'My Tests', route: '/tests', icon: 'FileCheck2', tabTarget: null },
  { id: 'ide', label: 'Open IDE', route: '/ide', icon: 'Code2', tabTarget: null },
  { id: 'drives', label: 'Company Drives', route: '/drives', icon: 'Briefcase', tabTarget: 'Drives' },
];

export const PROGRESS_OVERVIEW = {
  coursesEnrolled: 48,
  overallCompletion: 7.96,
  completedCourses: 0,
  expiredCourses: 0,
};

export const NEO_PAT_DATA = {
  score: 435,
  level: 'Level 1',
  percentile: 'Top 28%',
  nextLevelScore: 500,
  infoText: 'Neo-PAT evaluates your problem-solving, aptitude, and core programming readiness across timed assessments.',
};

export const NEO_COLAB_DATA = {
  courses: [],
  emptyMessage: 'No Colab Courses Taken',
  emptyHint: 'Collaborative team courses assigned by your department will appear here.',
};

export const SOLVED_QUESTIONS = {
  solved: 621,
  total: 926,
  difficulties: [
    {
      label: 'Easy',
      solved: 271,
      total: 361,
      color: '#22c55e',
      bgColor: '#dcfce7',
      accuracy: '88.4%',
    },
    {
      label: 'Medium',
      solved: 294,
      total: 478,
      color: '#f59e0b',
      bgColor: '#fef3c7',
      accuracy: '74.2%',
    },
    {
      label: 'Hard',
      solved: 56,
      total: 87,
      color: '#ef4444',
      bgColor: '#fee2e2',
      accuracy: '61.5%',
    },
  ],
};

export const PERFORMANCE_CARDS = [
  {
    id: 'coding',
    title: 'Coding',
    subtitle: 'Algorithmic & DSA Problems',
    attended: 412,
    solved: 356,
    totalScore: 3420,
    accuracy: 86.4,
    accent: '#2563eb',
    softBg: '#eff6ff',
  },
  {
    id: 'projects',
    title: 'Projects',
    subtitle: 'Hands-on Mini & Lab Builds',
    attended: 18,
    solved: 15,
    totalScore: 890,
    accuracy: 83.3,
    accent: '#7c3aed',
    softBg: '#f3e8ff',
  },
  {
    id: 'mcq',
    title: 'MCQ',
    subtitle: 'Core CS & Aptitude Quizzes',
    attended: 310,
    solved: 250,
    totalScore: 1245,
    accuracy: 80.6,
    accent: '#0d9488',
    softBg: '#ccfbf1',
  },
];

export const RECENT_ACTIVITIES = [
  {
    id: 'rec-1',
    title: 'Completed "Two Sum & Prefix Array"',
    category: 'Coding Exercise',
    time: '2 hours ago',
    meta: '+30 pts',
    type: 'coding',
  },
  {
    id: 'rec-2',
    title: 'Accessed Arrays - Introduction',
    category: 'Data Structures & Algorithms',
    time: 'Yesterday, 6:15 PM',
    meta: '60% done',
    type: 'course',
  },
  {
    id: 'rec-3',
    title: 'Submitted DBMS Normalization Lab',
    category: 'My Labs',
    time: '14 Jun, 04:40 PM',
    meta: 'Evaluated',
    type: 'lab',
  },
  {
    id: 'rec-4',
    title: 'Completed Aptitude Mock Quiz #4',
    category: 'Neo-PAT Practice',
    time: '12 Jun, 11:20 AM',
    meta: '24/30',
    type: 'test',
  },
];

// Deterministic pseudo-random generator for realistic 52-week heatmap data
function buildHeatmapData(year, category) {
  const seedBase = year * 31 + category.length * 17;
  const weeks = 52;
  const daysPerWeek = 7;
  const cells = [];
  let totalContributions = 0;
  let totalMinutes = 0;

  const multiplier =
    category === 'All Activities'
      ? 1
      : category === 'Coding'
      ? 0.65
      : category === 'Tests'
      ? 0.35
      : 0.45;

  for (let w = 0; w < weeks; w++) {
    const weekCol = [];
    for (let d = 0; d < daysPerWeek; d++) {
      const hash = Math.abs(Math.sin(seedBase + w * 13 + d * 7) * 10000);
      const raw = hash - Math.floor(hash);
      let count = 0;
      if (raw > 0.38) count = Math.floor(((raw - 0.38) / 0.62) * 10 * multiplier);
      if (year === 2026 && w > 24) {
        // After June 2026 in the screenshot timeline, keep lighter/upcoming zeroed
        count = 0;
      }

      let level = 0;
      if (count >= 7) level = 4;
      else if (count >= 5) level = 3;
      else if (count >= 3) level = 2;
      else if (count >= 1) level = 1;

      totalContributions += count;
      totalMinutes += count * 14;

      const dateObj = new Date(year, 0, 1 + w * 7 + d);
      const dateStr = dateObj.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      weekCol.push({
        date: dateStr,
        count,
        level,
        minutes: count * 14,
      });
    }
    cells.push(weekCol);
  }

  const totalHours = (totalMinutes / 60).toFixed(1);
  const avgMinutes = Math.round(totalMinutes / Math.max(1, weeks * 3));

  return {
    weeks: cells,
    totalContributions,
    totalHours: `${totalHours} hrs`,
    averageTime: `${avgMinutes} mins/day`,
  };
}

export const CONTRIBUTION_DATA = {
  '2026': {
    'All Activities': buildHeatmapData(2026, 'All Activities'),
    Coding: buildHeatmapData(2026, 'Coding'),
    Tests: buildHeatmapData(2026, 'Tests'),
    Labs: buildHeatmapData(2026, 'Labs'),
  },
  '2025': {
    'All Activities': buildHeatmapData(2025, 'All Activities'),
    Coding: buildHeatmapData(2025, 'Coding'),
    Tests: buildHeatmapData(2025, 'Tests'),
    Labs: buildHeatmapData(2025, 'Labs'),
  },
};

export const ENROLLED_COURSES = [
  {
    id: 'c-1',
    title: 'Data Structures and Algorithms',
    category: 'Core CS',
    progress: 60,
    lessonsCompleted: 18,
    totalLessons: 30,
    status: 'In Progress',
    lastAccessed: 'Today',
  },
  {
    id: 'c-2',
    title: 'Java Programming & OOP',
    category: 'Programming',
    progress: 42,
    lessonsCompleted: 10,
    totalLessons: 24,
    status: 'In Progress',
    lastAccessed: '2 days ago',
  },
  {
    id: 'c-3',
    title: 'Python for Problem Solving',
    category: 'Programming',
    progress: 25,
    lessonsCompleted: 5,
    totalLessons: 20,
    status: 'In Progress',
    lastAccessed: '4 days ago',
  },
  {
    id: 'c-4',
    title: 'Database Management Systems (DBMS)',
    category: 'Core CS',
    progress: 15,
    lessonsCompleted: 3,
    totalLessons: 20,
    status: 'In Progress',
    lastAccessed: '1 week ago',
  },
  {
    id: 'c-5',
    title: 'Operating Systems Fundamentals',
    category: 'Core CS',
    progress: 0,
    lessonsCompleted: 0,
    totalLessons: 18,
    status: 'Not Started',
    lastAccessed: 'Not started',
  },
  {
    id: 'c-6',
    title: 'Quantitative Aptitude & Reasoning',
    category: 'Placement Prep',
    progress: 10,
    lessonsCompleted: 2,
    totalLessons: 20,
    status: 'In Progress',
    lastAccessed: '5 days ago',
  },
];

export const PLACEMENT_DRIVES = [
  {
    id: 'd-1',
    company: 'Zoho Corporation',
    logoInitials: 'ZC',
    logoColor: '#dc2626',
    industry: 'Enterprise SaaS & Cloud Software',
    intro:
      'Zoho Corporation builds cloud-based business productivity and enterprise software suites used by millions of organizations worldwide.',
    website: 'https://www.zoho.com',
    location: 'Chennai, Tamil Nadu',
    role: 'Software Developer',
    ctc: '8.4 LPA',
    driveDate: '12 Dec 2026',
    applicationDeadline: '10 Dec 2026, 05:00 PM',
    applicationOpen: true,
    eligibility: 'CGPA >= 7.5 | No Standing Arrears',
    minCgpa: 7.5,
    eligibleDepartments: ['CSE', 'IT', 'ECE'],
    eligibleDegrees: ['B.E', 'B.Tech'],
    graduationYear: '2027',
    backlogsPolicy: 'No standing arrears at the time of drive',
    otherEligibility: 'Strong problem-solving skills in C, C++, or Java',
    status: 'Eligible',
    registered: true,
    jobType: 'Full-Time',
    workLocation: 'Chennai (On-site)',
    responsibilities: [
      'Design, develop, and maintain scalable web and backend modules.',
      'Write clean, testable, and optimized code for product features.',
      'Collaborate with product and QA teams during release cycles.',
    ],
    requiredSkills: ['Java / C++', 'Data Structures', 'Algorithms', 'SQL'],
    preferredSkills: ['JavaScript', 'REST APIs', 'Problem Solving'],
    roundsCount: 4,
    selectionRounds: [
      'Round 1: Online Aptitude & C/Java Output Assessment',
      'Round 2: Short Coding Problems (DSA)',
      'Round 3: Advanced Programming & Design',
      'Round 4: Technical & HR Interview',
    ],
    requiredDocuments: [
      'Updated Resume (PDF)',
      'Semester Marksheets (1 to 5)',
      'College ID Card',
    ],
    employmentType: 'Full-Time Employment',
    trainingDetails: '6-month internship / onboarding mentorship prior to full-time conversion',
    benefits: ['Health Insurance', 'Subsidized Meals', 'Transport Facility'],
  },
  {
    id: 'd-2',
    company: 'TCS Digital',
    logoInitials: 'TD',
    logoColor: '#1d4ed8',
    industry: 'IT Services & Digital Consulting',
    intro:
      'Tata Consultancy Services (TCS) Digital unit focuses on cloud transformation, AI engineering, and enterprise digital solutions.',
    website: 'https://www.tcs.com',
    location: 'Chennai / Bengaluru',
    role: 'System Engineer',
    ctc: '7.0 LPA',
    driveDate: '18 Dec 2026',
    applicationDeadline: '15 Dec 2026, 11:59 PM',
    applicationOpen: true,
    eligibility: 'CGPA >= 7.0 | B.E CSE/IT',
    minCgpa: 7.0,
    eligibleDepartments: ['CSE', 'IT'],
    eligibleDegrees: ['B.E', 'B.Tech'],
    graduationYear: '2027',
    backlogsPolicy: 'Maximum 1 active backlog allowed; cleared before joining',
    otherEligibility: '60% or above in 10th and 12th',
    status: 'Eligible',
    registered: false,
    jobType: 'Full-Time',
    workLocation: 'Pan India',
    responsibilities: [
      'Build and support enterprise cloud and digital engineering applications.',
      'Participate in agile sprints, code reviews, and automated testing.',
      'Work with cross-functional teams on client deliverables.',
    ],
    requiredSkills: ['Python / Java', 'DBMS & SQL', 'OOP', 'Aptitude'],
    preferredSkills: ['Cloud Basics', 'React / Angular'],
    roundsCount: 3,
    selectionRounds: [
      'Round 1: TCS NQT Integrated Online Assessment',
      'Round 2: Technical Interview',
      'Round 3: Managerial & HR Interview',
    ],
    requiredDocuments: [
      'Updated Resume (PDF)',
      '10th, 12th & Semester Marksheets',
      'Government Photo ID',
    ],
    employmentType: 'Full-Time Employment',
    trainingDetails: 'Initial Learning Program (ILP) upon onboarding',
    benefits: ['Medical Coverage', 'Relocation Support', 'Learning Allowance'],
  },
  {
    id: 'd-3',
    company: 'Infosys SP & DSE',
    logoInitials: 'IN',
    logoColor: '#0284c7',
    industry: 'Global Technology & Consulting',
    intro:
      'Infosys Specialist Programmer (SP) and Digital Specialist Engineer (DSE) roles focus on full-stack engineering and algorithmic problem solving.',
    website: 'https://www.infosys.com',
    location: 'Mysuru / Bengaluru',
    role: 'Specialist Programmer',
    ctc: '9.5 LPA',
    driveDate: '24 Dec 2026',
    applicationDeadline: '21 Dec 2026, 06:00 PM',
    applicationOpen: true,
    eligibility: 'CGPA >= 8.0 | Neo-PAT Level 1+',
    minCgpa: 8.0,
    eligibleDepartments: ['CSE', 'IT', 'ECE'],
    eligibleDegrees: ['B.E', 'B.Tech'],
    graduationYear: '2027',
    backlogsPolicy: 'No standing arrears',
    otherEligibility: 'Neo-PAT Level 1 or higher recommended',
    status: 'Eligible',
    registered: false,
    jobType: 'Full-Time',
    workLocation: 'Bengaluru / Hyderabad',
    responsibilities: [
      'Architect and develop high-performance microservices and web platforms.',
      'Solve complex algorithmic and system design challenges.',
    ],
    requiredSkills: ['DSA', 'Java / Python / C++', 'System Design Basics'],
    preferredSkills: ['Microservices', 'Cloud Native'],
    roundsCount: 2,
    selectionRounds: [
      'Round 1: Online Coding Assessment (3 Problems)',
      'Round 2: Technical & HR Interview',
    ],
    requiredDocuments: [
      'Updated Resume (PDF)',
      'Academic Transcripts',
      'Neo-PAT Score Certificate',
    ],
    employmentType: 'Full-Time Employment',
    trainingDetails: 'Specialized engineering bootcamp at Infosys Mysuru',
    benefits: ['Health Insurance', 'Campus Facilities', 'Performance Bonus'],
  },
  {
    id: 'd-4',
    company: 'Accenture India',
    logoInitials: 'AC',
    logoColor: '#7c3aed',
    industry: 'Technology Consulting & Services',
    intro:
      'Accenture delivers strategy, consulting, digital technology, and operations services across global industries.',
    website: 'https://www.accenture.com',
    location: 'Bengaluru / Chennai / Pune',
    role: 'Associate Software Engineer',
    ctc: '6.5 LPA',
    driveDate: '06 Jan 2027',
    applicationDeadline: '02 Jan 2027, 11:59 PM',
    applicationOpen: false,
    eligibility: 'CGPA >= 6.5 | All Branches',
    minCgpa: 6.5,
    eligibleDepartments: ['CSE', 'IT', 'ECE', 'EEE'],
    eligibleDegrees: ['B.E', 'B.Tech'],
    graduationYear: '2027',
    backlogsPolicy: 'No active backlogs at the time of assessment',
    otherEligibility: 'Applications open 2 weeks prior to drive date',
    status: 'Upcoming',
    registered: false,
    jobType: 'Full-Time',
    workLocation: 'Multiple Locations (India)',
    responsibilities: [
      'Design, build, test, and configure software applications for global clients.',
      'Collaborate with delivery teams to troubleshoot and optimize enterprise tools.',
    ],
    requiredSkills: ['Core Programming', 'SQL', 'Cognitive & Technical Aptitude'],
    preferredSkills: ['Cloud Basics', 'Communication Skills'],
    roundsCount: 3,
    selectionRounds: [
      'Round 1: Cognitive & Technical Assessment + Coding',
      'Round 2: Communication Assessment',
      'Round 3: Combined Technical & HR Interview',
    ],
    requiredDocuments: [
      'Updated Resume (PDF)',
      'Academic Marksheets',
      'PAN Card / Passport',
    ],
    employmentType: 'Full-Time Employment',
    trainingDetails: 'Structured technology stream training post-joining',
    benefits: ['Medical Insurance', 'Flexible Work Options'],
  },
];

export const NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Java Lab Assessment scheduled for tomorrow at 10:00 AM',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'n-2',
    title: 'Neo-PAT Level 1 score updated to 435',
    time: 'Yesterday',
    unread: false,
  },
];
