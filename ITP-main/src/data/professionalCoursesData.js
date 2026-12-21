export const PROFESSIONAL_COURSES = [
  {
    id: 'pro-aiml',
    title: 'Artificial Intelligence & Machine Learning',
    category: 'AI & Data Science',
    fee: 20000,
    feeFormatted: '₹20,000',
    durationLabel: '3 months',
    durationMonths: 3,
    durationDays: 90,
    difficulty: 'Advanced',
    level: 'Industry Track',
    coverGradient: 'linear-gradient(135deg, #0b1644 0%, #3730a3 55%, #6d28d9 100%)',
    description:
      'Master supervised and unsupervised learning, neural networks, NLP, and model deployment with hands-on Python projects and real-world datasets.',
    skills: [
      'Python',
      'Scikit-Learn',
      'TensorFlow',
      'Deep Learning',
      'NLP',
      'Model Deployment',
    ],
    learningOutcomes: [
      'Build, evaluate, and tune end-to-end supervised and unsupervised ML pipelines.',
      'Design neural networks and NLP models using TensorFlow and PyTorch concepts.',
      'Package and serve trained models via REST APIs for production readiness.',
    ],
    requirements: [
      'Basic programming familiarity in Python or C/Java.',
      'Understanding of high-school algebra and probability.',
    ],
    assessmentDetails:
      '5 module checkpoints, 3 applied lab assignments, and 1 evaluated capstone deployment.',
    certificateDetails:
      'Verified CraffixLMS Professional Completion Certificate unlocked upon 100% module completion.',
    trainer: {
      name: 'Dr. Arvind Narayanan',
      role: 'Lead AI Architect (Demo Mentor)',
    },
    modules: [
      {
        id: 'aiml-1',
        title: 'Python for Data Science & Linear Algebra',
        topics: ['NumPy & Pandas', 'Vector Spaces & Matrices', 'Data Cleaning & EDA'],
        exercise: 'Exploratory analysis on a 50k-row student placement dataset',
        project: 'Automated EDA Summary Generator',
      },
      {
        id: 'aiml-2',
        title: 'Supervised & Unsupervised Machine Learning',
        topics: ['Regression & Classification', 'Tree Ensembles', 'K-Means & PCA'],
        exercise: 'Hyperparameter tuning with GridSearchCV',
        project: 'Customer Churn Prediction Engine',
      },
      {
        id: 'aiml-3',
        title: 'Neural Networks & Deep Learning',
        topics: ['Backpropagation', 'CNNs for Vision', 'Regularization & Dropout'],
        exercise: 'Train an image classifier in TensorFlow',
        project: 'Defect Detection Vision Prototype',
      },
      {
        id: 'aiml-4',
        title: 'Natural Language Processing & Transformers',
        topics: ['Tokenization & Embeddings', 'Sequence Models', 'Attention Basics'],
        exercise: 'Sentiment classification on product reviews',
        project: 'Resume Skill Extraction Pipeline',
      },
      {
        id: 'aiml-5',
        title: 'MLOps & Capstone Deployment',
        topics: ['Model Serialization', 'FastAPI Serving', 'Monitoring Drift'],
        exercise: 'Containerize an inference endpoint',
        project: 'End-to-End Deployed ML Capstone',
      },
    ],
  },
  {
    id: 'pro-fullstack',
    title: 'Full Stack Development',
    category: 'Web Engineering',
    fee: 15000,
    feeFormatted: '₹15,000',
    durationLabel: '2.5 months',
    durationMonths: 2.5,
    durationDays: 75,
    difficulty: 'Intermediate',
    level: 'Industry Track',
    coverGradient: 'linear-gradient(135deg, #081236 0%, #1d4ed8 60%, #4f46e5 100%)',
    description:
      'Build scalable, production-grade web applications using React, Node.js, Express, PostgreSQL/MongoDB, REST APIs, and automated testing.',
    skills: [
      'React.js',
      'Node.js',
      'Express',
      'SQL & NoSQL',
      'REST APIs',
      'System Design',
    ],
    learningOutcomes: [
      'Architect responsive, accessible React SPAs with clean state management.',
      'Build secure Node.js + Express REST APIs with JWT authentication.',
      'Model relational and document databases and deploy full-stack apps.',
    ],
    requirements: [
      'Basic HTML, CSS, and JavaScript syntax familiarity.',
      'Laptop with Node.js 18+ and Git installed.',
    ],
    assessmentDetails:
      '5 hands-on coding labs, API design review, and a full-stack capstone project.',
    certificateDetails:
      'Verified CraffixLMS Full Stack Certificate unlocked at 100% completion.',
    trainer: {
      name: 'Priya Subramanian',
      role: 'Principal Full Stack Engineer (Demo Mentor)',
    },
    modules: [
      {
        id: 'fsd-1',
        title: 'Modern JavaScript & Responsive UI',
        topics: ['ES6+ Async/Await', 'Flexbox & CSS Grid', 'Semantic Accessibility'],
        exercise: 'Build a responsive analytics dashboard layout',
        project: 'Interactive Task & Kanban Board',
      },
      {
        id: 'fsd-2',
        title: 'React Component Architecture & State',
        topics: ['Hooks & Custom Hooks', 'Routing & Context', 'Performance Memoization'],
        exercise: 'Refactor a multi-view app with custom hooks',
        project: 'E-Learning Catalog Frontend',
      },
      {
        id: 'fsd-3',
        title: 'Node.js, Express & Authentication',
        topics: ['Middleware & Routing', 'JWT & RBAC', 'Input Validation'],
        exercise: 'Implement role-based auth middleware',
        project: 'Secure Auth Microservice',
      },
      {
        id: 'fsd-4',
        title: 'Database Modeling & RESTful Services',
        topics: ['PostgreSQL Joins & Indexes', 'MongoDB Schemas', 'Pagination & Filtering'],
        exercise: 'Design normalized tables for order management',
        project: 'Inventory & Orders REST API',
      },
      {
        id: 'fsd-5',
        title: 'Production Deployment & Capstone',
        topics: ['Environment Configs', 'Automated Testing', 'CI/CD Hosting'],
        exercise: 'Write integration tests for core endpoints',
        project: 'Full Stack Capstone Application',
      },
    ],
  },
  {
    id: 'pro-cyber',
    title: 'Cybersecurity',
    category: 'Security & Networks',
    fee: 18000,
    feeFormatted: '₹18,000',
    durationLabel: '3 months',
    durationMonths: 3,
    durationDays: 90,
    difficulty: 'Intermediate',
    level: 'Industry Track',
    coverGradient: 'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4338ca 100%)',
    description:
      'Learn network defense, ethical hacking, OWASP Top 10 vulnerability assessment, SIEM monitoring, and incident response frameworks.',
    skills: [
      'Network Security',
      'OWASP Top 10',
      'Penetration Testing',
      'Linux Security',
      'SIEM & SOC',
      'Cryptography',
    ],
    learningOutcomes: [
      'Analyze network traffic and harden Linux/cloud hosts against common exploits.',
      'Identify and remediate OWASP Top 10 web application vulnerabilities.',
      'Execute structured incident triage using SIEM logs and response playbooks.',
    ],
    requirements: [
      'Foundational knowledge of computer networks and operating systems.',
    ],
    assessmentDetails:
      '5 practical security labs, vulnerability report submission, and SOC simulation.',
    certificateDetails:
      'Verified CraffixLMS Cybersecurity Track Certificate unlocked at 100% completion.',
    trainer: {
      name: 'Karthikeyan R',
      role: 'Security Operations Lead (Demo Mentor)',
    },
    modules: [
      {
        id: 'sec-1',
        title: 'Networking Fundamentals & Packet Analysis',
        topics: ['TCP/IP & DNS', 'Wireshark Capture', 'Firewalls & IDS'],
        exercise: 'Inspect anomalous traffic in PCAP captures',
        project: 'Network Traffic Baseline Report',
      },
      {
        id: 'sec-2',
        title: 'Cryptography & Identity Management',
        topics: ['Symmetric/Asymmetric Crypto', 'TLS Handshake', 'OAuth2 & IAM'],
        exercise: 'Configure TLS certificates and key rotation',
        project: 'Zero-Trust Access Policy Blueprint',
      },
      {
        id: 'sec-3',
        title: 'Web Application Security (OWASP Top 10)',
        topics: ['SQLi & XSS Defense', 'CSRF & SSRF', 'Secure Headers'],
        exercise: 'Patch vulnerable endpoints in a sample web app',
        project: 'OWASP Audit & Remediation Report',
      },
      {
        id: 'sec-4',
        title: 'Vulnerability Assessment & Pen-Testing',
        topics: ['Reconnaissance', 'Scanning & Enumeration', 'Exploit Verification'],
        exercise: 'Conduct a controlled lab vulnerability scan',
        project: 'Executive Pen-Test Findings Deck',
      },
      {
        id: 'sec-5',
        title: 'SOC Operations & Incident Response',
        topics: ['SIEM Correlation', 'Threat Hunting', 'Incident Playbooks'],
        exercise: 'Triage a simulated credential stuffing incident',
        project: 'SOC Incident Response Playbook',
      },
    ],
  },
  {
    id: 'pro-cloud',
    title: 'Cloud Computing & DevOps',
    category: 'Cloud & Infrastructure',
    fee: 16000,
    feeFormatted: '₹16,000',
    durationLabel: '2 months',
    durationMonths: 2,
    durationDays: 60,
    difficulty: 'Beginner to Intermediate',
    level: 'Industry Track',
    coverGradient: 'linear-gradient(135deg, #082f49 0%, #1e40af 55%, #5b21b6 100%)',
    description:
      'Design resilient cloud architectures and automate CI/CD pipelines using AWS, Docker, Kubernetes, Terraform, and observability tooling.',
    skills: [
      'AWS',
      'Docker',
      'Kubernetes',
      'CI/CD Pipelines',
      'Terraform',
      'Linux & Monitoring',
    ],
    learningOutcomes: [
      'Provision scalable cloud infrastructure on AWS using Terraform IaC.',
      'Containerize applications with Docker and orchestrate with Kubernetes.',
      'Automate build, test, and deployment workflows with CI/CD pipelines.',
    ],
    requirements: [
      'Basic Linux command-line comfort and Git fundamentals.',
    ],
    assessmentDetails:
      '5 infrastructure labs, Terraform config review, and automated CI/CD capstone.',
    certificateDetails:
      'Verified CraffixLMS Cloud & DevOps Certificate unlocked at 100% completion.',
    trainer: {
      name: 'Meenakshi Sundaram',
      role: 'Staff Cloud Infrastructure Engineer (Demo Mentor)',
    },
    modules: [
      {
        id: 'cld-1',
        title: 'Cloud Architecture & AWS Core Services',
        topics: ['IAM & VPC', 'EC2, S3 & RDS', 'High Availability Design'],
        exercise: 'Design a multi-AZ VPC architecture',
        project: 'Highly Available Web Hosting Blueprint',
      },
      {
        id: 'cld-2',
        title: 'Containerization with Docker',
        topics: ['Dockerfiles & Layers', 'Multi-stage Builds', 'Docker Compose'],
        exercise: 'Optimize a Node/React image under 150MB',
        project: 'Containerized Multi-Service App',
      },
      {
        id: 'cld-3',
        title: 'Kubernetes Orchestration & Scaling',
        topics: ['Pods, Deployments & Services', 'ConfigMaps & Secrets', 'HPA Scaling'],
        exercise: 'Deploy rolling updates with zero downtime',
        project: 'Kubernetes Microservice Cluster Config',
      },
      {
        id: 'cld-4',
        title: 'Infrastructure as Code with Terraform',
        topics: ['Providers & State', 'Reusable Modules', 'Remote Backends'],
        exercise: 'Provision VPC and storage via Terraform',
        project: 'Automated Cloud Environment Stack',
      },
      {
        id: 'cld-5',
        title: 'CI/CD Automation & Observability',
        topics: ['GitHub Actions', 'Metrics & Logging', 'Alerting Rules'],
        exercise: 'Build an automated lint-test-deploy workflow',
        project: 'End-to-End DevOps Delivery Pipeline',
      },
    ],
  },
];

export function calculateCourseDeadline(startIsoDate, durationDays) {
  const start = startIsoDate ? new Date(startIsoDate) : new Date();
  const deadline = new Date(start.getTime());
  deadline.setDate(deadline.getDate() + (Number(durationDays) || 60));
  return deadline.toISOString();
}

export function getRemainingDays(deadlineIso) {
  if (!deadlineIso) return null;
  const now = new Date();
  const end = new Date(deadlineIso);
  const diffMs = end.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const STORAGE_KEY_PREFIX = 'craffix_pro_courses_';

export function loadProCoursesEnrollment(registerNumber) {
  const key = `${STORAGE_KEY_PREFIX}${registerNumber || 'default'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {};
}

export function saveProCoursesEnrollment(registerNumber, data) {
  const key = `${STORAGE_KEY_PREFIX}${registerNumber || 'default'}`;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}
