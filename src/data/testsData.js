export function computeTestsBadgesSummary(tests = [], studentId = null) {
  if (!Array.isArray(tests)) {
    return { enrolled: 0, completed: 0, badges: 0, superBadges: 0 };
  }

  const studentTests = studentId
    ? tests.filter((t) => !t.studentId || t.studentId === studentId)
    : tests;

  const uniqueBadgeIds = new Set();
  const uniqueSuperBadgeIds = new Set();
  let completedCount = 0;

  studentTests.forEach((test) => {
    if (test.status === 'Completed' || Number(test.progress) >= 100) {
      completedCount += 1;
    }

    if (Array.isArray(test.earnedBadgeIds)) {
      test.earnedBadgeIds.forEach((id) => uniqueBadgeIds.add(id));
    } else if (Number(test.badges) > 0) {
      for (let i = 0; i < Number(test.badges); i += 1) {
        uniqueBadgeIds.add(`${test.id}-badge-${i + 1}`);
      }
    }

    if (Array.isArray(test.earnedSuperBadgeIds)) {
      test.earnedSuperBadgeIds.forEach((id) => uniqueSuperBadgeIds.add(id));
    } else if (Number(test.superBadges) > 0) {
      for (let i = 0; i < Number(test.superBadges); i += 1) {
        uniqueSuperBadgeIds.add(`${test.id}-super-${i + 1}`);
      }
    }
  });

  return {
    enrolled: studentTests.length,
    completed: completedCount,
    badges: uniqueBadgeIds.size,
    superBadges: uniqueSuperBadgeIds.size,
  };
}

export const MY_TESTS_CATALOG = [
  {
    id: 'test-1',
    studentId: '19112022',
    title: '2027_Amazon_Company Specific Mock Assessment',
    company: 'Amazon',
    iconType: 'doc',
    iconBg: '#7c3aed',
    progress: 0,
    status: 'Not Started',
    assessmentsCount: 3,
    practiceTestsCount: 0,
    startDate: '19 May, 26',
    endDate: '31 Dec, 26',
    badges: 0,
    superBadges: 0,
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    assessments: [
      {
        id: 'ta-101',
        title: '1. 2025_Amazon_SDE_Test 1',
        startDate: '19 May 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'Technical MCQ', questions: 20, duration: 20, marks: 20 },
          { sNo: 2, name: 'Coding', questions: 3, duration: 70, marks: 30 },
        ],
        attempts: [],
      },
      {
        id: 'ta-102',
        title: '2. 2025_Amazon_SDE_Test 2',
        startDate: '19 May 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'Data Structures & Algorithms', questions: 2, duration: 60, marks: 40 },
          { sNo: 2, name: 'Debugging', questions: 7, duration: 20, marks: 14 },
        ],
        attempts: [],
      },
      {
        id: 'ta-103',
        title: '3. 2025_Amazon_SDE_Test 3',
        startDate: '19 May 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'System Design MCQ', questions: 15, duration: 20, marks: 15 },
          { sNo: 2, name: 'Coding Challenge', questions: 2, duration: 60, marks: 35 },
        ],
        attempts: [],
      },
    ],
  },
  {
    id: 'test-2',
    studentId: '19112022',
    title: '2027_E-con Systems_Company Specific Mock Assessment',
    company: 'E-con Systems',
    iconType: 'terminal',
    iconBg: '#2563eb',
    progress: 0,
    status: 'Not Started',
    assessmentsCount: 3,
    practiceTestsCount: 0,
    startDate: '19 May, 26',
    endDate: '31 Dec, 26',
    badges: 0,
    superBadges: 0,
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    assessments: [
      {
        id: 'ta-201',
        title: '1. Embedded & C Programming Test 1',
        startDate: '19 May 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'C & Pointers MCQ', questions: 25, duration: 25, marks: 25 },
          { sNo: 2, name: 'Bit Manipulation Coding', questions: 2, duration: 45, marks: 25 },
        ],
        attempts: [],
      },
      {
        id: 'ta-202',
        title: '2. Embedded Systems Aptitude Test 2',
        startDate: '19 May 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'Aptitude & Logic', questions: 20, duration: 25, marks: 20 },
          { sNo: 2, name: 'OS & Microcontrollers', questions: 15, duration: 20, marks: 15 },
        ],
        attempts: [],
      },
      {
        id: 'ta-203',
        title: '3. Full Stack & C++ Assessment 3',
        startDate: '19 May 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'C++ OOP Concepts', questions: 20, duration: 20, marks: 20 },
          { sNo: 2, name: 'Problem Solving', questions: 2, duration: 60, marks: 30 },
        ],
        attempts: [],
      },
    ],
  },
  {
    id: 'test-3',
    studentId: '19112022',
    title: '2027_Zoho_Company Specific Mock Assessment',
    company: 'Zoho',
    iconType: 'terminal',
    iconBg: '#0f766e',
    progress: 33,
    status: 'In Progress',
    assessmentsCount: 3,
    practiceTestsCount: 2,
    startDate: '10 Jun, 26',
    endDate: '31 Dec, 26',
    badges: 2,
    superBadges: 0,
    earnedBadgeIds: ['tb-zoho-1', 'tb-zoho-2'],
    earnedSuperBadgeIds: [],
    assessments: [
      {
        id: 'ta-301',
        title: '1. Zoho Round 1 — C Output & Aptitude',
        startDate: '10 Jun 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: true,
        maxAttempts: 2,
        sections: [
          { sNo: 1, name: 'General Aptitude', questions: 15, duration: 20, marks: 15 },
          { sNo: 2, name: 'C Code Tracing', questions: 15, duration: 25, marks: 15 },
        ],
        attempts: [
          {
            attemptNo: 1,
            attemptedOn: '14 Jun 26, 02:15 PM',
            score: '26 / 30',
            percentage: '87%',
            status: 'Completed',
          },
        ],
      },
      {
        id: 'ta-302',
        title: '2. Zoho Round 2 — Short Programming',
        startDate: '10 Jun 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 2,
        sections: [
          { sNo: 1, name: 'Array & Matrix Problems', questions: 4, duration: 90, marks: 40 },
        ],
        attempts: [],
      },
      {
        id: 'ta-303',
        title: '3. Zoho Round 3 — Low Level Design',
        startDate: '10 Jun 26',
        endDate: '31 Dec 26',
        deadline: '31 Dec 26 | 11:59 PM (GMT +05:30)',
        completed: false,
        maxAttempts: 1,
        sections: [
          { sNo: 1, name: 'Application Design', questions: 1, duration: 120, marks: 50 },
        ],
        attempts: [],
      },
    ],
  },
  {
    id: 'test-4',
    studentId: '19112022',
    title: '2027_TCS NQT_Company Specific Mock Test',
    company: 'TCS',
    iconType: 'doc',
    iconBg: '#1d4ed8',
    progress: 100,
    status: 'Completed',
    assessmentsCount: 2,
    practiceTestsCount: 1,
    startDate: '01 May, 26',
    endDate: '30 Jun, 26',
    badges: 3,
    superBadges: 1,
    earnedBadgeIds: ['tb-tcs-1', 'tb-tcs-2', 'tb-tcs-3'],
    earnedSuperBadgeIds: ['tsb-tcs-1'],
    assessments: [
      {
        id: 'ta-401',
        title: '1. TCS NQT Foundation Section',
        startDate: '01 May 26',
        endDate: '30 Jun 26',
        deadline: '30 Jun 26 | 11:59 PM (GMT +05:30)',
        completed: true,
        maxAttempts: 2,
        sections: [
          { sNo: 1, name: 'Numerical Ability', questions: 20, duration: 25, marks: 20 },
          { sNo: 2, name: 'Reasoning & Verbal', questions: 30, duration: 30, marks: 30 },
        ],
        attempts: [
          {
            attemptNo: 1,
            attemptedOn: '18 May 26, 11:00 AM',
            score: '45 / 50',
            percentage: '90%',
            status: 'Completed',
          },
        ],
      },
      {
        id: 'ta-402',
        title: '2. TCS NQT Advanced Coding',
        startDate: '01 May 26',
        endDate: '30 Jun 26',
        deadline: '30 Jun 26 | 11:59 PM (GMT +05:30)',
        completed: true,
        maxAttempts: 2,
        sections: [
          { sNo: 1, name: 'Advanced Coding', questions: 2, duration: 55, marks: 40 },
        ],
        attempts: [
          {
            attemptNo: 1,
            attemptedOn: '20 May 26, 03:40 PM',
            score: '36 / 40',
            percentage: '90%',
            status: 'Completed',
          },
        ],
      },
    ],
  },
];
