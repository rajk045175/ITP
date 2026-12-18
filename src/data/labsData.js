export function computeLabsBadgesSummary(labs = [], studentId = null) {
  if (!Array.isArray(labs)) {
    return { enrolled: 0, completed: 0, badges: 0, superBadges: 0 };
  }

  const studentLabs = studentId
    ? labs.filter((lab) => !lab.studentId || lab.studentId === studentId)
    : labs;

  const uniqueBadgeIds = new Set();
  const uniqueSuperBadgeIds = new Set();
  let completedCount = 0;

  studentLabs.forEach((lab) => {
    if (lab.status === 'Completed' || Number(lab.progress) >= 100) {
      completedCount += 1;
    }

    if (Array.isArray(lab.earnedBadgeIds)) {
      lab.earnedBadgeIds.forEach((id) => uniqueBadgeIds.add(id));
    } else if (Number(lab.badges) > 0) {
      for (let i = 0; i < Number(lab.badges); i += 1) {
        uniqueBadgeIds.add(`${lab.id}-badge-${i + 1}`);
      }
    }

    if (Array.isArray(lab.earnedSuperBadgeIds)) {
      lab.earnedSuperBadgeIds.forEach((id) => uniqueSuperBadgeIds.add(id));
    } else if (Number(lab.superBadges) > 0) {
      for (let i = 0; i < Number(lab.superBadges); i += 1) {
        uniqueSuperBadgeIds.add(`${lab.id}-super-${i + 1}`);
      }
    }
  });

  return {
    enrolled: studentLabs.length,
    completed: completedCount,
    badges: uniqueBadgeIds.size,
    superBadges: uniqueSuperBadgeIds.size,
  };
}

const DEFAULT_WEEKS = [
  {
    id: 'week-1',
    title: 'Week 1 – Linked List',
    completion: 100,
    groups: [
      {
        name: 'Concept Builder',
        icon: 'file',
        sessions: [
          {
            id: 's-101',
            title: '1. SRIT_2029_Data Structures_Week 1_MCQ',
            startDate: '1 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 30,
            questions: 15,
            marks: 15,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:18:36',
                testScore: '9.00 / 15.00',
                result: 'Pass',
                minPassMark: '0.15',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '-',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'MCQ',
                    score: '9.00',
                    average: '13.35',
                    top: '15.00',
                    least: '7.00',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        name: 'Skill Builder',
        icon: 'code',
        sessions: [
          {
            id: 's-102',
            title: '2. Singly Linked List Insertion & Traversal',
            startDate: '3 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 45,
            questions: 3,
            marks: 30,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:31:12',
                testScore: '28.00 / 30.00',
                result: 'Pass',
                minPassMark: '10.00',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '0',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'Coding',
                    score: '28.00',
                    average: '22.40',
                    top: '30.00',
                    least: '10.00',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        name: 'Challenge Yourself',
        icon: 'trophy',
        sessions: [
          {
            id: 's-103',
            title: '3. Cycle Detection & Reversal Challenge',
            startDate: '5 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 40,
            questions: 2,
            marks: 20,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:26:45',
                testScore: '18.00 / 20.00',
                result: 'Pass',
                minPassMark: '8.00',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '0',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'Problem Solving',
                    score: '18.00',
                    average: '14.20',
                    top: '20.00',
                    least: '4.00',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        name: 'Practice At Home',
        icon: 'home',
        sessions: [
          {
            id: 's-104',
            title: '4. Doubly Linked List Practice Set',
            startDate: '7 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 30,
            questions: 4,
            marks: 20,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:21:08',
                testScore: '20.00 / 20.00',
                result: 'Pass',
                minPassMark: '6.00',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '-',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'Practice',
                    score: '20.00',
                    average: '16.50',
                    top: '20.00',
                    least: '5.00',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'week-2',
    title: 'Week 2 – Array And Linked List',
    completion: 100,
    groups: [
      {
        name: 'Concept Builder',
        icon: 'file',
        sessions: [
          {
            id: 's-201',
            title: '1. Dynamic Arrays & Memory Allocation',
            startDate: '10 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 25,
            questions: 15,
            marks: 15,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:15:40',
                testScore: '13.00 / 15.00',
                result: 'Pass',
                minPassMark: '5.00',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '-',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'MCQ',
                    score: '13.00',
                    average: '11.20',
                    top: '15.00',
                    least: '6.00',
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        name: 'Skill Builder',
        icon: 'code',
        sessions: [
          {
            id: 's-202',
            title: '2. Two Pointer & Prefix Sum Lab',
            startDate: '12 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 45,
            questions: 3,
            marks: 30,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:34:19',
                testScore: '27.00 / 30.00',
                result: 'Pass',
                minPassMark: '10.00',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '0',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'Coding',
                    score: '27.00',
                    average: '21.80',
                    top: '30.00',
                    least: '8.00',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'week-3',
    title: 'Week 3 – Stacks & Queues',
    completion: 85,
    groups: [
      {
        name: 'Concept Builder',
        icon: 'file',
        sessions: [
          {
            id: 's-301',
            title: '1. Stack Applications & Infix to Postfix',
            startDate: '18 Jan, 26',
            endDate: '31 May, 26',
            status: 'Test Completed',
            durationMin: 30,
            questions: 15,
            marks: 15,
            attempts: [
              {
                attemptNo: '01',
                timeSpent: '00:19:52',
                testScore: '14.00 / 15.00',
                result: 'Pass',
                minPassMark: '5.00',
                ipAddress: '2409:40f4:2118:d56e:b3cfe:984:fb59:25cf',
                tabSwitch: '-',
                browser: 'Chrome',
                comparison: [
                  {
                    section: 'MCQ',
                    score: '14.00',
                    average: '12.10',
                    top: '15.00',
                    least: '5.00',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

export const MY_LABS_CATALOG = [
  {
    id: 'lab-1',
    studentId: '19112022',
    title: '2029_II_Data Structures_CSE A',
    subtitle: 'Virtual Lab • CSE • 2029 Batch',
    category: 'Data Structures',
    iconType: 'flask',
    iconBg: '#1d4ed8',
    progress: 97,
    status: 'Active',
    validityStatus: 'Active • Ends 31 May, 26',
    isExpired: false,
    testsCount: 43,
    practiceCount: 16,
    startDate: '1 Jan, 26',
    endDate: '31 May, 26',
    badges: 0,
    superBadges: 0,
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    recentlyViewed: true,
    weeks: DEFAULT_WEEKS,
  },
  {
    id: 'lab-2',
    studentId: '19112022',
    title: '2027_Java Programming & OOP Lab',
    subtitle: 'Coding Lab • CSE • 2027 Batch',
    category: 'Java & OOP',
    iconType: 'code',
    iconBg: '#6d28d9',
    progress: 78,
    status: 'Active',
    validityStatus: 'Active • Ends 30 Jun, 26',
    isExpired: false,
    testsCount: 28,
    practiceCount: 12,
    startDate: '10 Jan, 26',
    endDate: '30 Jun, 26',
    badges: 4,
    superBadges: 1,
    earnedBadgeIds: ['b-java-1', 'b-java-2', 'b-java-3', 'b-java-4'],
    earnedSuperBadgeIds: ['sb-java-1'],
    recentlyViewed: true,
    weeks: DEFAULT_WEEKS,
  },
  {
    id: 'lab-3',
    studentId: '19112022',
    title: '2027_DBMS & SQL Query Lab',
    subtitle: 'Database Lab • CSE • 2027 Batch',
    category: 'Database',
    iconType: 'db',
    iconBg: '#0f766e',
    progress: 100,
    status: 'Completed',
    validityStatus: 'Completed',
    isExpired: false,
    testsCount: 20,
    practiceCount: 10,
    startDate: '05 Dec, 25',
    endDate: '20 Apr, 26',
    badges: 6,
    superBadges: 2,
    earnedBadgeIds: ['b-dbms-1', 'b-dbms-2', 'b-dbms-3', 'b-dbms-4', 'b-dbms-5', 'b-dbms-6'],
    earnedSuperBadgeIds: ['sb-dbms-1', 'sb-dbms-2'],
    recentlyViewed: true,
    weeks: DEFAULT_WEEKS,
  },
  {
    id: 'lab-4',
    studentId: '19112022',
    title: '2027_Python Problem Solving Lab',
    subtitle: 'Coding Lab • CSE • 2027 Batch',
    category: 'Python',
    iconType: 'code',
    iconBg: '#2563eb',
    progress: 100,
    status: 'Completed',
    validityStatus: 'Completed',
    isExpired: false,
    testsCount: 24,
    practiceCount: 14,
    startDate: '01 Sep, 25',
    endDate: '15 Dec, 25',
    badges: 4,
    superBadges: 0,
    earnedBadgeIds: ['b-py-1', 'b-py-2', 'b-py-3', 'b-py-4'],
    earnedSuperBadgeIds: [],
    recentlyViewed: false,
    weeks: DEFAULT_WEEKS,
  },
  {
    id: 'lab-5',
    studentId: '19112022',
    title: '2026_Operating Systems Shell Lab',
    subtitle: 'System Lab • CSE • 2027 Batch',
    category: 'Operating Systems',
    iconType: 'terminal',
    iconBg: '#334155',
    progress: 45,
    status: 'Expired',
    validityStatus: 'Validity Expired',
    isExpired: true,
    testsCount: 16,
    practiceCount: 8,
    startDate: '01 Jul, 25',
    endDate: '30 Nov, 25',
    badges: 0,
    superBadges: 0,
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    recentlyViewed: false,
    weeks: DEFAULT_WEEKS,
  },
  {
    id: 'lab-6',
    studentId: '19112022',
    title: '2027_Web Technology Fullstack Lab',
    subtitle: 'Web Lab • CSE • 2027 Batch',
    category: 'Web Development',
    iconType: 'flask',
    iconBg: '#7c3aed',
    progress: 62,
    status: 'Active',
    validityStatus: 'Active • Ends 15 Jul, 26',
    isExpired: false,
    testsCount: 18,
    practiceCount: 10,
    startDate: '15 Feb, 26',
    endDate: '15 Jul, 26',
    badges: 0,
    superBadges: 0,
    earnedBadgeIds: [],
    earnedSuperBadgeIds: [],
    recentlyViewed: false,
    weeks: DEFAULT_WEEKS,
  },
];
