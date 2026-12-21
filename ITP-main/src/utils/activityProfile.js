export const ACTIVITY_THRESHOLDS = {
  strongMin: 75,
  midMin: 40,
};

export const ROLLING_WINDOW_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const ACTIVITY_CATEGORIES = [
  { key: 'course', label: 'Course Completion', maxPoints: 20, targetCount: 5 },
  { key: 'lab', label: 'Lab Participation', maxPoints: 15, targetCount: 4 },
  { key: 'coding', label: 'Coding Exercises', maxPoints: 20, targetCount: 5 },
  { key: 'project', label: 'Project Progress', maxPoints: 15, targetCount: 3 },
  { key: 'weekly', label: 'Weekly Challenges', maxPoints: 15, targetCount: 4 },
  { key: 'assessment', label: 'Assessments', maxPoints: 15, targetCount: 3 },
];

export function computeActivityProfile({
  activityLog = [],
  labsSummary = { completed: 0 },
  testsSummary = { completed: 0 },
  learningPathsSummary = { completed: 0 },
  now = Date.now(),
  thresholds = ACTIVITY_THRESHOLDS,
}) {
  const cutoff = now - ROLLING_WINDOW_DAYS * MS_PER_DAY;
  const recentEvents = (Array.isArray(activityLog) ? activityLog : []).filter(
    (ev) => ev && Number(ev.timestamp) >= cutoff
  );

  // Deduplicate by category + refId within the 30-day window
  const uniqueByCategory = {
    course: new Set(),
    lab: new Set(),
    coding: new Set(),
    project: new Set(),
    weekly: new Set(),
    assessment: new Set(),
  };

  recentEvents.forEach((ev) => {
    if (uniqueByCategory[ev.category]) {
      uniqueByCategory[ev.category].add(ev.refId || String(ev.timestamp));
    }
  });

  // Include baseline completed NeoPath items as initial 30-day participation
  const counts = {
    course: uniqueByCategory.course.size + Math.min(learningPathsSummary.completed || 0, 2),
    lab: uniqueByCategory.lab.size + Math.min(labsSummary.completed || 0, 2),
    coding: uniqueByCategory.coding.size,
    project: uniqueByCategory.project.size,
    weekly: uniqueByCategory.weekly.size,
    assessment: uniqueByCategory.assessment.size + Math.min(testsSummary.completed || 0, 1),
  };

  const breakdown = ACTIVITY_CATEGORIES.map((cat) => {
    const count = counts[cat.key] || 0;
    const ratio = Math.min(1, count / cat.targetCount);
    const points = Math.round(ratio * cat.maxPoints);
    return {
      ...cat,
      count,
      points,
      pct: Math.round(ratio * 100),
    };
  });

  const score = Math.min(
    100,
    breakdown.reduce((sum, item) => sum + item.points, 0)
  );

  let tier = 'Needs Improvement';
  let tierColor = '#dc2626';
  let tierBg = '#fee2e2';
  let summary =
    'Your 30-day learning participation is currently low. Start with short guided activities to build momentum — your profile updates as you practice.';
  let recommendations = [
    {
      id: 'rec-ni-1',
      title: 'Start Programming Fundamentals',
      reason: 'Short beginner-friendly lessons with instant examples in Python & C.',
      route: '/courses/fundamentals',
      cta: 'Open Fundamentals',
    },
    {
      id: 'rec-ni-2',
      title: 'Explore Logic World in Code Adventure',
      reason: 'Guided interactive map with step-by-step computational thinking puzzles.',
      route: '/code-adventure',
      cta: 'Launch Adventure',
    },
    {
      id: 'rec-ni-3',
      title: 'Try Code in Motion Visualizer',
      reason: 'Watch how variables and loops execute line by line.',
      route: '/interactive-coding-lab',
      cta: 'Open Interactive Lab',
    },
  ];

  if (score >= thresholds.strongMin) {
    tier = 'Strong';
    tierColor = '#15803d';
    tierBg = '#dcfce7';
    summary =
      'High 30-day engagement across courses, coding, and labs! Keep challenging yourself with mini-bosses and full project builds.';
    recommendations = [
      {
        id: 'rec-st-1',
        title: 'Build a New App in Project Studio',
        reason: 'Take on the Student Management System or Quiz Application build.',
        route: '/project-studio',
        cta: 'Open Project Studio',
      },
      {
        id: 'rec-st-2',
        title: 'Conquer Adventure Mini-Boss & Final Challenges',
        reason: 'Unlock hidden coding levels across all 5 Code Adventure worlds.',
        route: '/code-adventure',
        cta: 'Play Code Adventure',
      },
      {
        id: 'rec-st-3',
        title: 'Tackle Hard Logic & Debugging Challenges',
        reason: 'Sharpen your debugging speed in Logic & Debugging Lab.',
        route: '/logic-debugging-lab',
        cta: 'Enter Lab',
      },
    ];
  } else if (score >= thresholds.midMin) {
    tier = 'Mid';
    tierColor = '#b45309';
    tierBg = '#fef3c7';
    summary =
      'Steady 30-day activity! Finishing a few pending exercises and project modules will move your profile into Strong.';
    recommendations = [
      {
        id: 'rec-mid-1',
        title: 'Complete Practical Exercises in Courses',
        reason: 'Hands-on exercises boost both Coding Exercises and Course scores.',
        route: '/courses/exercises',
        cta: 'Open Exercises',
      },
      {
        id: 'rec-mid-2',
        title: 'Advance Your Project Studio Modules',
        reason: 'Validate the next module checkpoint to grow your Project Progress.',
        route: '/project-studio',
        cta: 'Continue Project',
      },
      {
        id: 'rec-mid-3',
        title: 'Practice in Digital Logic Lab',
        reason: 'Complete binary & logic gate simulations for quick lab credit.',
        route: '/digital-logic-lab',
        cta: 'Open Digital Lab',
      },
    ];
  }

  return {
    score,
    tier,
    tierColor,
    tierBg,
    summary,
    windowDays: ROLLING_WINDOW_DAYS,
    recentEventCount: recentEvents.length,
    breakdown,
    recommendations,
    thresholds,
  };
}
