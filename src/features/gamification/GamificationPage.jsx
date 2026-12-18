import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Trophy,
  Flame,
  Award,
  Zap,
  RotateCcw,
  Users,
  AlertTriangle,
  Settings,
  CheckCircle2,
  Lock,
  Code2,
  Compass,
  Cpu,
  FolderKanban,
  Sparkles,
  Mic,
  Target,
  Calendar,
  Clock,
  ArrowUpRight,
  Crown,
  X,
} from 'lucide-react';
import { evaluateBadges } from '../../services/placementCentralService';
import {
  PROGRESSION_TIERS,
  STREAK_MILESTONES,
  computeLevelInfo,
  buildDailyQuests,
  buildAchievementDetails,
  buildStreakCalendar,
  filterXpTimeline,
} from '../../services/xpUniverseService';
import { StatCard, ProgressBarRow } from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';
import './GamificationUniverse.css';

const BADGE_ICON_MAP = {
  Code2,
  Compass,
  Cpu,
  FolderKanban,
  Sparkles,
  Flame,
  Mic,
  Award,
};

const YEAR_PORTAL_MISSIONS = {
  1: {
    label: '1st Year — Foundation Arena',
    items: [
      { title: 'Code Adventure Missions', desc: 'Complete story-driven coding levels', route: '/code-adventure', xp: '+15 XP each' },
      { title: 'Syntax & Practical Labs', desc: 'Solve programming fundamentals', route: '/practical-exercises', xp: '+15 XP each' },
      { title: 'Coding Mini-Games', desc: 'Bug Hunter & Logic Builder challenges', route: '/logic-builder', xp: '+15 XP each' },
    ],
  },
  2: {
    label: '2nd Year — CodeX Simulation Arena',
    items: [
      { title: 'CodeX Lab Simulations', desc: 'DSA Arena, OS, Network & Experiments', route: '/codex-lab', xp: '+20 XP each' },
      { title: 'Coding Practice Bank', desc: 'Solve algorithm problems in Practice & Track', route: '/practice-tracker', xp: '+25 XP each' },
      { title: 'Timed Coding Assessments', desc: 'Complete proctored coding challenges', route: '/practice-tracker', xp: '+100 XP+' },
    ],
  },
  3: {
    label: '3rd Year — Career & Roadmap Arena',
    items: [
      { title: 'Career Studio Milestones', desc: 'Complete career track lessons & labs', route: '/career-studio', xp: '+20 XP each' },
      { title: 'Personalized Roadmap', desc: 'Learn, practice & analyze milestones', route: '/roadmap', xp: '+50 XP each' },
      { title: 'Company Prep Assessments', desc: 'Build readiness for target companies', route: '/company-prep', xp: '+40 XP each' },
    ],
  },
  4: {
    label: '4th Year — Placement Finale Arena',
    items: [
      { title: 'TechDetective Cases', desc: 'Investigate & solve production mysteries', route: '/tech-detective', xp: '+30 XP each' },
      { title: 'Mock Interviews & Prep', desc: 'Complete HR & technical mocks', route: '/practice-tracker', xp: '+30 XP each' },
      { title: 'Company Placement Tests', desc: 'Final company-specific assessments', route: '/company-prep', xp: '+40 XP+' },
    ],
  },
};

export default function GamificationPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  gamificationConfig,
  onUpdateGamificationConfig,
  onRestoreStreak,
  onAwardActivityXp,
  onClaimQuest,
  onClaimMilestone,
  onNavigate,
  onNotify,
}) {
  const isStudent = role === 'student';
  const isAdmin = role === 'admin';

  const [activeSection, setActiveSection] = useState('overview'); // overview | quests | achievements | leaderboard | timeline
  const [lbType, setLbType] = useState('overall'); // overall | weekly | monthly | coding
  const [yearScope, setYearScope] = useState(
    isStudent ? String(currentStudent?.academicYear || 3) : 'All'
  );
  const [timelineRange, setTimelineRange] = useState('monthly'); // daily | weekly | monthly
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const [restoreInput, setRestoreInput] = useState('');
  const [xpDraft, setXpDraft] = useState(gamificationConfig?.xpRules || {});

  useEffect(() => {
    setXpDraft(gamificationConfig?.xpRules || {});
  }, [gamificationConfig?.xpRules]);

  const levelInfo = useMemo(
    () => computeLevelInfo(currentStudent?.xp || 0),
    [currentStudent?.xp]
  );

  const prevLevelRef = useRef(levelInfo.level);
  useEffect(() => {
    if (isStudent && levelInfo.level > prevLevelRef.current) {
      setCelebration({
        type: 'level',
        title: `Level ${levelInfo.level} Reached!`,
        subtitle: `${levelInfo.tier.name} Tier`,
        detail: `You now have ${levelInfo.xp} Total XP. Keep pushing toward ${levelInfo.nextLevelXp} XP!`,
      });
    }
    prevLevelRef.current = levelInfo.level;
  }, [isStudent, levelInfo.level, levelInfo.tier.name, levelInfo.xp, levelInfo.nextLevelXp]);

  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const list = allStudents.filter((s) => set.has(s.registerNumber));
      return list.length > 0 ? list : allStudents;
    }
    return allStudents;
  }, [role, allStudents, assignedStudentIds]);

  const badges = useMemo(() => {
    if (!currentStudent) return [];
    const evaluated = evaluateBadges(currentStudent, gamificationConfig?.badges);
    return buildAchievementDetails(currentStudent, evaluated);
  }, [currentStudent, gamificationConfig?.badges]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const dailyQuests = useMemo(
    () => (currentStudent ? buildDailyQuests(currentStudent, gamificationConfig?.xpRules) : []),
    [currentStudent, gamificationConfig?.xpRules]
  );

  const streakCalendar = useMemo(
    () => (currentStudent ? buildStreakCalendar(currentStudent) : { weekly: [], monthly: [] }),
    [currentStudent]
  );

  const timelineItems = useMemo(
    () => (currentStudent ? filterXpTimeline(currentStudent, timelineRange) : []),
    [currentStudent, timelineRange]
  );

  const leaderboardRows = useMemo(() => {
    const filtered =
      yearScope === 'All'
        ? allStudents
        : allStudents.filter((s) => String(s.academicYear) === String(yearScope));

    return [...filtered].sort((a, b) => {
      if (lbType === 'weekly') return (b.weeklyXp || 0) - (a.weeklyXp || 0);
      if (lbType === 'monthly') return (b.monthlyXp || 0) - (a.monthlyXp || 0);
      if (lbType === 'coding') return (b.codingStats?.solved || 0) - (a.codingStats?.solved || 0);
      return (b.xp || 0) - (a.xp || 0);
    });
  }, [allStudents, yearScope, lbType]);

  const currentRank = useMemo(() => {
    if (!currentStudent) return 1;
    const idx = leaderboardRows.findIndex((s) => s.registerNumber === currentStudent.registerNumber);
    return idx >= 0 ? idx + 1 : 1;
  }, [leaderboardRows, currentStudent]);

  const inactiveStudents = useMemo(
    () => visibleCohort.filter((s) => (s.lastActiveDaysAgo || 0) >= 3 || s.streak?.broken),
    [visibleCohort]
  );

  const yearParticipation = useMemo(() => {
    return [1, 2, 3, 4].map((yr) => {
      const list = allStudents.filter((s) => Number(s.academicYear) === yr);
      const avgXp =
        list.length > 0
          ? Math.round(list.reduce((sum, s) => sum + (s.xp || 0), 0) / list.length)
          : 0;
      const activeCount = list.filter((s) => (s.lastActiveDaysAgo || 0) <= 2).length;
      return {
        year: yr,
        label: `${yr === 1 ? '1st' : yr === 2 ? '2nd' : yr === 3 ? '3rd' : '4th'} Year`,
        avgXp,
        activeCount,
        total: list.length,
      };
    });
  }, [allStudents]);

  function handleRestoreSubmit(e) {
    e.preventDefault();
    if (!currentStudent) return;
    const normalized = restoreInput.trim().toLowerCase();
    if (normalized === 'world hello' || normalized === '"world hello"') {
      onRestoreStreak?.(currentStudent.registerNumber);
      setRestoreInput('');
    } else {
      onNotify?.('Incorrect output! Hint: Reverse the word order of "hello world".');
    }
  }

  function handleSaveXpRules(e) {
    e.preventDefault();
    onUpdateGamificationConfig?.((prev) => ({
      ...prev,
      xpRules: { ...prev.xpRules, ...xpDraft },
    }));
    onNotify?.('XP Rules configuration saved!');
  }

  const initials = (currentStudent?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const yearPortal = YEAR_PORTAL_MISSIONS[Number(currentStudent?.academicYear) || 1];
  const longestStreak = Math.max(
    currentStudent?.streak?.longest || 0,
    currentStudent?.streak?.current || 0
  );

  return (
    <div className="pf-page xp-universe">
      {isStudent && currentStudent ? (
        <>
          {/* 1. HERO SECTION — STUDENT GAMING PROFILE */}
          <section className="xp-hero" aria-label="Student Gaming Profile">
            <div className="xp-avatar-ring">
              <div className="xp-avatar-inner">{initials}</div>
              <span className="xp-level-chip">LVL {levelInfo.level}</span>
            </div>

            <div className="xp-hero-center">
              <div
                className="xp-tier-badge"
                style={{ background: levelInfo.tier.gradient }}
              >
                <Sparkles size={13} />
                <span>
                  LEVEL {levelInfo.level} – {levelInfo.tier.name}
                </span>
              </div>

              <h1 className="xp-hero-title">
                <span>{currentStudent.name}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#94a3b8' }}>
                  {currentStudent.yearLabel} • NeoPAT XP Universe
                </span>
              </h1>

              <div className="xp-bar-wrap">
                <div className="xp-bar-meta">
                  <span>
                    <strong style={{ color: '#38bdf8', fontSize: 15 }}>{levelInfo.xp} XP</strong>
                    {' '}• Next Level: {levelInfo.nextLevelXp} XP
                  </span>
                  <span>
                    <strong>{levelInfo.xpRemaining} XP</strong> remaining ({levelInfo.progressPct}%)
                  </span>
                </div>
                <div className="xp-bar-track" role="progressbar" aria-valuenow={levelInfo.progressPct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="xp-bar-fill" style={{ width: `${levelInfo.progressPct}%` }} />
                </div>
              </div>
            </div>

            <div className="xp-hero-stats">
              <div className="xp-hero-stat">
                <span className="xp-hero-stat-label">Rank</span>
                <span className="xp-hero-stat-value">
                  <Trophy size={16} color="#facc15" /> #{currentRank}
                </span>
              </div>
              <div className="xp-hero-stat">
                <span className="xp-hero-stat-label">Streak</span>
                <span className="xp-hero-stat-value">
                  <span className="xp-streak-fire">
                    <Flame size={17} />
                  </span>
                  {currentStudent.streak?.current || 0}d
                </span>
              </div>
              <div className="xp-hero-stat">
                <span className="xp-hero-stat-label">Achievements</span>
                <span className="xp-hero-stat-value">
                  <Award size={16} color="#38bdf8" /> {unlockedCount}/{badges.length}
                </span>
              </div>
              <div className="xp-hero-stat">
                <span className="xp-hero-stat-label">Universe Progress</span>
                <span className="xp-hero-stat-value">
                  <Zap size={16} color="#a78bfa" /> {levelInfo.overallCompletionPct}%
                </span>
              </div>
            </div>
          </section>

          {/* Navigation Pills */}
          <nav className="xp-nav-pills" aria-label="XP Universe Sections">
            {[
              { id: 'overview', label: 'Quest & Streak Hub', icon: Target },
              { id: 'achievements', label: `Achievements (${unlockedCount}/${badges.length})`, icon: Award },
              { id: 'leaderboard', label: 'Live Leaderboard', icon: Trophy },
              { id: 'timeline', label: 'XP Activity Timeline', icon: Clock },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`xp-nav-pill ${activeSection === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(tab.id)}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Broken Streak Restore Challenge */}
          {currentStudent.streak?.broken && (
            <div className="np-card" style={{ borderColor: '#fecaca', background: '#fef2f2' }}>
              <div className="np-card-header" style={{ marginBottom: 8 }}>
                <span className="np-card-title" style={{ color: '#b91c1c' }}>
                  <RotateCcw size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Your Streak is Broken — Complete Restore Challenge
                </span>
                <span className="pf-badge-pill pf-pill-red">
                  Restores Left: {(currentStudent.streak.maxRestores || 2) - (currentStudent.streak.restoresUsed || 0)}
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#7f1d1d', marginBottom: 10 }}>
                Solve the designated coding challenge: <strong>Reverse the words of &quot;hello world&quot;</strong>.
              </p>
              <form onSubmit={handleRestoreSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  className="pf-input"
                  style={{ maxWidth: 320 }}
                  placeholder="Enter exact output (e.g. world hello)"
                  value={restoreInput}
                  onChange={(e) => setRestoreInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="np-btn-primary"
                  disabled={(currentStudent.streak.restoresUsed || 0) >= (currentStudent.streak.maxRestores || 2)}
                >
                  Restore Streak (+{gamificationConfig?.xpRules?.dailyStreakBonus || 15} XP)
                </button>
              </form>
            </div>
          )}

          {/* OVERVIEW SECTION: Daily Quests + Streak Calendar + Tier Progression + Year Portal Integration */}
          {activeSection === 'overview' && (
            <>
              {/* 2. Interactive Daily Quest System */}
              <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="np-card-header" style={{ marginBottom: 0 }}>
                  <div>
                    <span className="np-card-title">Daily Quest Board</span>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      Complete real learning missions to unlock and claim daily XP rewards.
                    </div>
                  </div>
                  <span className="pf-badge-pill pf-pill-blue">
                    {dailyQuests.filter((q) => q.isClaimed).length} / {dailyQuests.length} Claimed Today
                  </span>
                </div>

                <div className="xp-quest-grid">
                  {dailyQuests.map((q) => {
                    const pct = Math.round((q.progress / q.target) * 100);
                    return (
                      <div key={q.id} className={`xp-quest-card ${q.isClaimed ? 'claimed' : ''}`}>
                        <div className="xp-quest-head">
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                              {q.title}
                            </div>
                            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                              {q.description}
                            </div>
                          </div>
                          <span className="xp-quest-reward">
                            <Zap size={12} /> +{q.rewardXp} XP
                          </span>
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                              Progress: {q.progress}/{q.target}
                            </span>
                            <span style={{ fontWeight: 700, color: q.completed ? '#15803d' : '#2563eb' }}>
                              {q.isClaimed ? 'Reward Claimed' : q.completed ? 'Ready to Claim!' : 'In Progress'}
                            </span>
                          </div>
                          <div className="xp-quest-progress-bar">
                            <div className="xp-quest-progress-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
                          {q.route ? (
                            <button
                              type="button"
                              className="np-btn-outline"
                              style={{ padding: '6px 12px', fontSize: 12.5 }}
                              onClick={() => onNavigate?.(q.route)}
                            >
                              {q.ctaLabel} <ArrowUpRight size={13} />
                            </button>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              Daily streak mission
                            </span>
                          )}

                          <button
                            type="button"
                            className="np-btn-primary"
                            style={{
                              padding: '6px 14px',
                              fontSize: 12.5,
                              background: q.isClaimed ? '#16a34a' : undefined,
                            }}
                            disabled={q.isClaimed || (!q.completed && q.type !== 'streak')}
                            onClick={() => onClaimQuest?.(currentStudent.registerNumber, q.id)}
                          >
                            {q.isClaimed
                              ? 'Claimed ✓'
                              : q.completed
                              ? `Claim +${q.rewardXp} XP`
                              : q.type === 'streak'
                              ? `Check In +${q.rewardXp} XP`
                              : 'Complete First'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Interactive Streak Calendar & Heatmap */}
              <div className="pf-grid-2">
                <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="np-card-header" style={{ marginBottom: 0 }}>
                    <span className="np-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="xp-streak-fire">
                        <Flame size={18} />
                      </span>
                      Learning Streak Calendar
                    </span>
                    <span className="pf-badge-pill pf-pill-amber">
                      Current: {currentStudent.streak?.current || 0}d • Best: {longestStreak}d
                    </span>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                      THIS WEEK
                    </div>
                    <div className="xp-week-grid">
                      {streakCalendar.weekly.map((day) => (
                        <div
                          key={day.iso}
                          className={`xp-week-day ${day.active ? 'active' : ''} ${day.isToday ? 'today' : ''}`}
                          title={`${day.iso}: ${day.count} activities`}
                        >
                          <span>{day.dayLabel}</span>
                          <strong>{day.dateNum}</strong>
                          {day.active ? <Flame size={13} color="#f97316" /> : <span style={{ opacity: 0.35 }}>•</span>}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>
                      28-DAY ACTIVITY HEATMAP
                    </div>
                    <div className="xp-heatmap-grid">
                      {streakCalendar.monthly.map((cell) => (
                        <div
                          key={cell.iso}
                          className={`xp-heat-cell ${cell.level > 0 ? `l${cell.level}` : ''}`}
                          title={`${cell.label}: ${cell.count} activity`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Streak Milestones & 4-Year Integration */}
                <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="np-card-header" style={{ marginBottom: 0 }}>
                    <span className="np-card-title">
                      <Calendar size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                      Streak Milestone Rewards
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {STREAK_MILESTONES.map((m) => {
                      const reached = longestStreak >= m.days;
                      const claimed = (currentStudent.claimedMilestones || []).includes(m.id);
                      return (
                        <div
                          key={m.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '10px 12px',
                            borderRadius: 10,
                            border: '1px solid var(--border-light)',
                            background: reached ? '#f0fdf4' : 'var(--bg-subtle)',
                            gap: 10,
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 700 }}>{m.title}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              Reach {m.days} streak days • Reward: +{m.rewardXp} XP
                            </div>
                          </div>
                          <button
                            type="button"
                            className={claimed ? 'np-btn-outline' : 'np-btn-primary'}
                            style={{ padding: '5px 12px', fontSize: 12 }}
                            disabled={!reached || claimed}
                            onClick={() => onClaimMilestone?.(currentStudent.registerNumber, m.id)}
                          >
                            {claimed ? 'Claimed ✓' : reached ? `Claim +${m.rewardXp} XP` : `${longestStreak}/${m.days}d`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Progression Tier Roadmap */}
              <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="np-card-header" style={{ marginBottom: 0 }}>
                  <span className="np-card-title">XP Universe Tier Progression</span>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Current Tier: <strong>{levelInfo.tier.name}</strong>
                  </span>
                </div>
                <div className="xp-tier-track">
                  {PROGRESSION_TIERS.map((tier) => {
                    const reached = levelInfo.xp >= tier.minXp;
                    const isCurrent = levelInfo.tier.id === tier.id;
                    return (
                      <div
                        key={tier.id}
                        className={`xp-tier-node ${isCurrent ? 'current' : reached ? 'reached' : ''}`}
                      >
                        <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8 }}>
                          {tier.minXp.toLocaleString()} XP+
                        </div>
                        <div style={{ fontSize: 13.5, fontWeight: 800 }}>{tier.name}</div>
                        <div style={{ fontSize: 11.5, opacity: 0.82, lineHeight: 1.4 }}>{tier.perks}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5. 4-Year Academic Portal Integration */}
              {yearPortal && (
                <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="np-card-header" style={{ marginBottom: 0 }}>
                    <span className="np-card-title">{yearPortal.label} — Eligible XP Missions</span>
                    <span className="pf-badge-pill pf-pill-purple">Auto-Synced</span>
                  </div>
                  <div className="pf-grid-3">
                    {yearPortal.items.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => onNavigate?.(item.route)}
                        style={{
                          textAlign: 'left',
                          padding: 14,
                          borderRadius: 12,
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-subtle)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 13.5, color: 'var(--text-primary)' }}>{item.title}</strong>
                          <span className="pf-badge-pill pf-pill-blue" style={{ fontSize: 11 }}>{item.xp}</span>
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* ACHIEVEMENTS UNIVERSE SECTION */}
          {activeSection === 'achievements' && (
            <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="np-card-header" style={{ marginBottom: 0 }}>
                <div>
                  <span className="np-card-title">Achievement Universe</span>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Click any achievement card to inspect unlock rules, live progress, and XP rewards.
                  </div>
                </div>
                <span className="pf-badge-pill pf-pill-green">
                  {unlockedCount} of {badges.length} Unlocked
                </span>
              </div>

              <div className="xp-ach-grid">
                {badges.map((b) => {
                  const Icon = BADGE_ICON_MAP[b.icon] || Award;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={`xp-ach-card ${b.unlocked ? 'unlocked' : 'locked'}`}
                      onClick={() => setSelectedBadge(b)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div
                          className="xp-ach-icon"
                          style={{
                            background: b.unlocked ? `${b.color}18` : '#e2e8f0',
                            color: b.unlocked ? b.color : '#64748b',
                          }}
                        >
                          <Icon size={20} />
                        </div>
                        <span className={`pf-badge-pill ${b.unlocked ? 'pf-pill-green' : 'pf-pill-gray'}`}>
                          {b.unlocked ? <CheckCircle2 size={12} /> : <Lock size={12} />}
                          {b.rarity}
                        </span>
                      </div>

                      <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {b.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                        {b.description}
                      </div>

                      <div style={{ marginTop: 'auto', width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                          <span>{b.current} / {b.target}</span>
                          <strong style={{ color: '#2563eb' }}>+{b.xpReward} XP</strong>
                        </div>
                        <div className="xp-quest-progress-bar" style={{ height: 6 }}>
                          <div className="xp-quest-progress-fill" style={{ width: `${b.progressPct}%` }} />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* LIVE LEADERBOARD SECTION */}
          {activeSection === 'leaderboard' && (
            <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="np-card-header" style={{ marginBottom: 0, flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <span className="np-card-title">Live Competition Leaderboard</span>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Ranked directly from actual student records across NeoPAT.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    { id: 'overall', label: 'Overall XP' },
                    { id: 'weekly', label: 'Weekly XP' },
                    { id: 'monthly', label: 'Monthly XP' },
                    { id: 'coding', label: 'Coding Solved' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`pf-tab-btn ${lbType === m.id ? 'active' : ''}`}
                      onClick={() => setLbType(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                  <select
                    aria-label="Filter Leaderboard by Academic Year"
                    className="pf-select"
                    style={{ width: 'auto' }}
                    value={yearScope}
                    onChange={(e) => setYearScope(e.target.value)}
                  >
                    <option value="All">All Years</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
              </div>

              {/* Top 3 Podium */}
              {leaderboardRows.length >= 3 && (
                <div className="xp-podium">
                  {[leaderboardRows[1], leaderboardRows[0], leaderboardRows[2]].map((stu, idx) => {
                    const rankNum = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                    const metric =
                      lbType === 'weekly'
                        ? `${stu.weeklyXp || 0} XP`
                        : lbType === 'monthly'
                        ? `${stu.monthlyXp || 0} XP`
                        : lbType === 'coding'
                        ? `${stu.codingStats?.solved || 0} Solved`
                        : `${stu.xp || 0} XP`;
                    return (
                      <div key={stu.registerNumber} className={`xp-podium-card rank-${rankNum}`}>
                        <Crown size={20} color={rankNum === 1 ? '#eab308' : rankNum === 2 ? '#64748b' : '#ea580c'} />
                        <span className="pf-badge-pill pf-pill-blue">#{rankNum}</span>
                        <strong style={{ fontSize: 14.5 }}>{stu.name}</strong>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stu.yearLabel}</span>
                        <span style={{ fontSize: 16, fontWeight: 800, color: '#2563eb' }}>{metric}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Full Ranked Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '10px 8px' }}>Rank</th>
                      <th style={{ padding: '10px 8px' }}>Student</th>
                      <th style={{ padding: '10px 8px' }}>Year</th>
                      <th style={{ padding: '10px 8px' }}>Tier</th>
                      <th style={{ padding: '10px 8px' }}>Streak</th>
                      <th style={{ padding: '10px 8px', textAlign: 'right' }}>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboardRows.map((stu, idx) => {
                      const isMe = stu.registerNumber === currentStudent.registerNumber;
                      const stuLvl = computeLevelInfo(stu.xp || 0);
                      const val =
                        lbType === 'weekly'
                          ? `${stu.weeklyXp || 0} XP`
                          : lbType === 'monthly'
                          ? `${stu.monthlyXp || 0} XP`
                          : lbType === 'coding'
                          ? `${stu.codingStats?.solved || 0} Solved`
                          : `${stu.xp || 0} XP`;
                      return (
                        <tr
                          key={stu.registerNumber}
                          style={{
                            borderBottom: '1px solid var(--border-light)',
                            background: isMe ? '#eff6ff' : 'transparent',
                            fontWeight: isMe ? 700 : 500,
                          }}
                        >
                          <td style={{ padding: '10px 8px' }}>#{idx + 1}</td>
                          <td style={{ padding: '10px 8px' }}>
                            {stu.name} {isMe && <span className="pf-badge-pill pf-pill-blue">You</span>}
                          </td>
                          <td style={{ padding: '10px 8px', color: 'var(--text-secondary)' }}>{stu.yearLabel}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span className="pf-badge-pill pf-pill-purple">
                              Lvl {stuLvl.level} • {stuLvl.tier.name}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px' }}>{stu.streak?.current || 0}d</td>
                          <td style={{ padding: '10px 8px', textAlign: 'right', color: '#2563eb', fontWeight: 700 }}>
                            {val}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* XP ACTIVITY TIMELINE SECTION */}
          {activeSection === 'timeline' && (
            <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="np-card-header" style={{ marginBottom: 0 }}>
                <div>
                  <span className="np-card-title">XP Activity Timeline</span>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Every verified XP transaction from coding, quests, assessments, and year portals.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[
                    { id: 'daily', label: 'Daily' },
                    { id: 'weekly', label: 'Weekly' },
                    { id: 'monthly', label: 'Monthly' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={`pf-tab-btn ${timelineRange === r.id ? 'active' : ''}`}
                      onClick={() => setTimelineRange(r.id)}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {timelineItems.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
                  No new XP transactions recorded in this window yet. Complete a Daily Quest, solve a coding problem, or finish an assessment to see live entries!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {timelineItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border-light)',
                        background: 'var(--bg-subtle)',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{item.title}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {new Date(item.timestamp).toLocaleString()} • {item.category?.toUpperCase()}
                        </div>
                      </div>
                      <span className="pf-badge-pill pf-pill-green">+{item.xp} XP</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* MENTOR / TUTOR / ADMIN COHORT & CONFIGURATION VIEWS */
        <>
          <div className="pf-header-bar">
            <div className="pf-title-group">
              <h1>{role.toUpperCase()} — Gamification &amp; Engagement</h1>
              <p>Monitor XP participation, badge achievements, learning streaks, and inactive students.</p>
            </div>
          </div>

          <div className="pf-grid-3">
            <StatCard
              icon={Users}
              label="Total Active Learners"
              value={visibleCohort.filter((s) => (s.lastActiveDaysAgo || 0) <= 2).length}
              sub={`Out of ${visibleCohort.length} monitored`}
            />
            <StatCard
              icon={AlertTriangle}
              iconBg="#fee2e2"
              iconColor="#b91c1c"
              label="Inactive / Broken Streak"
              value={inactiveStudents.length}
              sub="Needs mentor follow-up"
            />
            <StatCard
              icon={Zap}
              iconBg="#eff6ff"
              iconColor="#2563eb"
              label="Top Cohort XP"
              value={Math.max(0, ...visibleCohort.map((s) => s.xp || 0))}
              sub="Highest earned XP"
            />
          </div>

          <div className="pf-grid-2">
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Year-Wise Gamification Participation</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {yearParticipation.map((yp) => (
                  <ProgressBarRow
                    key={yp.year}
                    label={`${yp.label} (${yp.activeCount}/${yp.total} active)`}
                    value={yp.avgXp}
                    max={4000}
                    rightText={`Avg ${yp.avgXp} XP`}
                    color="#7c3aed"
                  />
                ))}
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Inactive &amp; Broken-Streak Students</span>
              </div>
              {inactiveStudents.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No inactive students flagged.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {inactiveStudents.map((s) => (
                    <div key={s.registerNumber} className="pf-alert-box warning">
                      <div>
                        <strong style={{ fontSize: 13 }}>{s.name}</strong> ({s.yearLabel}) — Last active{' '}
                        {s.lastActiveDaysAgo} day(s) ago • Streak: {s.streak?.current || 0}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {isAdmin && (
            <form className="np-card" onSubmit={handleSaveXpRules}>
              <div className="np-card-header">
                <span className="np-card-title">
                  <Settings size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Admin XP Rules Configuration
                </span>
              </div>
              <div className="pf-grid-4">
                {Object.entries(xpDraft).map(([key, val]) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {key}
                    </label>
                    <input
                      type="number"
                      className="pf-input"
                      value={val}
                      onChange={(e) =>
                        setXpDraft((prev) => ({ ...prev, [key]: Number(e.target.value) || 0 }))
                      }
                    />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14 }}>
                <button type="submit" className="np-btn-primary">
                  Save XP Rules
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {/* Achievement Detail Modal */}
      {selectedBadge && (
        <div className="xp-celebration-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedBadge(null)}>
          <div className="xp-celebration-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className={`pf-badge-pill ${selectedBadge.unlocked ? 'pf-pill-green' : 'pf-pill-gray'}`}>
                {selectedBadge.unlocked ? 'Unlocked' : 'Locked'} • {selectedBadge.rarity}
              </span>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <h2 style={{ margin: '0 0 6px', fontSize: 21 }}>{selectedBadge.name}</h2>
            <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#cbd5e1', lineHeight: 1.5 }}>
              {selectedBadge.description}
            </p>
            <div style={{ fontSize: 12.5, color: '#94a3b8', marginBottom: 8 }}>
              Unlock Condition: <strong style={{ color: '#f8fafc' }}>{selectedBadge.conditionText}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
              <span>Progress: {selectedBadge.current} / {selectedBadge.target}</span>
              <strong style={{ color: '#38bdf8' }}>+{selectedBadge.xpReward} XP Reward</strong>
            </div>
            <div className="xp-bar-track">
              <div className="xp-bar-fill" style={{ width: `${selectedBadge.progressPct}%` }} />
            </div>
          </div>
        </div>
      )}

      {/* Level-Up Celebration Overlay */}
      {celebration && (
        <div className="xp-celebration-backdrop" role="alertdialog" aria-modal="true">
          <div className="xp-celebration-card">
            <Sparkles size={40} color="#38bdf8" style={{ marginBottom: 10 }} />
            <h2 style={{ margin: '0 0 6px', fontSize: 24 }}>{celebration.title}</h2>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#a78bfa', marginBottom: 10 }}>
              {celebration.subtitle}
            </div>
            <p style={{ fontSize: 13.5, color: '#cbd5e1', margin: '0 0 20px', lineHeight: 1.5 }}>
              {celebration.detail}
            </p>
            <button
              type="button"
              className="np-btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setCelebration(null)}
            >
              Continue Exploring XP Universe
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
