export const THIRD_YEAR_LAB_STATIONS = [
  {
    id: 'aiml',
    code: 'LAB-01',
    title: 'AI & Machine Learning Studio',
    tagline: 'Train & test ML models, analyze datasets, and visualize accuracy metrics',
    accent: '#2563eb',
    softBg: '#eff6ff',
    missionIds: ['y3-m1', 'y3-m2'],
  },
  {
    id: 'fullstack',
    code: 'LAB-02',
    title: 'Full Stack Development Studio',
    tagline: 'REST API communication, JWT auth flows, and workflow debugging',
    accent: '#4f46e5',
    softBg: '#eef2ff',
    missionIds: ['y3-m3', 'y3-m4'],
  },
  {
    id: 'cloud',
    code: 'LAB-03',
    title: 'Cloud & DevOps Command Centre',
    tagline: 'CI/CD pipelines, Docker containers, and deployment failure diagnosis',
    accent: '#0284c7',
    softBg: '#e0f2fe',
    missionIds: ['y3-m5', 'y3-m6'],
  },
  {
    id: 'cyber',
    code: 'LAB-04',
    title: 'Cybersecurity Defence Centre',
    tagline: 'Vulnerability detection, encryption checks, and threat log investigation',
    accent: '#7c3aed',
    softBg: '#f3e8ff',
    missionIds: ['y3-m7', 'y3-m8'],
  },
  {
    id: 'db',
    code: 'LAB-05',
    title: 'Database Engineering Lab',
    tagline: 'SQL query optimization, indexing, normalization, and execution plans',
    accent: '#0d9488',
    softBg: '#ccfbf1',
    missionIds: ['y3-m9', 'y3-m10'],
  },
  {
    id: 'sysdesign',
    code: 'LAB-06',
    title: 'System Design & Architecture Studio',
    tagline: 'Microservices, load balancing, caching, and high-traffic scalability',
    accent: '#ea580c',
    softBg: '#ffedd5',
    missionIds: ['y3-m11', 'y3-m12'],
  },
];

export const THIRD_YEAR_MISSIONS = [
  {
    id: 'y3-m1',
    code: 'Mission 01',
    title: 'Train a Supervised Classifier',
    stationId: 'aiml',
    xp: 80,
    scenario: 'Predict student readiness using CGPA and coding scores.',
    objective: 'Train a Logistic Regression or Decision Tree model with >= 85% accuracy in LAB-01.',
    unlockAfter: null,
  },
  {
    id: 'y3-m2',
    code: 'Mission 02',
    title: 'Run Unsupervised Cohort Clustering',
    stationId: 'aiml',
    xp: 90,
    scenario: 'Segment student practice telemetry into distinct learning cohorts without labels.',
    objective: 'Run K-Means clustering on the dataset in LAB-01 and inspect cluster separation.',
    unlockAfter: 'y3-m1',
  },
  {
    id: 'y3-m3',
    code: 'Mission 03',
    title: 'Authorize Protected REST API',
    stationId: 'fullstack',
    xp: 80,
    scenario: 'A protected `/api/projects` endpoint is rejecting client requests with HTTP 401.',
    objective: 'Authenticate via `/api/auth/login`, attach the JWT token, and receive HTTP 200.',
    unlockAfter: null,
  },
  {
    id: 'y3-m4',
    code: 'Mission 04',
    title: 'Debug Failing Order Payload',
    stationId: 'fullstack',
    xp: 90,
    scenario: 'The checkout endpoint returns 400 Bad Request due to a missing schema field.',
    objective: 'Fix the request payload in LAB-02 and verify a 201 Created response.',
    unlockAfter: 'y3-m3',
  },
  {
    id: 'y3-m5',
    code: 'Mission 05',
    title: 'Diagnose & Fix Broken CI/CD Pipeline',
    stationId: 'cloud',
    xp: 85,
    scenario: 'Production deployment halted at the Dockerize/Deploy stage due to port & env misconfiguration.',
    objective: 'Apply the configuration fix in LAB-03 and pass all 4 CI/CD stages.',
    unlockAfter: null,
  },
  {
    id: 'y3-m6',
    code: 'Mission 06',
    title: 'Scale Container Replicas',
    stationId: 'cloud',
    xp: 95,
    scenario: 'Traffic spike caused container OOM restarts. Scale replicas and verify rolling health.',
    objective: 'Configure 3+ container replicas with health checks passing in LAB-03.',
    unlockAfter: 'y3-m5',
  },
  {
    id: 'y3-m7',
    code: 'Mission 07',
    title: 'Detect Brute-Force & SQLi Threat',
    stationId: 'cyber',
    xp: 85,
    scenario: 'Web gateway logs show suspicious repeated login failures and a SQL injection probe.',
    objective: 'Identify the attacker IP and patch the vulnerable query in LAB-04.',
    unlockAfter: null,
  },
  {
    id: 'y3-m8',
    code: 'Mission 08',
    title: 'Enforce Password Hashing & TLS',
    stationId: 'cyber',
    xp: 95,
    scenario: 'Security audit flagged plaintext token storage in a legacy auth service.',
    objective: 'Enable bcrypt salting and TLS enforcement in LAB-04.',
    unlockAfter: 'y3-m7',
  },
  {
    id: 'y3-m9',
    code: 'Mission 09',
    title: 'Optimize Slow SQL Join Query',
    stationId: 'db',
    xp: 85,
    scenario: 'Student transcript lookup is running a full table scan at 420ms latency.',
    objective: 'Add a composite index and run the optimized query in LAB-05 (< 25ms).',
    unlockAfter: null,
  },
  {
    id: 'y3-m10',
    code: 'Mission 10',
    title: 'Resolve 3NF Normalization Anomaly',
    stationId: 'db',
    xp: 95,
    scenario: 'A denormalized table is causing update anomalies across department records.',
    objective: 'Split the schema into 3NF tables and validate foreign-key integrity in LAB-05.',
    unlockAfter: 'y3-m9',
  },
  {
    id: 'y3-m11',
    code: 'Mission 11',
    title: 'Eliminate Single-Node Bottleneck',
    stationId: 'sysdesign',
    xp: 90,
    scenario: 'At 5,000 RPS, a single API server + uncached DB hits 98% CPU and 12% errors.',
    objective: 'Enable Load Balancer + Redis Cache in LAB-06 to bring P95 latency under 80ms.',
    unlockAfter: null,
  },
  {
    id: 'y3-m12',
    code: 'Mission 12',
    title: 'Architect Resilient Microservices',
    stationId: 'sysdesign',
    xp: 110,
    scenario: 'Peak placement drive traffic requires 10,000 RPS with zero dropped requests.',
    objective: 'Combine Load Balancer, Cache, Read Replicas, and Microservice Split in LAB-06.',
    unlockAfter: 'y3-m11',
  },
];

export const THIRD_YEAR_RANKS = [
  { name: 'Associate Systems Engineer', minXp: 0, badge: 'Rank I' },
  { name: 'Full Stack & API Engineer', minXp: 160, badge: 'Rank II' },
  { name: 'Cloud & Security Specialist', minXp: 360, badge: 'Rank III' },
  { name: 'Principal Systems Designer', minXp: 650, badge: 'Rank IV' },
  { name: 'Lead Cloud & AI Architect', minXp: 900, badge: 'Rank V' },
];

export const THIRD_YEAR_WEEKLY_CHALLENGES = [
  {
    id: 'wk-1',
    title: 'Zero-Downtime CI/CD Rollout',
    labId: 'cloud',
    xpBonus: '+50 Bonus XP',
    description: 'Diagnose and recover a failing Docker deployment pipeline.',
  },
  {
    id: 'wk-2',
    title: 'Sub-25ms Indexed SQL Query',
    labId: 'db',
    xpBonus: '+50 Bonus XP',
    description: 'Eliminate a full table scan using targeted B-Tree indexing.',
  },
  {
    id: 'wk-3',
    title: '10,000 RPS Architecture Sprint',
    labId: 'sysdesign',
    xpBonus: '+75 Bonus XP',
    description: 'Scale a monolithic bottleneck into a cached, load-balanced architecture.',
  },
];

const Y3_STORAGE_PREFIX = 'craffix_codex_y3_v1_';

export const DEFAULT_Y3_CODEX_PROGRESS = {
  completedMissions: [],
  lastStationId: 'aiml',
};

export function loadThirdYearCodexProgress(studentId = 'guest') {
  try {
    const raw = localStorage.getItem(`${Y3_STORAGE_PREFIX}${studentId}`);
    if (!raw) return { ...DEFAULT_Y3_CODEX_PROGRESS };
    return { ...DEFAULT_Y3_CODEX_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_Y3_CODEX_PROGRESS };
  }
}

export function saveThirdYearCodexProgress(studentId = 'guest', progress) {
  try {
    localStorage.setItem(`${Y3_STORAGE_PREFIX}${studentId}`, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function isThirdYearMissionUnlocked(mission, completedMissions = []) {
  if (!mission.unlockAfter) return true;
  return completedMissions.includes(mission.unlockAfter);
}

export function computeThirdYearCodexSummary(progress) {
  const p = progress || DEFAULT_Y3_CODEX_PROGRESS;
  const doneIds = p.completedMissions || [];

  const xp = THIRD_YEAR_MISSIONS.reduce(
    (sum, m) => (doneIds.includes(m.id) ? sum + m.xp : sum),
    0
  );

  let currentRank = THIRD_YEAR_RANKS[0];
  let nextRank = THIRD_YEAR_RANKS[1] || null;
  for (let i = 0; i < THIRD_YEAR_RANKS.length; i += 1) {
    if (xp >= THIRD_YEAR_RANKS[i].minXp) {
      currentRank = THIRD_YEAR_RANKS[i];
      nextRank = THIRD_YEAR_RANKS[i + 1] || null;
    }
  }

  const pct = Math.round((doneIds.length / THIRD_YEAR_MISSIONS.length) * 100);

  const stationStatuses = THIRD_YEAR_LAB_STATIONS.map((st) => {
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
    THIRD_YEAR_MISSIONS.find(
      (m) => !doneIds.includes(m.id) && isThirdYearMissionUnlocked(m, doneIds)
    ) || THIRD_YEAR_MISSIONS[0];

  const badges = stationStatuses
    .filter((s) => s.missionsDone === s.missionsTotal)
    .map((s) => `${s.title} Cleared`);

  return {
    xp,
    pct,
    completedCount: doneIds.length,
    totalMissions: THIRD_YEAR_MISSIONS.length,
    currentRank,
    nextRank,
    stationStatuses,
    nextMission,
    badges,
  };
}
