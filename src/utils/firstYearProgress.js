const STORAGE_PREFIX = 'neopat_fy_progress_v1_';

export const DEFAULT_FIRST_YEAR_PROGRESS = {
  fundamentalsCompleted: [], // topic IDs
  fundamentalsAssessments: {}, // { [langId]: { score, total, passed } }
  adventureCompleted: [], // challenge IDs across 5 worlds
  codeBuilderCompleted: [], // challenge IDs
  codeInMotionWatched: [], // snippet IDs
  predictAnswered: {}, // { [qId]: { selectedIdx, isCorrect } }
  digitalLogicCompleted: [], // challenge IDs
  playgroundSolved: [], // exercise IDs
  projectStudio: {}, // { [projectId]: { stage: 0..7, completedModules: [], submitted: false, notes: {} } }
  bugHunterSolved: [], // bug IDs
  logicBuilderSolved: [], // puzzle IDs
  practicalSolved: [], // exercise IDs
  activityLog: [], // { category, refId, timestamp }
};

export function appendActivityEvent(progress, category, refId) {
  const existing = Array.isArray(progress?.activityLog) ? progress.activityLog : [];
  const nextEvent = {
    category,
    refId,
    timestamp: Date.now(),
  };
  return {
    ...progress,
    activityLog: [...existing, nextEvent],
  };
}

export function loadFirstYearProgress(studentId = 'guest') {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${studentId}`);
    if (!raw) return { ...DEFAULT_FIRST_YEAR_PROGRESS };
    return { ...DEFAULT_FIRST_YEAR_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_FIRST_YEAR_PROGRESS };
  }
}

export function saveFirstYearProgress(studentId = 'guest', progress) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${studentId}`, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function computeFirstYearRewards(progress) {
  const p = progress || DEFAULT_FIRST_YEAR_PROGRESS;
  const badges = [];
  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (p.fundamentalsCompleted.length >= 3) {
    badges.push({
      id: 'fy-b-polyglot-start',
      title: 'Fundamentals Explorer',
      description: 'Completed 3+ Programming Fundamentals topics.',
      date: today,
      isSuper: false,
    });
  }
  if (p.fundamentalsCompleted.length >= 12) {
    badges.push({
      id: 'fy-sb-fundamentals',
      title: 'C Foundations',
      description: 'Mastered 12+ C programming topics.',
      date: today,
      isSuper: true,
    });
  }
  if (p.adventureCompleted.length >= 5) {
    badges.push({
      id: 'fy-b-adventurer',
      title: 'Code Adventure Pioneer',
      description: 'Completed 5+ challenges in First-Year Code Adventure.',
      date: today,
      isSuper: false,
    });
  }
  if (p.adventureCompleted.length >= 15) {
    badges.push({
      id: 'fy-sb-world-conqueror',
      title: 'Five Worlds Champion',
      description: 'Conquered challenges across all 5 Code Adventure worlds.',
      date: today,
      isSuper: true,
    });
  }
  if (p.codeBuilderCompleted.length >= 2) {
    badges.push({
      id: 'fy-b-block-architect',
      title: 'Block Logic Architect',
      description: 'Built and validated programs in Drag-and-Drop Code Builder.',
      date: today,
      isSuper: false,
    });
  }
  if (Object.values(p.predictAnswered).filter((a) => a.isCorrect).length >= 4) {
    badges.push({
      id: 'fy-b-predictor',
      title: 'Output Predictor',
      description: 'Accurately predicted 4+ programs before execution.',
      date: today,
      isSuper: false,
    });
  }
  if (p.digitalLogicCompleted.length >= 3) {
    badges.push({
      id: 'fy-b-digital-circuits',
      title: 'Digital Logic Builder',
      description: 'Mastered binary conversions & logic gates in Digital Playground.',
      date: today,
      isSuper: false,
    });
  }
  if (p.bugHunterSolved.length >= 3) {
    badges.push({
      id: 'fy-b-bug-hunter',
      title: 'Bug Hunter Apprentice',
      description: 'Fixed 3+ syntax and logic bugs in Bug Hunter.',
      date: today,
      isSuper: false,
    });
  }
  if (p.logicBuilderSolved.length >= 4) {
    badges.push({
      id: 'fy-b-logic-thinker',
      title: 'Computational Thinker',
      description: 'Solved 4+ puzzles in Logic Builder.',
      date: today,
      isSuper: false,
    });
  }
  if (p.practicalSolved.length >= 3) {
    badges.push({
      id: 'fy-b-practical-coder',
      title: 'Hands-On Coder',
      description: 'Solved 3+ Practical Exercises with passing validation.',
      date: today,
      isSuper: false,
    });
  }
  const submittedProjects = Object.values(p.projectStudio || {}).filter((pr) => pr?.submitted);
  if (submittedProjects.length >= 1) {
    badges.push({
      id: 'fy-sb-project-creator',
      title: 'First Project Builder',
      description: 'Completed and submitted a guided project in Project Studio.',
      date: today,
      isSuper: true,
    });
  }

  const correctPredictions = Object.values(p.predictAnswered).filter((a) => a.isCorrect).length;
  const totalModulesDone = Object.values(p.projectStudio || {}).reduce(
    (sum, pr) => sum + (pr?.completedModules?.length || 0),
    0
  );

  const xp =
    p.fundamentalsCompleted.length * 25 +
    p.adventureCompleted.length * 30 +
    p.codeBuilderCompleted.length * 30 +
    p.codeInMotionWatched.length * 15 +
    correctPredictions * 20 +
    p.digitalLogicCompleted.length * 25 +
    p.playgroundSolved.length * 35 +
    totalModulesDone * 40 +
    submittedProjects.length * 100 +
    p.bugHunterSolved.length * 35 +
    p.logicBuilderSolved.length * 25 +
    p.practicalSolved.length * 35;

  return {
    xp,
    badges,
    badgeCount: badges.filter((b) => !b.isSuper).length,
    superBadgeCount: badges.filter((b) => b.isSuper).length,
  };
}
