export const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export const SAMPLE_INTERNSHIPS = [
  {
    id: 'intern-tcs-1',
    company: 'TCS',
    companyInitials: 'TC',
    companyColor: '#1d4ed8',
    role: 'Software Engineering Intern',
    isSample: true,
    location: 'Chennai',
    workMode: 'Hybrid',
    internshipType: 'Technical Internship (Sample)',
    duration: '8 Weeks',
    durationWeeks: 8,
    stipend: null,
    stipendVerified: false,
    deadline: '28 Dec 2026',
    requiredSkills: ['Java', 'SQL', 'Data Structures'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 2,
      minCgpa: 7.5,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample enterprise application development internship focusing on Java services, relational databases, and agile delivery.',
    aboutCompany:
      'Tata Consultancy Services (TCS) is a global IT services, consulting, and business solutions organization. This listing is a sample demo opportunity for student readiness.',
    responsibilities: [
      'Assist in designing and implementing modular Java backend services.',
      'Write optimized SQL queries and validate relational data models.',
      'Participate in code reviews, sprint planning, and unit testing.',
    ],
    preferredQualifications: [
      'Familiarity with Spring Boot or RESTful APIs.',
      'Strong problem-solving foundation in Data Structures & Algorithms.',
    ],
    whatYouWillLearn: [
      'Enterprise SDLC and agile engineering workflows',
      'Database indexing, query tuning, and API testing',
      'Collaborative version control with Git',
    ],
    benefits: ['Mentorship from senior engineers (Sample)', 'Project completion certificate (Sample)'],
  },
  {
    id: 'intern-infosys-1',
    company: 'Infosys',
    companyInitials: 'IN',
    companyColor: '#0284c7',
    role: 'Full Stack Web Intern',
    isSample: true,
    location: 'Bengaluru / Mysore',
    workMode: 'On-site',
    internshipType: 'Engineering Internship (Sample)',
    duration: '10 Weeks',
    durationWeeks: 10,
    stipend: null,
    stipendVerified: false,
    deadline: '05 Jan 2027',
    requiredSkills: ['React.js', 'Node.js', 'SQL', 'REST APIs'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 2,
      minCgpa: 7.0,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample web engineering track covering modern React interfaces, API integration, and automated unit testing.',
    aboutCompany:
      'Infosys is a global leader in next-generation digital services and consulting. This listing is an illustrative sample opportunity.',
    responsibilities: [
      'Build responsive frontend modules using React.js and modern CSS.',
      'Integrate Node.js REST endpoints and handle client-side state cleanly.',
      'Collaborate with QA engineers to resolve UI and API defects.',
    ],
    preferredQualifications: [
      'Experience with component-driven UI architecture.',
      'Understanding of HTTP status codes and JSON schemas.',
    ],
    whatYouWillLearn: [
      'Production React patterns and accessibility best practices',
      'End-to-end API integration and error handling',
      'Automated frontend and integration testing',
    ],
    benefits: ['Hands-on full-stack capstone exposure (Sample)', 'Peer code review sessions (Sample)'],
  },
  {
    id: 'intern-wipro-1',
    company: 'Wipro',
    companyInitials: 'WP',
    companyColor: '#4f46e5',
    role: 'Cybersecurity & Cloud Operations Intern',
    isSample: true,
    location: 'Hyderabad',
    workMode: 'Remote',
    internshipType: 'Cloud & Security Track (Sample)',
    duration: '12 Weeks',
    durationWeeks: 12,
    stipend: null,
    stipendVerified: false,
    deadline: '12 Jan 2027',
    requiredSkills: ['Python', 'Linux', 'AWS', 'Network Security'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 3,
      minCgpa: 7.5,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample infrastructure and security internship covering cloud monitoring, vulnerability triage, and scripting.',
    aboutCompany:
      'Wipro Limited is a leading technology services and consulting company focused on cloud, cybersecurity, and digital transformation. Shown as a sample demo role.',
    responsibilities: [
      'Monitor cloud workloads and analyze security alert logs.',
      'Write Python automation scripts for routine compliance checks.',
      'Document vulnerability findings and remediation steps.',
    ],
    preferredQualifications: [
      'Basic familiarity with Linux CLI and networking protocols.',
      'Interest in cloud IAM and security operations.',
    ],
    whatYouWillLearn: [
      'Cloud security posture and IAM fundamentals',
      'Log analysis and incident triage workflows',
      'Security automation with Python',
    ],
    benefits: ['Guided SOC & cloud labs (Sample)', 'Security readiness evaluation (Sample)'],
  },
  {
    id: 'intern-accenture-1',
    company: 'Accenture',
    companyInitials: 'AC',
    companyColor: '#7c3aed',
    role: 'Associate Technology Intern',
    isSample: true,
    location: 'Coimbatore / Bengaluru',
    workMode: 'Hybrid',
    internshipType: 'Early-Career Internship (Sample)',
    duration: '8 Weeks',
    durationWeeks: 8,
    stipend: null,
    stipendVerified: false,
    deadline: '18 Jan 2027',
    requiredSkills: ['Python', 'Java', 'HTML & CSS', 'Git'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 1,
      minCgpa: 7.0,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample foundation technology internship designed for early-career engineering students with strong coding basics.',
    aboutCompany:
      'Accenture is a global professional services company with leading capabilities in digital, cloud, and security. This is a sample demo internship.',
    responsibilities: [
      'Develop small utility modules in Python or Java.',
      'Contribute to responsive web pages using HTML, CSS, and Git.',
      'Present weekly sprint demos to mentors.',
    ],
    preferredQualifications: [
      'Consistent academic track record and active coding practice.',
      'Willingness to learn agile teamwork.',
    ],
    whatYouWillLearn: [
      'Structured software engineering fundamentals',
      'Git branching and collaborative pull requests',
      'Technical documentation and presentation skills',
    ],
    benefits: ['Early-career mentorship (Sample)', 'Portfolio project validation (Sample)'],
  },
  {
    id: 'intern-ibm-1',
    company: 'IBM',
    companyInitials: 'IB',
    companyColor: '#0f62fe',
    role: 'AI / Data Science Intern',
    isSample: true,
    location: 'Bengaluru',
    workMode: 'Hybrid',
    internshipType: 'AI & Analytics Internship (Sample)',
    duration: '12 Weeks',
    durationWeeks: 12,
    stipend: null,
    stipendVerified: false,
    deadline: '22 Jan 2027',
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Data Structures'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 2,
      minCgpa: 7.5,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample applied AI and data science internship focused on predictive modeling, feature engineering, and enterprise analytics.',
    aboutCompany:
      'IBM is a global technology and innovation company specializing in hybrid cloud and enterprise AI. This listing is a sample demo opportunity.',
    responsibilities: [
      'Build and evaluate machine learning pipelines in Python.',
      'Query and transform structured datasets using SQL.',
      'Present model accuracy and bias evaluation summaries.',
    ],
    preferredQualifications: [
      'Experience with Scikit-Learn, Pandas, or TensorFlow.',
      'Strong foundation in statistics and linear algebra.',
    ],
    whatYouWillLearn: [
      'Applied machine learning workflow from EDA to evaluation',
      'Enterprise data engineering practices',
      'Model explainability and reporting',
    ],
    benefits: ['AI mentorship sessions (Sample)', 'Capstone evaluation feedback (Sample)'],
  },
  {
    id: 'intern-cognizant-1',
    company: 'Cognizant',
    companyInitials: 'CT',
    companyColor: '#0369a1',
    role: 'Software Development Intern',
    isSample: true,
    location: 'Chennai / Coimbatore',
    workMode: 'On-site',
    internshipType: 'Software Engineering Internship (Sample)',
    duration: '10 Weeks',
    durationWeeks: 10,
    stipend: null,
    stipendVerified: false,
    deadline: '26 Jan 2027',
    requiredSkills: ['Java', 'Python', 'SQL', 'REST APIs'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 2,
      minCgpa: 7.0,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample software engineering internship centered on backend API development, unit testing, and cloud-ready application design.',
    aboutCompany:
      'Cognizant is a multinational information technology services and consulting company. Shown as an illustrative sample demo opportunity.',
    responsibilities: [
      'Implement clean RESTful endpoints and service-layer logic.',
      'Write unit and integration tests for core modules.',
      'Collaborate in agile ceremonies and defect triage.',
    ],
    preferredQualifications: [
      'Understanding of object-oriented design principles.',
      'Familiarity with relational databases and Git.',
    ],
    whatYouWillLearn: [
      'Production-grade Java/Python backend development',
      'Automated testing and CI build checks',
      'Team-based agile software delivery',
    ],
    benefits: ['Engineering mentor guidance (Sample)', 'Code quality reviews (Sample)'],
  },
  {
    id: 'intern-capgemini-1',
    company: 'Capgemini',
    companyInitials: 'CG',
    companyColor: '#1e40af',
    role: 'Full Stack Developer Intern',
    isSample: true,
    location: 'Pune / Bengaluru',
    workMode: 'Hybrid',
    internshipType: 'Full Stack Engineering (Sample)',
    duration: '10 Weeks',
    durationWeeks: 10,
    stipend: null,
    stipendVerified: false,
    deadline: '02 Feb 2027',
    requiredSkills: ['React.js', 'Node.js', 'Java', 'SQL'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 3,
      minCgpa: 7.2,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample full-stack development internship covering React interfaces, microservices integration, and database persistence.',
    aboutCompany:
      'Capgemini is a global leader in partnering with companies to transform and manage their business through technology. Listed as a sample demo opportunity.',
    responsibilities: [
      'Develop interactive React UI components with responsive layouts.',
      'Connect frontend views to backend REST APIs.',
      'Optimize database queries and participate in sprint demos.',
    ],
    preferredQualifications: [
      'Hands-on academic or personal full-stack project.',
      'Familiarity with modern JavaScript (ES6+) and SQL.',
    ],
    whatYouWillLearn: [
      'Full-stack component architecture',
      'API contract design and error handling',
      'Agile sprint execution',
    ],
    benefits: ['Full-stack architecture mentoring (Sample)', 'Demo evaluation certificate (Sample)'],
  },
  {
    id: 'intern-zoho-1',
    company: 'Zoho',
    companyInitials: 'ZH',
    companyColor: '#dc2626',
    role: 'Web Development Intern',
    isSample: true,
    location: 'Chennai',
    workMode: 'On-site',
    internshipType: 'Product Web Internship (Sample)',
    duration: '8 Weeks',
    durationWeeks: 8,
    stipend: null,
    stipendVerified: false,
    deadline: '08 Feb 2027',
    requiredSkills: ['HTML & CSS', 'React.js', 'Java', 'Python'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 1,
      minCgpa: 7.0,
      minProjects: 1,
      minCertifications: 1,
      requireResume: true,
    },
    description:
      'Sample product web development internship focused on clean UI engineering, browser performance, and core web fundamentals.',
    aboutCompany:
      'Zoho Corporation builds cloud-based business and productivity software from India for global teams. Presented as a sample demo opportunity.',
    responsibilities: [
      'Craft clean, accessible web interfaces with semantic HTML, CSS, and JS/React.',
      'Improve page load performance and cross-browser responsiveness.',
      'Debug UI edge cases and collaborate with product designers.',
    ],
    preferredQualifications: [
      'Strong fundamentals in HTML, CSS, JavaScript, or React.',
      'Attention to detail in UI spacing and responsiveness.',
    ],
    whatYouWillLearn: [
      'Product-grade frontend engineering',
      'Performance profiling and clean CSS architecture',
      'End-to-end feature shipping',
    ],
    benefits: ['Product engineering mentorship (Sample)', 'UI code review feedback (Sample)'],
  },
  {
    id: 'intern-infosys-2',
    company: 'Infosys',
    companyInitials: 'IN',
    companyColor: '#0369a1',
    role: 'Cloud DevOps Engineering Intern',
    isSample: true,
    location: 'Pune',
    workMode: 'Hybrid',
    internshipType: 'Final-Year DevOps Track (Sample)',
    duration: '12 Weeks',
    durationWeeks: 12,
    stipend: null,
    stipendVerified: false,
    deadline: '15 Feb 2027',
    requiredSkills: ['Docker', 'AWS', 'Kubernetes', 'CI/CD'],
    minMatchedSkills: 1,
    criteria: {
      minYear: 4,
      minCgpa: 8.2,
      minProjects: 2,
      minCertifications: 2,
      requireResume: true,
    },
    description:
      'Sample final-year DevOps internship focused on container orchestration, infrastructure automation, and release pipelines.',
    aboutCompany:
      'Infosys Cloud Engineering delivers automated cloud infrastructure and DevOps modernization. Presented as a sample demo opportunity.',
    responsibilities: [
      'Containerize microservices using Docker and write deployment manifests.',
      'Configure automated CI/CD build and test pipelines.',
      'Monitor service health and deployment rollbacks.',
    ],
    preferredQualifications: [
      'Prior cloud or containerization project experience.',
      'Understanding of Linux systems and YAML configurations.',
    ],
    whatYouWillLearn: [
      'Production Docker and Kubernetes workflows',
      'CI/CD pipeline automation and observability',
      'Infrastructure-as-Code principles',
    ],
    benefits: ['Final-year DevOps readiness (Sample)', 'Architecture review sessions (Sample)'],
  },
];

export function evaluateInternshipEligibility(internship, student, portfolio) {
  const reasons = [];
  const year = Number(student?.academicYear) || 1;
  const cgpa = parseFloat(student?.cgpa) || 0;
  const studentSkills = (portfolio?.skills || []).map((s) => s.toLowerCase());
  const projectCount = portfolio?.projects?.length || 0;
  const certCount = portfolio?.certifications?.length || 0;
  const hasResume = Boolean(portfolio?.resumeFile?.name);

  const { criteria } = internship;

  if (year < criteria.minYear) {
    reasons.push(`Requires Year ${criteria.minYear}+ (currently ${student?.yearLabel || `Year ${year}`})`);
  }

  if (cgpa < criteria.minCgpa) {
    reasons.push(`Minimum CGPA ${criteria.minCgpa.toFixed(1)} required (current: ${cgpa.toFixed(2)})`);
  }

  const matchedSkills = internship.requiredSkills.filter((req) =>
    studentSkills.some(
      (s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s)
    )
  );
  if (matchedSkills.length < (internship.minMatchedSkills || 1)) {
    reasons.push(
      `Requires at least ${internship.minMatchedSkills || 1} skill from: ${internship.requiredSkills.join(', ')}`
    );
  }

  if (projectCount < criteria.minProjects) {
    reasons.push(`Requires at least ${criteria.minProjects} project(s) in portfolio`);
  }

  if (certCount < criteria.minCertifications) {
    reasons.push(`Requires at least ${criteria.minCertifications} certification(s) in portfolio`);
  }

  if (criteria.requireResume && !hasResume) {
    reasons.push('Resume must be uploaded in your portfolio');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    matchedSkills,
  };
}

const INTERNSHIP_APPS_PREFIX = 'craffix_internship_apps_';

export function loadInternshipApplications(registerNumber) {
  const key = `${INTERNSHIP_APPS_PREFIX}${registerNumber || 'default'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveInternshipApplications(registerNumber, apps) {
  const key = `${INTERNSHIP_APPS_PREFIX}${registerNumber || 'default'}`;
  try {
    localStorage.setItem(key, JSON.stringify(apps));
  } catch {
    // ignore storage errors
  }
}
