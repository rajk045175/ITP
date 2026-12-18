// NeoPAT XP Universe — Dynamic Progression, Daily Quests, Streaks & Achievement Engine
import { calculateReadinessScore } from './placementCentralService';

export const PROGRESSION_TIERS = [
  {
    id: 'beginner',
    name: 'Beginner',
    minXp: 0,
    maxXp: 499,
    minLevel: 1,
    color: '#64748b',
    accent: '#94a3b8',
    gradient: 'linear-gradient(135deg, #475569 0%, #64748b 100%)',
    glow: 'rgba(100, 116, 139, 0.28)',
    perks: 'Access to Practice & Track & Year 1 Missions',
  },
  {
    id: 'code-explorer',
    name: 'Code Explorer',
    minXp: 500,
    maxXp: 1499,
    minLevel: 5,
    color: '#2563eb',
    accent: '#38bdf8',
    gradient: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
    glow: 'rgba(37, 99, 235, 0.35)',
    perks: 'Unlocks Intermediate Quests & Streak Multipliers',
  },
  {
    id: 'problem-solver',
    name: 'Problem Solver',
    minXp: 1500,
    maxXp: 2999,
    minLevel: 10,
    color: '#0891b2',
    accent: '#22d3ee',
    gradient: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)',
    glow: 'rgba(6, 182, 212, 0.35)',
    perks: 'Priority Assessment Insights & DSA Mastery Track',
  },
  {
    id: 'skill-master',
    name: 'Skill Master',
    minXp: 3000,
    maxXp: 4999,
    minLevel: 15,
    color: '#7c3aed',
    accent: '#a78bfa',
    gradient: 'linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)',
    glow: 'rgba(124, 58, 237, 0.35)',
    perks: 'Advanced Technical Simulations & Mock Arena',
  },
  {
    id: 'career-champion',
    name: 'Career Champion',
    minXp: 5000,
    maxXp: 7999,
    minLevel: 20,
    color: '#4f46e5',
    accent: '#ec4899',
    gradient: 'linear-gradient(135deg, #4338ca 0%, #7c3aed 60%, #db2777 100%)',
    glow: 'rgba(99, 102, 241, 0.4)',
    perks: 'Elite Company Prep & Placement Readiness Boost',
  },
  {
    id: 'placement-legend',
    name: 'Placement Legend',
    minXp: 8000,
    maxXp: Infinity,
    minLevel: 25,
    color: '#d97706',
    accent: '#fbbf24',
    gradient: 'linear-gradient(135deg, #b45309 0%, #f59e0b 100%)',
    glow: 'rgba(245, 158, 11, 0.42)',
    perks: 'Hall of Fame Status & Full Placement Mastery',
  },
];

export const STREAK_MILESTONES = [
  { id: 'streak-3', days: 3, title: '3-Day Spark', rewardXp: 25 },
  { id: 'streak-7', days: 7, title: '7-Day Flame', rewardXp: 60 },
  { id: 'streak-14', days: 14, title: '14-Day Blaze', rewardXp: 120 },
  { id: 'streak-30', days: 30, title: '30-Day Inferno', rewardXp: 250 },
];

export function computeLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const tierIndex = PROGRESSION_TIERS.findIndex(
    (t) => safeXp >= t.minXp && safeXp <= t.maxXp
  );
  const tier = PROGRESSION_TIERS[tierIndex >= 0 ? tierIndex : PROGRESSION_TIERS.length - 1];

  // Each level is 125 XP for smooth, responsive RPG progression
  const xpPerLevel = 125;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelFloor = (level - 1) * xpPerLevel;
  const nextLevelXp = level * xpPerLevel;
  const xpIntoLevel = safeXp - currentLevelFloor;
  const xpRemaining = Math.max(0, nextLevelXp - safeXp);
  const progressPct = Math.min(100, Math.round((xpIntoLevel / xpPerLevel) * 100));

  const nextTier = PROGRESSION_TIERS[tierIndex + 1] || null;
  const overallCompletionPct = Math.min(100, Math.round((safeXp / 8000) * 100));

  return {
    xp: safeXp,
    level,
    tier,
    nextTier,
    currentLevelFloor,
    nextLevelXp,
    xpIntoLevel,
    xpRemaining,
    xpPerLevel,
    progressPct,
    overallCompletionPct,
  };
}

export function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function buildDailyQuests(student, xpRules = {}) {
  const today = getTodayIso();
  const qp = student?.questProgress?.[today] || {};
  const claimed = new Set(student?.claimedQuests?.[today] || []);

  const defs = [
    {
      id: 'quest-coding',
      type: 'coding',
      title: 'Coding Explorer',
      description: 'Solve 1 coding problem in Practice & Track or a Coding Assessment.',
      target: 1,
      rewardXp: xpRules.codingSolve || 25,
      route: '/practice-tracker',
      ctaLabel: 'Open Practice',
    },
    {
      id: 'quest-practice',
      type: 'practice',
      title: 'Assessment Challenger',
      description: 'Complete a practice test, technical quiz, or mock assessment.',
      target: 1,
      rewardXp: xpRules.aptitudeTest || 35,
      route: '/practice-tracker',
      ctaLabel: 'Take Assessment',
    },
    {
      id: 'quest-roadmap',
      type: 'roadmap',
      title: 'Milestone Builder',
      description: 'Complete a roadmap activity, company prep topic, or year-portal mission.',
      target: 1,
      rewardXp: xpRules.roadmapTask || 40,
      route: '/roadmap',
      ctaLabel: 'Open Roadmap',
    },
    {
      id: 'quest-streak',
      type: 'streak',
      title: 'Daily Consistency',
      description: 'Log any learning activity today to keep your streak alive.',
      target: 1,
      rewardXp: xpRules.dailyStreakBonus || 15,
      route: null,
      ctaLabel: 'Log Check-In',
    },
  ];

  return defs.map((q) => {
    const rawProgress = Number(qp[q.type] || 0);
    // If student already has activity logged today, streak quest is ready
    const effectiveProgress =
      q.type === 'streak' && student?.streak?.lastActiveDate === today && !student?.streak?.broken
        ? Math.max(1, rawProgress)
        : rawProgress;
    const progress = Math.min(q.target, effectiveProgress);
    const completed = progress >= q.target;
    const isClaimed = claimed.has(q.id);
    return {
      ...q,
      progress,
      completed,
      isClaimed,
      canClaim: completed && !isClaimed,
    };
  });
}

export function buildAchievementDetails(student, evaluatedBadges = []) {
  const solved = student?.codingStats?.solved || 0;
  const projects = student?.projects?.length || 0;
  const dsaScore = student?.techStats?.dsa || 0;
  const longestStreak = Math.max(student?.streak?.longest || 0, student?.streak?.current || 0);
  const totalMocks =
    (student?.interviewStats?.technicalMock || 0) + (student?.interviewStats?.hrMock || 0);
  const readiness = student ? calculateReadinessScore(student)?.overall || 0 : 0;

  const metaById = {
    'first-code': { current: solved, target: 1, xpReward: 25, rarity: 'Common' },
    'coding-explorer': { current: solved, target: 25, xpReward: 75, rarity: 'Rare' },
    'problem-solver': { current: solved, target: 75, xpReward: 150, rarity: 'Epic' },
    'project-builder': { current: projects, target: 2, xpReward: 100, rarity: 'Rare' },
    'dsa-master': { current: dsaScore, target: 75, xpReward: 120, rarity: 'Epic' },
    'consistency-champion': { current: longestStreak, target: 7, xpReward: 80, rarity: 'Rare' },
    'interview-ready': { current: totalMocks, target: 3, xpReward: 100, rarity: 'Epic' },
    'placement-star': { current: readiness, target: 80, xpReward: 200, rarity: 'Legendary' },
  };

  return evaluatedBadges.map((b) => {
    const meta = metaById[b.id] || { current: b.unlocked ? 1 : 0, target: 1, xpReward: 50, rarity: 'Common' };
    const clampedCurrent = Math.min(meta.target, meta.current);
    const progressPct = Math.min(100, Math.round((clampedCurrent / meta.target) * 100));
    return {
      ...b,
      ...meta,
      current: clampedCurrent,
      progressPct,
    };
  });
}

export function buildStreakCalendar(student) {
  const today = new Date();
  const activityDates = student?.activityDates || {};
  const todayIso = getTodayIso();

  // Build 7-day weekly strip (Mon..Sun or rolling last 7 days ending today)
  const weekly = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const count = Number(activityDates[iso] || 0);
    const active = count > 0 || (iso === todayIso && student?.lastActiveDaysAgo === 0 && !student?.streak?.broken);
    weekly.push({
      iso,
      dayLabel: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.getDate(),
      active,
      count: active ? Math.max(1, count) : 0,
      isToday: iso === todayIso,
    });
  }

  // Build 28-day monthly heatmap
  const monthly = [];
  for (let i = 27; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const count = Number(activityDates[iso] || 0);
    const isSimulatedRecent =
      !activityDates[iso] &&
      !student?.streak?.broken &&
      i > 0 &&
      i < (student?.streak?.current || 0);
    const level = count >= 3 ? 3 : count === 2 ? 2 : count === 1 || isSimulatedRecent ? 1 : 0;
    monthly.push({
      iso,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      level,
      count: count || (isSimulatedRecent ? 1 : 0),
      isToday: iso === todayIso,
    });
  }

  return { weekly, monthly };
}

export function filterXpTimeline(student, range = 'monthly') {
  const items = Array.isArray(student?.xpTimeline) ? student.xpTimeline : [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const cutoff =
    range === 'daily'
      ? now - dayMs
      : range === 'weekly'
      ? now - 7 * dayMs
      : now - 30 * dayMs;

  return items.filter((item) => {
    const ts = new Date(item.timestamp).getTime();
    return Number.isFinite(ts) ? ts >= cutoff : true;
  });
}

/**
 * Pure reducer helper that applies a learning XP event to a student record:
 * - Prevents duplicate XP awards when dedupeKey is provided
 * - Increments xp, weeklyXp, monthlyXp
 * - Updates daily streak & activityDates[today] from actual learning activity
 * - Increments questProgress[today][questType]
 * - Appends an entry to xpTimeline
 */
export function applyXpEventToStudent(
  student,
  { dedupeKey = null, amount = 0, title = 'Learning Activity', category = 'general', questType = null }
) {
  if (!student) return student;
  const awardedKeys = Array.isArray(student.awardedXpKeys) ? student.awardedXpKeys : [];
  if (dedupeKey && awardedKeys.includes(dedupeKey)) {
    return student;
  }

  const today = getTodayIso();
  const safeAmount = Math.max(0, Number(amount) || 0);
  const st = student.streak || { current: 0, longest: 0 };
  const isNewStreakDay = st.lastActiveDate !== today || st.broken;
  const nextCurrent = isNewStreakDay ? (st.current || 0) + 1 : st.current || 1;

  const prevDates = student.activityDates || {};
  const prevTodayQp = student.questProgress?.[today] || {};
  const nextQuestProgress = questType
    ? {
        ...(student.questProgress || {}),
        [today]: {
          ...prevTodayQp,
          [questType]: (prevTodayQp[questType] || 0) + 1,
        },
      }
    : student.questProgress;

  const nextTimeline =
    safeAmount > 0
      ? [
          {
            id: dedupeKey || `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title,
            xp: safeAmount,
            category,
            timestamp: new Date().toISOString(),
          },
          ...(Array.isArray(student.xpTimeline) ? student.xpTimeline : []),
        ].slice(0, 60)
      : student.xpTimeline;

  return {
    ...student,
    xp: (student.xp || 0) + safeAmount,
    weeklyXp: (student.weeklyXp || 0) + safeAmount,
    monthlyXp: (student.monthlyXp || 0) + safeAmount,
    lastActiveDaysAgo: 0,
    awardedXpKeys: dedupeKey ? [...awardedKeys, dedupeKey].slice(-200) : awardedKeys,
    activityDates: {
      ...prevDates,
      [today]: (prevDates[today] || 0) + 1,
    },
    streak: {
      ...st,
      current: nextCurrent,
      longest: Math.max(st.longest || 0, nextCurrent),
      broken: false,
      lastActiveDate: today,
    },
    questProgress: nextQuestProgress,
    xpTimeline: nextTimeline,
  };
}
