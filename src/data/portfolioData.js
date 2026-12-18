export function getDefaultPortfolio(student) {
  const year = Number(student?.academicYear) || 3;

  const baseSkillsByYear = {
    1: ['C Programming', 'Python', 'HTML & CSS', 'Git'],
    2: ['Java', 'Python', 'Data Structures', 'SQL', 'React.js'],
    3: ['Java', 'React.js', 'Node.js', 'SQL', 'Data Structures', 'REST APIs'],
    4: ['Java', 'Spring Boot', 'React.js', 'AWS', 'Docker', 'System Design', 'SQL'],
  };

  const baseProjectsByYear = {
    1: [
      {
        id: 'proj-1',
        title: 'Student Grade Calculator CLI',
        techStack: 'Python, File I/O',
        description:
          'Built a menu-driven grade and GPA tracker with CSV export for first-year coursework.',
        link: 'https://github.com/student/grade-cli',
      },
    ],
    2: [
      {
        id: 'proj-1',
        title: 'Campus Event & Club Portal',
        techStack: 'React.js, CSS, LocalStorage',
        description:
          'Developed a responsive student club registration and event schedule web application.',
        link: 'https://github.com/student/campus-portal',
      },
    ],
    3: [
      {
        id: 'proj-1',
        title: 'Smart Placement Readiness Tracker',
        techStack: 'React.js, Node.js, PostgreSQL',
        description:
          'Full-stack dashboard tracking coding assessments, mock interviews, and skill gaps.',
        link: 'https://github.com/student/placement-tracker',
      },
      {
        id: 'proj-2',
        title: 'RESTful Library Management API',
        techStack: 'Java, Spring Boot, MySQL',
        description:
          'Implemented role-based authentication, book inventory search, and fine calculation APIs.',
        link: 'https://github.com/student/library-api',
      },
    ],
    4: [
      {
        id: 'proj-1',
        title: 'Cloud-Native Microservices E-Commerce',
        techStack: 'Spring Boot, React.js, Docker, AWS',
        description:
          'Designed containerized order and catalog microservices with CI/CD deployment.',
        link: 'https://github.com/student/cloud-commerce',
      },
      {
        id: 'proj-2',
        title: 'AI Resume Screener & Skill Matcher',
        techStack: 'Python, FastAPI, NLP',
        description:
          'Built an automated resume parser that scores candidate-role alignment.',
        link: 'https://github.com/student/ai-screener',
      },
    ],
  };

  const baseInternshipsByYear = {
    1: [],
    2: [],
    3: [
      {
        id: 'int-exp-1',
        company: 'TechNova Solutions',
        role: 'Software Engineering Intern',
        duration: 'May 2026 – Jul 2026 (8 weeks)',
        responsibilities:
          'Developed reusable React UI components, integrated REST APIs for internal analytics, and participated in daily agile standups.',
        skillsGained: 'React.js, REST APIs, Git',
        certificateName: 'TechNova_Internship_Certificate.pdf',
        certificateUrl: null,
      },
    ],
    4: [
      {
        id: 'int-exp-1',
        company: 'CloudScale Systems',
        role: 'Backend Engineering Intern',
        duration: 'May 2025 – Aug 2025 (12 weeks)',
        responsibilities:
          'Optimized SQL queries reducing report latency by 35%, wrote automated integration tests, and documented service endpoints.',
        skillsGained: 'Java, SQL, Integration Testing',
        certificateName: 'CloudScale_Internship_Certificate.pdf',
        certificateUrl: null,
      },
    ],
  };

  const baseCertsByYear = {
    1: [
      {
        id: 'cert-1',
        title: 'Python Programming Fundamentals',
        issuer: 'CraffixLMS',
        date: 'Jan 2026',
        fileName: 'Python_Fundamentals_Cert.pdf',
        fileUrl: null,
      },
    ],
    2: [
      {
        id: 'cert-1',
        title: 'Data Structures & Problem Solving',
        issuer: 'CraffixLMS',
        date: 'Feb 2026',
        fileName: 'DSA_Problem_Solving_Cert.pdf',
        fileUrl: null,
      },
    ],
    3: [
      {
        id: 'cert-1',
        title: 'Java Full Stack Foundations',
        issuer: 'CraffixLMS',
        date: 'Mar 2026',
        fileName: 'Java_FullStack_Cert.pdf',
        fileUrl: null,
      },
      {
        id: 'cert-2',
        title: 'Database Design & SQL',
        issuer: 'Oracle Academy',
        date: 'Jan 2026',
        fileName: 'Database_Design_SQL_Cert.pdf',
        fileUrl: null,
      },
    ],
    4: [
      {
        id: 'cert-1',
        title: 'AWS Cloud Practitioner Essentials',
        issuer: 'AWS Training',
        date: 'Feb 2026',
        fileName: 'AWS_Cloud_Practitioner_Cert.pdf',
        fileUrl: null,
      },
      {
        id: 'cert-2',
        title: 'Enterprise Software Engineering',
        issuer: 'CraffixLMS',
        date: 'Nov 2025',
        fileName: 'Enterprise_SE_Cert.pdf',
        fileUrl: null,
      },
    ],
  };

  const baseAchievements = [
    {
      id: 'ach-1',
      title: 'Top 10% in Departmental Coding Contest',
      description: 'Solved 4/5 algorithmic problems in the intra-college Neo-PAT sprint.',
      date: '2026',
    },
  ];

  const baseEvents = [
    {
      id: 'evt-1',
      title: 'Smart India Hackathon Internal Round',
      type: 'Hackathon',
      organizer: 'SRIT Innovation Cell',
      role: 'Team Lead & Developer',
      date: 'Feb 2026',
      description: 'Presented a prototype for automated campus attendance and analytics.',
    },
    {
      id: 'evt-2',
      title: 'Cloud & DevOps Industry Workshop',
      type: 'Workshop',
      organizer: 'Department of CSE',
      role: 'Participant',
      date: 'Jan 2026',
      description: 'Completed hands-on lab on Docker containerization and CI/CD pipelines.',
    },
  ];

  return {
    aboutMe:
      year === 1
        ? 'First-year Computer Science undergraduate building a strong foundation in programming, problem solving, and web fundamentals.'
        : year === 2
        ? 'Second-year Computer Science student passionate about data structures, object-oriented design, and building practical software projects.'
        : year === 3
        ? 'Third-year B.E. CSE student focused on full-stack web engineering, database systems, and preparing for software engineering internships.'
        : 'Final-year B.E. CSE student experienced in backend microservices, cloud deployment, and scalable web applications.',
    skills: baseSkillsByYear[year] || baseSkillsByYear[3],
    projects: baseProjectsByYear[year] || baseProjectsByYear[3],
    internships: baseInternshipsByYear[year] || [],
    certifications: baseCertsByYear[year] || [],
    achievements: baseAchievements,
    events: baseEvents,
    careerInterests: {
      targetRoles:
        year <= 2
          ? 'Software Engineering Intern, Web Developer'
          : 'Software Development Engineer, Full Stack Developer',
      preferredDomains: 'Web Engineering, Cloud & Backend Systems',
      preferredLocations: 'Bengaluru, Chennai, Coimbatore, Hyderabad',
    },
    resumeFile: {
      name: `${(student?.name || 'Student').replace(/\s+/g, '_')}_Resume.pdf`,
      size: '248 KB',
      uploadedAt: '12 Jun 2026',
      url: null,
    },
  };
}

export function computePortfolioCompletion(student, portfolio) {
  const checks = [
    Boolean(student?.name?.trim() && student?.email?.trim() && student?.phone?.trim()),
    Boolean(portfolio?.aboutMe?.trim()),
    Boolean(student?.degree?.trim() && student?.cgpa?.trim()),
    (portfolio?.skills?.length || 0) >= 3,
    (portfolio?.projects?.length || 0) >= 1,
    (portfolio?.internships?.length || 0) >= 1,
    (portfolio?.certifications?.length || 0) >= 1,
    (portfolio?.achievements?.length || 0) >= 1,
    (portfolio?.events?.length || 0) >= 1,
    Boolean(portfolio?.resumeFile?.name),
    Boolean(portfolio?.careerInterests?.targetRoles?.trim()),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

const PORTFOLIO_STORAGE_PREFIX = 'craffix_portfolio_';

export function loadStudentPortfolio(student) {
  const key = `${PORTFOLIO_STORAGE_PREFIX}${student?.registerNumber || 'default'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return { ...getDefaultPortfolio(student), ...JSON.parse(raw) };
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultPortfolio(student);
}

export function saveStudentPortfolio(registerNumber, portfolio) {
  const key = `${PORTFOLIO_STORAGE_PREFIX}${registerNumber || 'default'}`;
  try {
    localStorage.setItem(key, JSON.stringify(portfolio));
  } catch {
    // ignore storage errors
  }
}
