import React from 'react';
import {
  Shield,
  Flame,
  Target,
  Zap,
  CheckCircle2,
  FolderSearch,
  Clock,
  FileSearch,
  Globe,
  Database,
  Network,
  ShieldAlert,
  Bug,
  ServerCrash,
  Cpu,
  Lock,
  Unlock,
  ArrowRight,
  Activity,
  Award,
} from 'lucide-react';
import {
  MYSTERY_CATEGORIES,
  DIFFICULTY_LEVELS,
  MYSTERY_CASES,
} from '../../../data/techDetectiveData';
import { getCaseStatus } from '../../../utils/techDetectiveStorage';

const CATEGORY_ICONS = {
  Globe,
  Database,
  Network,
  ShieldAlert,
  Bug,
  ServerCrash,
  Cpu,
};

function difficultyBadgeClass(diff) {
  if (diff === 'Beginner') return 'td-badge-green';
  if (diff === 'Intermediate') return 'td-badge-blue';
  if (diff === 'Advanced') return 'td-badge-purple';
  return 'td-badge-red';
}

export default function TechDetectiveDashboard({
  student,
  state,
  stats,
  onOpenCaseReport,
  onOpenEvidenceBoard,
  onBrowseCategory,
  onBrowseDifficulty,
  onOpenCasesCatalogue,
  onOpenAchievements,
}) {
  const featuredCase =
    MYSTERY_CASES.find((c) => c.id === 'case-001') || MYSTERY_CASES[0];
  const featuredStatus = getCaseStatus(featuredCase, state, stats);

  // Recent investigations: combine recentCaseIds + any active/completed cases
  const recentIds = Array.from(
    new Set([
      ...(state.recentCaseIds || []),
      ...Object.keys(state.activeCases || {}),
      ...Object.keys(state.completedCases || {}),
    ])
  ).slice(0, 4);

  const recentCases = recentIds
    .map((id) => MYSTERY_CASES.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <div>
      {/* A. Welcome Investigation Board */}
      <section className="td-welcome-board" aria-label="Welcome Investigation Board">
        <div>
          <span className="td-badge td-badge-cyan">
            <Shield size={12} /> FOURTH-YEAR SIGNATURE EXPERIENCE • CLEARANCE: {stats.currentRank.badge}
          </span>
          <h1 className="td-welcome-title">Welcome to TechDetective</h1>
          <p className="td-welcome-subtitle">
            Every problem has a clue. Every clue leads to a discovery.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="td-btn td-btn-primary"
              onClick={onOpenCasesCatalogue}
            >
              <FolderSearch size={16} /> Explore Mystery Cases
            </button>
            <button
              type="button"
              className="td-btn td-btn-secondary"
              onClick={onOpenAchievements}
            >
              <Award size={16} /> Detective Ranks &amp; Rewards
            </button>
          </div>
        </div>

        <div className="td-agent-meta-grid">
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Detective Agent</div>
            <div className="td-agent-chip-val">{student?.name || 'DIVYA B'}</div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Detective Level</div>
            <div className="td-agent-chip-val" style={{ color: stats.currentRank.color }}>
              {stats.currentRank.name}
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Total XP Points</div>
            <div className="td-agent-chip-val" style={{ color: '#22d3ee' }}>
              <Zap size={14} /> {stats.totalXp} XP
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Cases Solved</div>
            <div className="td-agent-chip-val" style={{ color: '#10b981' }}>
              <CheckCircle2 size={14} /> {stats.completedCount} / {stats.totalCases}
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Accuracy</div>
            <div className="td-agent-chip-val" style={{ color: '#93c5fd' }}>
              <Target size={14} /> {stats.accuracy}%
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Active Streak</div>
            <div className="td-agent-chip-val" style={{ color: '#fcd34d' }}>
              <Flame size={14} /> {stats.streakDays} Day{stats.streakDays > 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </section>

      {/* B. Investigation Statistics */}
      <section className="td-stats-grid" aria-label="Investigation Statistics">
        <div className="td-stat-card">
          <div className="td-stat-top">
            <span>Total Cases</span>
            <FolderSearch size={16} color="#22d3ee" />
          </div>
          <div className="td-stat-value">{stats.totalCases}</div>
        </div>
        <div className="td-stat-card">
          <div className="td-stat-top">
            <span>Cases Completed</span>
            <CheckCircle2 size={16} color="#10b981" />
          </div>
          <div className="td-stat-value" style={{ color: '#6ee7b7' }}>
            {stats.completedCount}
          </div>
        </div>
        <div className="td-stat-card">
          <div className="td-stat-top">
            <span>Active Investigations</span>
            <Activity size={16} color="#3b82f6" />
          </div>
          <div className="td-stat-value" style={{ color: '#93c5fd' }}>
            {stats.activeCount}
          </div>
        </div>
        <div className="td-stat-card">
          <div className="td-stat-top">
            <span>XP Earned</span>
            <Zap size={16} color="#a855f7" />
          </div>
          <div className="td-stat-value" style={{ color: '#d8b4fe' }}>
            {stats.totalXp}
          </div>
        </div>
        <div className="td-stat-card">
          <div className="td-stat-top">
            <span>Current Rank</span>
            <Award size={16} color="#f59e0b" />
          </div>
          <div className="td-stat-value" style={{ fontSize: 16, color: stats.currentRank.color }}>
            {stats.currentRank.name}
          </div>
        </div>
      </section>

      {/* C. Featured Mystery */}
      <section className="td-featured-card" aria-label="Featured Mystery">
        <div className="td-featured-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="td-badge td-badge-cyan">FEATURED MYSTERY</span>
            <span className="td-badge td-badge-blue">{featuredCase.caseNumber}</span>
            <span className={`td-badge ${difficultyBadgeClass(featuredCase.difficulty)}`}>
              {featuredCase.difficulty}
            </span>
          </div>
          <h2 className="td-featured-title">
            {featuredCase.caseNumber} – {featuredCase.title.toUpperCase()}
          </h2>
          <p className="td-featured-desc">{featuredCase.shortDescription}</p>
          <div className="td-meta-row">
            <span className="td-meta-item">
              <Clock size={14} color="#22d3ee" /> {featuredCase.estimatedTime}
            </span>
            <span className="td-meta-item">
              <FileSearch size={14} color="#93c5fd" /> {featuredCase.clues.length} Clues Available
            </span>
            <span className="td-meta-item" style={{ color: '#fcd34d', fontWeight: 700 }}>
              <Zap size={14} /> +{featuredCase.xpReward} XP Reward
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
          <button
            type="button"
            className="td-btn td-btn-primary"
            onClick={() => onOpenCaseReport(featuredCase.id)}
          >
            {featuredStatus === 'completed'
              ? 'Review Case File'
              : featuredStatus === 'active'
              ? 'Continue Investigation'
              : 'Start Investigation'}{' '}
            <ArrowRight size={16} />
          </button>
          {featuredStatus === 'active' && (
            <button
              type="button"
              className="td-btn td-btn-secondary"
              onClick={() => onOpenEvidenceBoard(featuredCase.id)}
            >
              Jump to Evidence Board
            </button>
          )}
        </div>
      </section>

      {/* D. Mystery Categories */}
      <div className="td-section-head">
        <div>
          <h3 className="td-section-title">Mystery Categories</h3>
          <p className="td-section-sub">
            Select a technical domain to open its dedicated case files
          </p>
        </div>
        <button
          type="button"
          className="td-btn td-btn-secondary"
          onClick={onOpenCasesCatalogue}
        >
          View All {stats.totalCases} Cases
        </button>
      </div>

      <div className="td-categories-grid">
        {MYSTERY_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.icon] || Globe;
          const catCases = MYSTERY_CASES.filter((c) => c.category === cat.id);
          const solvedInCat = catCases.filter(
            (c) => state.completedCases?.[c.id]?.isCorrect
          ).length;

          return (
            <button
              key={cat.id}
              type="button"
              className="td-card td-card-hover td-cat-card"
              onClick={() => onBrowseCategory(cat.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                <div className="td-cat-icon" style={{ color: cat.accent }}>
                  <Icon size={20} />
                </div>
                <span className="td-badge td-badge-blue">
                  {solvedInCat}/{catCases.length} Solved
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#ffffff' }}>{cat.name}</div>
              <div style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.45 }}>
                {cat.description}
              </div>
            </button>
          );
        })}
      </div>

      {/* E. Investigation Difficulty Levels */}
      <div className="td-section-head">
        <div>
          <h3 className="td-section-title">Investigation Difficulty Levels</h3>
          <p className="td-section-sub">
            Solve cases to unlock higher security clearances and complex scenarios
          </p>
        </div>
      </div>

      <div className="td-difficulty-grid">
        {DIFFICULTY_LEVELS.map((lvl) => {
          const isUnlocked = stats.unlockedDifficulties.includes(lvl.id);
          const countInLevel = MYSTERY_CASES.filter((c) => c.difficulty === lvl.id).length;

          return (
            <div
              key={lvl.id}
              className={`td-card td-diff-card ${isUnlocked ? 'td-card-hover' : 'locked'}`}
              style={{ cursor: isUnlocked ? 'pointer' : 'default' }}
              onClick={() => isUnlocked && onBrowseDifficulty(lvl.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  className="td-badge"
                  style={{
                    background: `${lvl.color}22`,
                    color: lvl.color,
                    border: `1px solid ${lvl.color}55`,
                  }}
                >
                  {lvl.label}
                </span>
                {isUnlocked ? (
                  <Unlock size={15} color="#10b981" />
                ) : (
                  <Lock size={15} color="#94a3b8" />
                )}
              </div>
              <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.45 }}>
                {lvl.description}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: 8, fontSize: 12, color: isUnlocked ? '#6ee7b7' : '#94a3b8' }}>
                {isUnlocked ? `${countInLevel} Cases Available • Unlocked` : lvl.unlockText}
              </div>
            </div>
          );
        })}
      </div>

      {/* F. Recent Investigations */}
      <div className="td-section-head">
        <div>
          <h3 className="td-section-title">Recent Investigations</h3>
          <p className="td-section-sub">
            Resume active investigations or review recently closed mysteries
          </p>
        </div>
      </div>

      {recentCases.length === 0 ? (
        <div className="td-card" style={{ textAlign: 'center', padding: '28px 20px' }}>
          <p style={{ color: '#94a3b8', marginBottom: 14, fontSize: 14 }}>
            No investigations opened yet. Start with <strong>CASE #001 – The Website That Disappeared</strong> to begin your detective record.
          </p>
          <button
            type="button"
            className="td-btn td-btn-primary"
            onClick={() => onOpenCaseReport('case-001')}
          >
            Open CASE #001 <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="td-cases-grid">
          {recentCases.map((c) => {
            const status = getCaseStatus(c, state, stats);
            const activeData = state.activeCases?.[c.id];
            const completedData = state.completedCases?.[c.id];
            const investigatedCount = activeData?.investigatedClueIds?.length || 0;
            const pct =
              status === 'completed'
                ? 100
                : Math.round((investigatedCount / c.clues.length) * 100);

            return (
              <div key={c.id} className={`td-card td-card-hover td-case-card status-${status}`}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="td-badge td-badge-blue">{c.caseNumber}</span>
                    {status === 'completed' ? (
                      <span className="td-badge td-badge-green">Completed</span>
                    ) : (
                      <span className="td-badge td-badge-cyan">In Progress</span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#ffffff', marginBottom: 6 }}>
                    {c.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#94a3b8', marginBottom: 12 }}>
                    {status === 'completed'
                      ? `Solved • +${completedData?.xpEarned || c.xpReward} XP • ${completedData?.accuracy || 100}% Accuracy`
                      : `${investigatedCount} of ${c.clues.length} clues investigated`}
                  </div>
                  <div className="td-progress-track">
                    <div className="td-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  className="td-btn td-btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() =>
                    status === 'active'
                      ? onOpenEvidenceBoard(c.id)
                      : onOpenCaseReport(c.id)
                  }
                >
                  {status === 'completed' ? 'Review Case' : 'Continue Investigation'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
