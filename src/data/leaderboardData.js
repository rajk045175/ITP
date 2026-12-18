export const SCORING_RULES = {
  course: 100,
  lab: 75,
  test: 50,
  badge: 25,
};

export const RAW_LEADERBOARD_STUDENTS = [
  {
    id: 'stu-1',
    name: 'Aarav Krishnan',
    registerNumber: '71382302004',
    department: 'CSE',
    academicYear: '2026-2027',
    allTime: { courses: 14, labs: 11, tests: 18, badges: 22 },
    month: { courses: 3, labs: 3, tests: 5, badges: 6 },
    week: { courses: 1, labs: 1, tests: 2, badges: 2 },
  },
  {
    id: 'stu-2',
    name: 'Divya Bharathi S',
    registerNumber: '71382302031',
    department: 'IT',
    academicYear: '2026-2027',
    allTime: { courses: 13, labs: 10, tests: 16, badges: 20 },
    month: { courses: 3, labs: 2, tests: 4, badges: 5 },
    week: { courses: 1, labs: 1, tests: 1, badges: 2 },
  },
  {
    id: 'stu-3',
    name: 'Karthik Rajendran',
    registerNumber: '71382302058',
    department: 'CSE',
    academicYear: '2026-2027',
    allTime: { courses: 12, labs: 10, tests: 15, badges: 18 },
    month: { courses: 2, labs: 2, tests: 4, badges: 5 },
    week: { courses: 1, labs: 0, tests: 2, badges: 1 },
  },
  {
    id: 'stu-4',
    name: 'Sneha Narayanan',
    registerNumber: '71382303019',
    department: 'ECE',
    academicYear: '2026-2027',
    allTime: { courses: 11, labs: 9, tests: 14, badges: 17 },
    month: { courses: 2, labs: 2, tests: 3, badges: 4 },
    week: { courses: 1, labs: 1, tests: 1, badges: 1 },
  },
  {
    id: 'stu-5',
    name: 'MURUGAN',
    registerNumber: '19112022',
    department: 'CSE',
    academicYear: '2026-2027',
    isCurrentUser: true,
    allTime: { courses: 10, labs: 9, tests: 13, badges: 16 },
    month: { courses: 2, labs: 2, tests: 4, badges: 5 },
    week: { courses: 1, labs: 1, tests: 2, badges: 2 },
  },
  {
    id: 'stu-6',
    name: 'Praveen Kumar M',
    registerNumber: '71382304012',
    department: 'EEE',
    academicYear: '2026-2027',
    allTime: { courses: 10, labs: 8, tests: 12, badges: 15 },
    month: { courses: 2, labs: 1, tests: 3, badges: 4 },
    week: { courses: 0, labs: 1, tests: 2, badges: 1 },
  },
  {
    id: 'stu-7',
    name: 'Nivetha Balasubramanian',
    registerNumber: '71382305027',
    department: 'IT',
    academicYear: '2026-2027',
    allTime: { courses: 9, labs: 8, tests: 12, badges: 14 },
    month: { courses: 2, labs: 2, tests: 2, badges: 3 },
    week: { courses: 1, labs: 0, tests: 1, badges: 1 },
  },
  {
    id: 'stu-8',
    name: 'Vigneshwaran T',
    registerNumber: '71382302112',
    department: 'CSE',
    academicYear: '2026-2027',
    allTime: { courses: 9, labs: 7, tests: 11, badges: 13 },
    month: { courses: 1, labs: 2, tests: 3, badges: 3 },
    week: { courses: 0, labs: 1, tests: 1, badges: 2 },
  },
  {
    id: 'stu-9',
    name: 'Harini Subramanian',
    registerNumber: '71382303044',
    department: 'ECE',
    academicYear: '2026-2027',
    allTime: { courses: 8, labs: 7, tests: 11, badges: 12 },
    month: { courses: 2, labs: 1, tests: 2, badges: 3 },
    week: { courses: 1, labs: 0, tests: 1, badges: 1 },
  },
  {
    id: 'stu-10',
    name: 'Sanjay Venkatesh',
    registerNumber: '71382305041',
    department: 'IT',
    academicYear: '2026-2027',
    allTime: { courses: 8, labs: 6, tests: 10, badges: 11 },
    month: { courses: 1, labs: 1, tests: 3, badges: 2 },
    week: { courses: 0, labs: 1, tests: 1, badges: 1 },
  },
  {
    id: 'stu-11',
    name: 'Keerthana Devi R',
    registerNumber: '71382302067',
    department: 'CSE',
    academicYear: '2026-2027',
    allTime: { courses: 7, labs: 7, tests: 9, badges: 11 },
    month: { courses: 1, labs: 2, tests: 2, badges: 2 },
    week: { courses: 0, labs: 1, tests: 1, badges: 0 },
  },
  {
    id: 'stu-12',
    name: 'Aravindhan P',
    registerNumber: '71382304033',
    department: 'EEE',
    academicYear: '2026-2027',
    allTime: { courses: 7, labs: 6, tests: 8, badges: 10 },
    month: { courses: 1, labs: 1, tests: 2, badges: 2 },
    week: { courses: 1, labs: 0, tests: 0, badges: 1 },
  },
  {
    id: 'stu-13',
    name: 'Meenakshi Sundaram',
    registerNumber: '71382303071',
    department: 'ECE',
    academicYear: '2026-2027',
    allTime: { courses: 6, labs: 6, tests: 8, badges: 9 },
    month: { courses: 1, labs: 1, tests: 2, badges: 1 },
    week: { courses: 0, labs: 0, tests: 1, badges: 1 },
  },
  {
    id: 'stu-14',
    name: 'Deepak Chandrasekar',
    registerNumber: '71382305063',
    department: 'IT',
    academicYear: '2026-2027',
    allTime: { courses: 6, labs: 5, tests: 7, badges: 8 },
    month: { courses: 1, labs: 1, tests: 1, badges: 2 },
    week: { courses: 0, labs: 1, tests: 0, badges: 1 },
  },
  {
    id: 'stu-15',
    name: 'Ananya Ravichandran',
    registerNumber: '71382302011',
    department: 'CSE',
    academicYear: '2026-2027',
    allTime: { courses: 5, labs: 5, tests: 7, badges: 8 },
    month: { courses: 1, labs: 0, tests: 2, badges: 1 },
    week: { courses: 0, labs: 0, tests: 1, badges: 1 },
  },
  {
    id: 'stu-16',
    name: 'Gokulnath S',
    registerNumber: '71382304055',
    department: 'EEE',
    academicYear: '2026-2027',
    allTime: { courses: 5, labs: 4, tests: 6, badges: 7 },
    month: { courses: 0, labs: 1, tests: 1, badges: 2 },
    week: { courses: 0, labs: 0, tests: 1, badges: 0 },
  },
  {
    id: 'stu-17',
    name: 'Pavithra Mohan',
    registerNumber: '71382303089',
    department: 'ECE',
    academicYear: '2026-2027',
    allTime: { courses: 4, labs: 4, tests: 5, badges: 6 },
    month: { courses: 1, labs: 0, tests: 1, badges: 1 },
    week: { courses: 0, labs: 0, tests: 1, badges: 0 },
  },
  {
    id: 'stu-18',
    name: 'Rithish Kumar V',
    registerNumber: '71382305082',
    department: 'IT',
    academicYear: '2026-2027',
    allTime: { courses: 3, labs: 4, tests: 5, badges: 5 },
    month: { courses: 0, labs: 1, tests: 1, badges: 1 },
    week: { courses: 0, labs: 0, tests: 0, badges: 1 },
  },
];

export function computeStudentPoints(activity) {
  return (
    activity.courses * SCORING_RULES.course +
    activity.labs * SCORING_RULES.lab +
    activity.tests * SCORING_RULES.test +
    activity.badges * SCORING_RULES.badge
  );
}

export function buildRankedLeaderboard({
  timeframe = 'All Time',
  department = 'All Departments',
  academicYear = '2026-2027',
} = {}) {
  const key =
    timeframe === 'This Week'
      ? 'week'
      : timeframe === 'This Month'
      ? 'month'
      : 'allTime';

  const yearFactor = academicYear === '2025-2026' ? 0.8 : 1;

  const scored = RAW_LEADERBOARD_STUDENTS.map((stu) => {
    const base = stu[key];
    const activity = {
      courses: Math.round(base.courses * yearFactor),
      labs: Math.round(base.labs * yearFactor),
      tests: Math.round(base.tests * yearFactor),
      badges: Math.round(base.badges * yearFactor),
    };
    return {
      ...stu,
      coursesCompleted: activity.courses,
      labsCompleted: activity.labs,
      testsCompleted: activity.tests,
      badges: activity.badges,
      totalPoints: computeStudentPoints(activity),
    };
  }).sort((a, b) => b.totalPoints - a.totalPoints);

  const rankedAll = scored.map((stu, idx) => ({
    ...stu,
    rank: idx + 1,
  }));

  const filteredByDept =
    department === 'All Departments'
      ? rankedAll
      : rankedAll.filter((s) => s.department === department);

  return {
    allRanked: rankedAll,
    departmentRanked: filteredByDept.map((s, idx) => ({
      ...s,
      displayRank: idx + 1,
    })),
  };
}
