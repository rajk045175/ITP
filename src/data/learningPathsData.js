export function computeLearningPathsSummary(paths = []) {
  const enrolledPaths = paths.filter((p) => p.enrolled);
  const completedPaths = enrolledPaths.filter(
    (p) => p.progress >= 100 || p.status === 'Completed'
  );

  const uniqueBadges = new Set();
  const uniqueSuperBadges = new Set();

  enrolledPaths.forEach((path) => {
    (path.earnedBadgeIds || []).forEach((id) => uniqueBadges.add(id));
    (path.earnedSuperBadgeIds || []).forEach((id) => uniqueSuperBadges.add(id));
  });

  return {
    enrolled: enrolledPaths.length,
    completed: completedPaths.length,
    badges: uniqueBadges.size,
    superBadges: uniqueSuperBadges.size,
  };
}

export const INITIAL_LEARNING_PATHS = [
  {
    id: 'lp-1',
    title: 'Full Stack Web Development',
    description:
      'Master modern frontend and backend engineering with HTML, CSS, JavaScript, React, Node.js, and REST APIs.',
    category: 'Development',
    difficulty: 'Intermediate',
    durationHours: 48,
    durationLabel: '48 hrs',
    enrolled: true,
    status: 'In Progress',
    progress: 50,
    iconType: 'globe',
    iconBg: '#2563eb',
    earnedBadgeIds: ['lp-b-1', 'lp-b-2'],
    earnedSuperBadgeIds: [],
    skills: ['HTML5 & CSS3', 'JavaScript ES6+', 'React', 'Node.js', 'REST APIs'],
    courses: [
      { id: 'lpc-11', title: 'Modern HTML & Responsive CSS', duration: '10 hrs', completed: true },
      { id: 'lpc-12', title: 'JavaScript Deep Dive & Async', duration: '14 hrs', completed: true },
      { id: 'lpc-13', title: 'React Components & State Management', duration: '12 hrs', completed: false },
      { id: 'lpc-14', title: 'Backend APIs with Express & SQL', duration: '12 hrs', completed: false },
    ],
  },
  {
    id: 'lp-2',
    title: 'Artificial Intelligence & Machine Learning',
    description:
      'Build predictive models, neural networks, and intelligent systems using Python, Scikit-Learn, and TensorFlow.',
    category: 'AI & Data Science',
    difficulty: 'Advanced',
    durationHours: 56,
    durationLabel: '56 hrs',
    enrolled: true,
    status: 'In Progress',
    progress: 33,
    iconType: 'cpu',
    iconBg: '#7c3aed',
    earnedBadgeIds: ['lp-b-3'],
    earnedSuperBadgeIds: [],
    skills: ['Linear Algebra', 'Supervised Learning', 'Neural Networks', 'Scikit-Learn'],
    courses: [
      { id: 'lpc-21', title: 'Math Foundations for ML', duration: '14 hrs', completed: true },
      { id: 'lpc-22', title: 'Supervised & Unsupervised Algorithms', duration: '20 hrs', completed: false },
      { id: 'lpc-23', title: 'Deep Learning & Neural Networks', duration: '22 hrs', completed: false },
    ],
  },
  {
    id: 'lp-3',
    title: 'Data Science & Analytics',
    description:
      'Analyze real-world datasets, craft visual stories, and apply statistical inference with Pandas and SQL.',
    category: 'AI & Data Science',
    difficulty: 'Intermediate',
    durationHours: 36,
    durationLabel: '36 hrs',
    enrolled: true,
    status: 'Completed',
    progress: 100,
    iconType: 'chart',
    iconBg: '#0d9488',
    earnedBadgeIds: ['lp-b-4', 'lp-b-5', 'lp-b-6'],
    earnedSuperBadgeIds: ['lp-sb-1'],
    skills: ['Pandas', 'NumPy', 'SQL Analytics', 'Data Visualization', 'Statistics'],
    courses: [
      { id: 'lpc-31', title: 'Data Wrangling with Pandas & NumPy', duration: '12 hrs', completed: true },
      { id: 'lpc-32', title: 'Exploratory Data Analysis & Charts', duration: '12 hrs', completed: true },
      { id: 'lpc-33', title: 'SQL for Data Analytics', duration: '12 hrs', completed: true },
    ],
  },
  {
    id: 'lp-4',
    title: 'Java Programming Mastery',
    description:
      'Develop strong object-oriented design, collections, multithreading, and problem-solving skills in Java.',
    category: 'Programming',
    difficulty: 'Beginner',
    durationHours: 40,
    durationLabel: '40 hrs',
    enrolled: true,
    status: 'In Progress',
    progress: 67,
    iconType: 'code',
    iconBg: '#1d4ed8',
    earnedBadgeIds: ['lp-b-7', 'lp-b-8'],
    earnedSuperBadgeIds: [],
    skills: ['Core Java', 'OOP Principles', 'Collections Framework', 'Exception Handling'],
    courses: [
      { id: 'lpc-41', title: 'Java Syntax & Control Flow', duration: '10 hrs', completed: true },
      { id: 'lpc-42', title: 'Object-Oriented Programming in Java', duration: '15 hrs', completed: true },
      { id: 'lpc-43', title: 'Java Collections & Streams', duration: '15 hrs', completed: false },
    ],
  },
  {
    id: 'lp-5',
    title: 'Python Development',
    description:
      'Learn clean Pythonic coding, file automation, data structures, and backend scripting from scratch.',
    category: 'Programming',
    difficulty: 'Beginner',
    durationHours: 30,
    durationLabel: '30 hrs',
    enrolled: true,
    status: 'Completed',
    progress: 100,
    iconType: 'terminal',
    iconBg: '#16a34a',
    earnedBadgeIds: ['lp-b-9', 'lp-b-10'],
    earnedSuperBadgeIds: ['lp-sb-2'],
    skills: ['Python 3', 'Data Structures', 'File I/O', 'OOP', 'Unit Testing'],
    courses: [
      { id: 'lpc-51', title: 'Python Fundamentals & Functions', duration: '10 hrs', completed: true },
      { id: 'lpc-52', title: 'Python Data Structures & Modules', duration: '10 hrs', completed: true },
      { id: 'lpc-53', title: 'Automation & Mini Projects', duration: '10 hrs', completed: true },
    ],
  },
  {
    id: 'lp-6',
    title: 'Cloud Computing & DevOps',
    description:
      'Deploy scalable applications using Docker, Kubernetes, CI/CD pipelines, and cloud infrastructure.',
    category: 'Cloud & DevOps',
    difficulty: 'Intermediate',
    durationHours: 42,
    durationLabel: '42 hrs',
    enrolled: false,
    status: 'Not Started',
    progress: 0,
    iconType: 'cloud',
    iconBg: '#0284c7',
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    skills: ['Linux CLI', 'Docker', 'CI/CD', 'Cloud Architecture', 'Kubernetes'],
    courses: [
      { id: 'lpc-61', title: 'Linux & Networking Essentials', duration: '10 hrs', completed: false },
      { id: 'lpc-62', title: 'Containerization with Docker', duration: '16 hrs', completed: false },
      { id: 'lpc-63', title: 'CI/CD Pipelines & Cloud Deployment', duration: '16 hrs', completed: false },
    ],
  },
  {
    id: 'lp-7',
    title: 'UI/UX Design',
    description:
      'Design intuitive user interfaces, wireframes, design systems, and interactive prototypes.',
    category: 'Design',
    difficulty: 'Beginner',
    durationHours: 28,
    durationLabel: '28 hrs',
    enrolled: false,
    status: 'Not Started',
    progress: 0,
    iconType: 'palette',
    iconBg: '#db2777',
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    skills: ['Wireframing', 'Design Systems', 'Typography', 'Prototyping', 'Usability Testing'],
    courses: [
      { id: 'lpc-71', title: 'Visual Hierarchy & Typography', duration: '8 hrs', completed: false },
      { id: 'lpc-72', title: 'Component Systems & Prototyping', duration: '10 hrs', completed: false },
      { id: 'lpc-73', title: 'User Research & Accessibility', duration: '10 hrs', completed: false },
    ],
  },
  {
    id: 'lp-8',
    title: 'Cybersecurity Fundamentals',
    description:
      'Understand network defense, web application security, cryptography basics, and threat mitigation.',
    category: 'Cybersecurity',
    difficulty: 'Intermediate',
    durationHours: 34,
    durationLabel: '34 hrs',
    enrolled: true,
    status: 'Not Started',
    progress: 0,
    iconType: 'shield',
    iconBg: '#dc2626',
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    skills: ['Network Security', 'OWASP Top 10', 'Cryptography', 'Vulnerability Analysis'],
    courses: [
      { id: 'lpc-81', title: 'Security Principles & Networking', duration: '10 hrs', completed: false },
      { id: 'lpc-82', title: 'Web Application Security (OWASP)', duration: '12 hrs', completed: false },
      { id: 'lpc-83', title: 'Cryptography & Threat Detection', duration: '12 hrs', completed: false },
    ],
  },
];

export const LEARNING_PATH_CATEGORIES = [
  'All',
  'Development',
  'AI & Data Science',
  'Programming',
  'Cloud & DevOps',
  'Design',
  'Cybersecurity',
];
