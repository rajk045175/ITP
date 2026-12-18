import {
  ENGINEERING_MISSIONS,
  ENGINEER_RANKS,
  LAB_STATIONS,
} from '../data/codexLabData';

const STORAGE_PREFIX = 'neopat_codex_lab_v2_';

export const DEFAULT_CODEX_PROGRESS = {
  completedMissions: [], // mission IDs
  lastStationId: 'dsa',
  customExperiments: [], // { id, title, language, instructions, code, status: 'draft'|'submitted', updatedAt }
};

export function loadCodexProgress(studentId = 'guest') {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${studentId}`);
    if (!raw) return { ...DEFAULT_CODEX_PROGRESS };
    return { ...DEFAULT_CODEX_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CODEX_PROGRESS };
  }
}

export function saveCodexProgress(studentId = 'guest', progress) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${studentId}`, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function isMissionUnlocked(mission, completedMissions = []) {
  if (!mission.unlockAfter) return true;
  return completedMissions.includes(mission.unlockAfter);
}

export function computeCodexSummary(progress) {
  const p = progress || DEFAULT_CODEX_PROGRESS;
  const doneIds = p.completedMissions || [];

  const xp = ENGINEERING_MISSIONS.reduce(
    (sum, m) => (doneIds.includes(m.id) ? sum + m.xp : sum),
    0
  );

  let currentRank = ENGINEER_RANKS[0];
  let nextRank = ENGINEER_RANKS[1] || null;
  for (let i = 0; i < ENGINEER_RANKS.length; i += 1) {
    if (xp >= ENGINEER_RANKS[i].minXp) {
      currentRank = ENGINEER_RANKS[i];
      nextRank = ENGINEER_RANKS[i + 1] || null;
    }
  }

  const pct = Math.round((doneIds.length / ENGINEERING_MISSIONS.length) * 100);

  const stationStatuses = LAB_STATIONS.map((st) => {
    const mDone = st.missionIds.filter((id) => doneIds.includes(id)).length;
    const status =
      mDone === st.missionIds.length
        ? 'Completed'
        : mDone > 0 || p.lastStationId === st.id
        ? 'Active'
        : 'Available';
    return {
      ...st,
      missionsDone: mDone,
      missionsTotal: st.missionIds.length,
      status,
    };
  });

  const nextMission =
    ENGINEERING_MISSIONS.find(
      (m) => !doneIds.includes(m.id) && isMissionUnlocked(m, doneIds)
    ) || ENGINEERING_MISSIONS[0];

  return {
    xp,
    pct,
    completedCount: doneIds.length,
    totalMissions: ENGINEERING_MISSIONS.length,
    currentRank,
    nextRank,
    stationStatuses,
    nextMission,
    submittedExperiments: (p.customExperiments || []).filter(
      (e) => e.status === 'submitted'
    ).length,
  };
}
