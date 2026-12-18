import React from 'react';
import {
  Award,
  Zap,
  Flame,
  Target,
  CheckCircle2,
  Lock,
  Search,
  ShieldCheck,
  Layers,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import {
  DETECTIVE_RANKS,
  DIFFICULTY_LEVELS,
  MYSTERY_CASES,
} from '../../../data/techDetectiveData';
import { formatDuration } from '../../../utils/techDetectiveStorage';

const ACH_ICONS = {
  CheckCircle2,
  Search,
  Target,
  Award,
  ShieldCheck,
  Zap,
  Layers,
  Flame,
};

export default function DetectiveAchievements({
  state,
  stats,
  onBackToDashboard,
  onOpenResults,
}) {
  const completedList = Object.entries(state.completedCases || {})
    .filter(([, rec]) => rec?.isCorrect)
    .map(([caseId, rec]) => ({
      caseObj: MYSTERY_CASES.find((c) => c.id === caseId),
      record: rec,
    }))
    .filter((item) => item.caseObj);

  const nextRankXpPct = stats.nextRank
    ? Math.min(100, Math.round((stats.totalXp / stats.nextRank.minXp) * 100))
    : 100;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="td-btn td-btn-secondary" onClick={onBackToDashboard}>
          <ArrowLeft size={15} /> Back to Investigation Hub
        </button>
        <span className="td-badge td-badge-purple">
          {stats.unlockedAchievementCount} / {stats.achievements.length} Badges Unlocked
        </span>
      </div>

      {/* Rank & Performance Summary */}
      <div className="td-welcome-board" style={{ marginBottom: 22 }}>
        <div>
          <span className="td-badge td-badge-amber">
            <Award size={12} /> DETECTIVE PROGRESS &amp; REWARDS
          </span>
          <h1 className="td-welcome-title" style={{ fontSize: 24 }}>
            {stats.currentRank.name}
          </h1>
          <p className="td-welcome-subtitle" style={{ marginBottom: 14 }}>
            {stats.nextRank
              ? `Next Rank: ${stats.nextRank.name} (${stats.nextRank.minXp} XP & ${stats.nextRank.minCases} cases)`
              : 'Maximum Detective Rank Achieved!'}
          </p>
          <div style={{ maxWidth: 420 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>
              <span>Rank Progress</span>
              <span>{nextRankXpPct}%</span>
            </div>
            <div className="td-progress-track">
              <div className="td-progress-fill" style={{ width: `${nextRankXpPct}%` }} />
            </div>
          </div>
        </div>

        <div className="td-agent-meta-grid">
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Total XP</div>
            <div className="td-agent-chip-val" style={{ color: '#22d3ee' }}>
              <Zap size={14} /> {stats.totalXp}
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Case XP</div>
            <div className="td-agent-chip-val">{stats.baseXp} XP</div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Bonus XP</div>
            <div className="td-agent-chip-val" style={{ color: '#d8b4fe' }}>
              +{stats.achievementXp} XP
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Accuracy</div>
            <div className="td-agent-chip-val" style={{ color: '#6ee7b7' }}>
              <Target size={14} /> {stats.accuracy}%
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">Daily Streak</div>
            <div className="td-agent-chip-val" style={{ color: '#fcd34d' }}>
              <Flame size={14} /> {stats.streakDays} Days
            </div>
          </div>
          <div className="td-agent-chip">
            <div className="td-agent-chip-label">First-Try Solves</div>
            <div className="td-agent-chip-val">{stats.firstTrySolves}</div>
          </div>
        </div>
      </div>

      {/* Detective Ranks Ladder */}
      <h2 className="td-section-title" style={{ marginBottom: 12 }}>
        Detective Rank Progression
      </h2>
      <div className="td-stats-grid" style={{ marginBottom: 24 }}>
        {DETECTIVE_RANKS.map((rank) => {
          const unlocked = stats.totalXp >= rank.minXp && stats.completedCount >= rank.minCases;
          const isCurrent = stats.currentRank.id === rank.id;
          return (
            <div
              key={rank.id}
              className="td-stat-card"
              style={{
                borderColor: isCurrent
                  ? '#22d3ee'
                  : unlocked
                  ? 'rgba(16, 185, 129, 0.35)'
                  : 'rgba(148, 163, 184, 0.16)',
                opacity: unlocked ? 1 : 0.6,
              }}
            >
              <div className="td-stat-top">
                <span>{rank.badge}</span>
                {unlocked ? <CheckCircle2 size={15} color="#10b981" /> : <Lock size={14} />}
              </div>
              <div style={{ fontWeight: 800, fontSize: 15, color: rank.color }}>{rank.name}</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>
                {rank.minXp} XP • {rank.minCases} Cases
              </div>
              <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 'auto', paddingTop: 6 }}>
                {rank.perks}
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievement Badges */}
      <h2 className="td-section-title" style={{ marginBottom: 12 }}>
        Achievement Badges
      </h2>
      <div className="td-categories-grid" style={{ marginBottom: 24 }}>
        {stats.achievements.map((ach) => {
          const Icon = ACH_ICONS[ach.icon] || Award;
          return (
            <div
              key={ach.id}
              className="td-card"
              style={{
                borderColor: ach.unlocked
                  ? 'rgba(34, 211, 238, 0.45)'
                  : 'rgba(148, 163, 184, 0.16)',
                opacity: ach.unlocked ? 1 : 0.58,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div
                  className="td-cat-icon"
                  style={{
                    color: ach.unlocked ? '#22d3ee' : '#64748b',
                    background: ach.unlocked ? 'rgba(34, 211, 238, 0.14)' : 'rgba(15, 23, 42, 0.7)',
                  }}
                >
                  <Icon size={20} />
                </div>
                <span className={`td-badge ${ach.unlocked ? 'td-badge-green' : 'td-badge-locked'}`}>
                  {ach.unlocked ? `+${ach.xpBonus} XP Unlocked` : `+${ach.xpBonus} XP`}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#ffffff', marginBottom: 4 }}>
                {ach.title}
              </div>
              <div style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.45 }}>
                {ach.description}
              </div>
            </div>
          );
        })}
      </div>

      {/* Difficulty Progression */}
      <h2 className="td-section-title" style={{ marginBottom: 12 }}>
        Difficulty Clearance Progression
      </h2>
      <div className="td-difficulty-grid" style={{ marginBottom: 24 }}>
        {DIFFICULTY_LEVELS.map((lvl) => {
          const totalInDiff = MYSTERY_CASES.filter((c) => c.difficulty === lvl.id).length;
          const solvedInDiff = MYSTERY_CASES.filter(
            (c) => c.difficulty === lvl.id && state.completedCases?.[c.id]?.isCorrect
          ).length;
          const pct = totalInDiff > 0 ? Math.round((solvedInDiff / totalInDiff) * 100) : 0;
          return (
            <div key={lvl.id} className="td-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong style={{ color: lvl.color }}>{lvl.label}</strong>
                <span style={{ fontSize: 12, color: '#cbd5e1' }}>
                  {solvedInDiff} / {totalInDiff}
                </span>
              </div>
              <div className="td-progress-track">
                <div className="td-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Completed Investigation History */}
      <h2 className="td-section-title" style={{ marginBottom: 12 }}>
        Completed Investigation History
      </h2>
      {completedList.length === 0 ? (
        <div className="td-card" style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
          No cases completed yet. Solve your first mystery to populate your forensic history!
        </div>
      ) : (
        <div className="td-cases-grid">
          {completedList.map(({ caseObj, record }) => (
            <div key={caseObj.id} className="td-card td-case-card status-completed">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="td-badge td-badge-blue">{caseObj.caseNumber}</span>
                  <span className="td-badge td-badge-green">+{record.xpEarned} XP</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#ffffff', marginBottom: 6 }}>
                  {caseObj.title}
                </div>
                <div className="td-meta-row" style={{ fontSize: 12 }}>
                  <span className="td-meta-item">
                    <Target size={13} color="#10b981" /> {record.accuracy}% Accuracy
                  </span>
                  <span className="td-meta-item">
                    <Clock size={13} color="#22d3ee" /> {formatDuration(record.timeTakenSec)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="td-btn td-btn-secondary"
                style={{ width: '100%' }}
                onClick={() => onOpenResults(caseObj.id)}
              >
                View Forensic Report
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
