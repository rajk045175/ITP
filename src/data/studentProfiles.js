import { STUDENT_PROFILE } from './dashboardData';

export const AUTHORIZED_STUDENTS = {
  'firstyear@srit.edu': {
    ...STUDENT_PROFILE,
    name: 'MURUGA',
    shortName: 'MURUGA',
    email: 'firstyear@srit.edu',
    registerNumber: '25110104',
    degree: 'B.E - CSE',
    degreeShort: 'B.E',
    department: 'Computer Science & Engineering (CSE)',
    campus: 'Coimbatore - 10',
    batch: '2029',
    academicYear: 1,
    yearLabel: '1st Year',
    semester: 'Semester 1',
    cgpa: '9.10',
    rank: '#4 in 1st Year Batch',
    phone: '+91 98421 11204',
    studentTag: 'First-Year Foundation • 2029',
    linkedin: 'https://linkedin.com/in/ananya-srit',
    github: 'https://github.com/ananya-2029',
    languagesKnown: 'English, Tamil',
    interests: 'Problem Solving, C Programming, Python, Web Basics',
    password: 'Demo@123',
  },
  'secondyear@srit.edu': {
    ...STUDENT_PROFILE,
    name: 'KARTHIK S',
    shortName: 'KARTHIK',
    email: 'secondyear@srit.edu',
    registerNumber: '24110218',
    batch: '2028',
    academicYear: 2,
    yearLabel: '2nd Year',
    semester: 'Semester 3',
    cgpa: '8.65',
    rank: '#14 in 2nd Year Batch',
    studentTag: 'Core CS Track • 2028',
    password: 'Demo@123',
  },
  'demo.student@srit.edu': {
    ...STUDENT_PROFILE,
    email: 'demo.student@srit.edu',
    academicYear: 3,
    yearLabel: '3rd Year',
    password: 'Demo@123',
  },
  'fourthyear@srit.edu': {
    ...STUDENT_PROFILE,
    name: 'DIVYA B',
    shortName: 'DIVYA',
    email: 'fourthyear@srit.edu',
    registerNumber: '22110409',
    batch: '2026',
    academicYear: 4,
    yearLabel: '4th Year',
    semester: 'Semester 7',
    cgpa: '9.02',
    rank: '#6 in Final Year',
    studentTag: 'Placement Ready • 2026',
    password: 'Demo@123',
  },
};

export function resolveStudentByEmail(email) {
  if (!email) return null;
  const key = email.trim().toLowerCase();
  return AUTHORIZED_STUDENTS[key] || null;
}

export function getPortalConfig(academicYear = 3) {
  const year = Number(academicYear) || 3;
  return {
    academicYear: year,
    isFirstYear: year === 1,
    isSecondYear: year === 2,
    showDrives: year >= 3,
    showCompanyTests: year !== 2,
    showCodeXLab: year === 2 || year === 3,
    bugHunterDifficulty: year === 1 ? 'Beginner' : year === 2 ? 'Intermediate' : 'Advanced',
    portalTitle:
      year === 1
        ? 'First-Year Foundation Portal'
        : year === 2
        ? 'Second-Year Discovery Portal'
        : year === 3
        ? 'Third-Year Placement Portal'
        : 'Final-Year Placement Portal',
  };
}
