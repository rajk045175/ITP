import {
  MYSTERY_CASES,
  DIFFICULTY_LEVELS,
  DETECTIVE_RANKS,
  ACHIEVEMENT_DEFINITIONS,
} from '../data/techDetectiveData';

const STORAGE_PREFIX = 'neopat_techdetective_v1_';

export function getDefaultTechDetectiveState() {
  return {
    activeCases: {}, // caseId -> { startedAt, investigatedClueIds, draftOptionIndex, draftExplanation, draftSolution, attempts, lastUpdatedAt }
    completedCases: {}, // caseId -> { completedAt, xpEarned, accuracy, timeTakenSec, attempts, selectedOptionIndex, explanation, recommendedSolution, isCorrect }
    recentCaseIds: [],
    streakDays: 1,
    lastActivityDate: new Date().toISOString().slice(0, 10),
  };
}

export function loadTechDetectiveState(registerNumber = 'default') {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${registerNumber}`);
    if (!raw) return getDefaultTechDetectiveState();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultTechDetectiveState(),
      ...parsed,
      activeCases: parsed.activeCases || {},
      completedCases: parsed.completedCases || {},
      recentCaseIds: Array.isArray(parsed.recentCaseIds) ? parsed.recentCaseIds : [],
    };
  } catch {
    return getDefaultTechDetectiveState();
  }
}

export function saveTechDetectiveState(registerNumber = 'default', state) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${registerNumber}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function updateStreakForToday(state) {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastActivityDate === today) {
    return state;
  }
  const prevDate = state.lastActivityDate ? new Date(state.lastActivityDate) : null;
  const currDate = new Date(today);
  let nextStreak = state.streakDays || 1;
  if (prevDate && !Number.isNaN(prevDate.getTime())) {
    const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      nextStreak += 1;
    } else if (diffDays > 1) {
      nextStreak = 1;
    }
  }
  return {
    ...state,
    streakDays: nextStreak,
    lastActivityDate: today,
  };
}

export function computeDetectiveStats(state, cases = MYSTERY_CASES) {
  const completedMap = state?.completedCases || {};
  const activeMap = state?.activeCases || {};

  const completedEntries = Object.entries(completedMap).filter(([, v]) => v?.isCorrect);
  const completedCount = completedEntries.length;
  const activeCount = Object.keys(activeMap).filter(
    (id) => !completedMap[id]?.isCorrect
  ).length;

  let baseXp = 0;
  let accuracySum = 0;
  let firstTrySolves = 0;
  let fullClueSolves = 0;
  const solvedCategories = new Set();

  completedEntries.forEach(([caseId, record]) => {
    baseXp += Number(record.xpEarned || 0);
    accuracySum += Number(record.accuracy || 100);
    if ((record.attempts || 1) === 1) firstTrySolves += 1;
    const caseObj = cases.find((c) => c.id === caseId);
    if (caseObj) {
      solvedCategories.add(caseObj.category);
      if ((record.investigatedCount || 0) >= caseObj.clues.length) {
        fullClueSolves += 1;
      }
    }
  });

  const preliminaryStats = {
    completedCount,
    firstTrySolves,
    fullClueSolves,
    categoriesSolvedCount: solvedCategories.size,
    streakDays: state?.streakDays || 1,
  };

  const achievements = ACHIEVEMENT_DEFINITIONS.map((ach) => ({
    ...ach,
    unlocked: ach.condition(preliminaryStats),
  }));

  const achievementXp = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpBonus, 0);

  const totalXp = baseXp + achievementXp;
  const accuracy =
    completedCount > 0 ? Math.round(accuracySum / completedCount) : 100;

  let currentRank = DETECTIVE_RANKS[0];
  let nextRank = DETECTIVE_RANKS[1] || null;

  for (let i = 0; i < DETECTIVE_RANKS.length; i += 1) {
    const r = DETECTIVE_RANKS[i];
    if (totalXp >= r.minXp && completedCount >= r.minCases) {
      currentRank = r;
      nextRank = DETECTIVE_RANKS[i + 1] || null;
    }
  }

  const unlockedDifficulties = DIFFICULTY_LEVELS.filter(
    (d) => completedCount >= d.unlockRequirement
  ).map((d) => d.id);

  return {
    totalCases: cases.length,
    completedCount,
    activeCount,
    totalXp,
    baseXp,
    achievementXp,
    accuracy,
    streakDays: state?.streakDays || 1,
    currentRank,
    nextRank,
    unlockedDifficulties,
    achievements,
    unlockedAchievementCount: achievements.filter((a) => a.unlocked).length,
    firstTrySolves,
    fullClueSolves,
    categoriesSolvedCount: solvedCategories.size,
  };
}

export function getCaseStatus(caseObj, state, stats) {
  if (state?.completedCases?.[caseObj.id]?.isCorrect) {
    return 'completed';
  }
  if (!stats.unlockedDifficulties.includes(caseObj.difficulty)) {
    return 'locked';
  }
  if (state?.activeCases?.[caseObj.id]) {
    return 'active';
  }
  return 'available';
}

export function formatDuration(seconds = 0) {
  const s = Math.max(1, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins === 0) return `${rem}s`;
  return `${mins}m ${rem}s`;
}
