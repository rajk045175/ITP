import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Trophy,
  Flame,
  CheckCircle2,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { ProgressBarRow } from '../shared/PlacementSharedUI';

export default function RoadmapAnalyticsPage({
  roadmap,
  student,
  onNavigate,
}) {
  if (!roadmap) return null;

  const milestones = roadmap.milestones || [];
  const totalLearn = milestones.reduce((s, m) => s + (m.learnItems?.length || 0), 0);
  const doneLearn = milestones.reduce((s, m) => s + (m.learnDone || 0), 0);
  const totalPractice = milestones.reduce((s, m) => s + (m.practiceItems?.length || 0), 0);
  const donePractice = milestones.reduce((s, m) => s + (m.practiceDone || 0), 0);

  const assessed = milestones.filter((m) => m.bestAssessScore !== null);
  const avgAssess =
    assessed.length > 0
      ? Math.round(assessed.reduce((s, m) => s + m.bestAssessScore, 0) / assessed.length)
      : 0;

  const nextMilestone = milestones.find((m) => m.unlocked && !m.isCompleted) || milestones[0];

  const techEntries = Object.entries(student?.techStats || {}).sort((a, b) => b[1] - a[1]);
  const strongest = techEntries[0];
  const weakest = techEntries[techEntries.length - 1];

  return (
    <div className="pf-page">
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 4 }}>
            <button
              type="button"
              onClick={() => onNavigate?.('/roadmap')}
              style={{ background: 'transparent', border: 'none', color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <ArrowLeft size={13} /> Roadmap
            </button>
            <ChevronRight size={13} />
            <span>Progress &amp; Analytics</span>
          </div>
          <h1>Roadmap Progress &amp; Analytics</h1>
          <p>{roadmap.title} • Year {roadmap.year}</p>
        </div>
        {nextMilestone && (
          <button
            type="button"
            className="np-btn-primary"
            onClick={() => onNavigate?.(`/roadmap/milestone/${nextMilestone.id}`)}
          >
            Continue Milestone {nextMilestone.number} <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="pf-grid-4">
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Overall Roadmap</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{roadmap.percentage}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {roadmap.completedCount} / {roadmap.totalCount} milestones
          </div>
        </div>
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Learn &amp; Practice</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
            {doneLearn}/{totalLearn} • {donePractice}/{totalPractice}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Learn • Practice items</div>
        </div>
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Avg Assessment Score</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{avgAssess}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{assessed.length} assessments taken</div>
        </div>
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>XP &amp; Streak</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span><Trophy size={16} color="#f59e0b" /> {student?.xp || 0}</span>
            <span><Flame size={16} color="#ef4444" /> {student?.streak?.current || 0}d</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Strongest: {strongest ? strongest[0].toUpperCase() : '—'} • Weakest: {weakest ? weakest[0].toUpperCase() : '—'}
          </div>
        </div>
      </div>

      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 16 }}>Milestone-Wise Completion</h2>
        {milestones.map((m) => {
          const totalSteps = (m.learnItems?.length || 0) + (m.practiceItems?.length || 0) + 2;
          const doneSteps =
            (m.learnDone || 0) +
            (m.practiceDone || 0) +
            (m.assessPassed ? 1 : 0) +
            (m.analysisViewed ? 1 : 0);
          const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

          return (
            <div
              key={m.id}
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--border-light)',
                background: 'var(--bg-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {m.isCompleted ? (
                    <CheckCircle2 size={16} color="#16a34a" />
                  ) : !m.unlocked ? (
                    <Lock size={15} color="#94a3b8" />
                  ) : null}
                  <strong style={{ fontSize: 13.5 }}>
                    Milestone {m.number}: {m.title}
                  </strong>
                </div>
                <span className="pf-badge-pill pf-pill-blue">
                  {m.bestAssessScore !== null ? `Assessment: ${m.bestAssessScore}%` : m.statusLabel}
                </span>
              </div>
              <ProgressBarRow
                label={`Learn ${m.learnDone || 0}/${m.learnItems?.length || 0} • Practice ${m.practiceDone || 0}/${m.practiceItems?.length || 0}`}
                value={pct}
                rightText={`${pct}%`}
                color={m.isCompleted ? '#16a34a' : '#2563eb'}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
