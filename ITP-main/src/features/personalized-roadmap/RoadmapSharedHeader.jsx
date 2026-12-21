import React from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Compass,
  BookOpen,
  Code2,
  ClipboardCheck,
  BarChart3,
  Trophy,
} from 'lucide-react';
import '../shared/PlacementFeatures.css';

export default function RoadmapSharedHeader({
  roadmap,
  milestone,
  activeSection = 'overview', // 'overview' | 'learn' | 'practice' | 'assess' | 'analyse'
  subLabel = null,
  onNavigate,
}) {
  if (!roadmap || !milestone) return null;

  const base = `/roadmap/milestone/${milestone.id}`;
  const totalItems =
    (milestone.learnItems?.length || 0) +
    (milestone.practiceItems?.length || 0) +
    2; // assess + analyse
  const doneItems =
    (milestone.learnDone || 0) +
    (milestone.practiceDone || 0) +
    (milestone.assessPassed ? 1 : 0) +
    (milestone.analysisViewed ? 1 : 0);
  const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Compass, path: base },
    { id: 'learn', label: 'Learn', icon: BookOpen, path: `${base}/learn` },
    { id: 'practice', label: 'Practice', icon: Code2, path: `${base}/practice` },
    { id: 'assess', label: 'Assess', icon: ClipboardCheck, path: `${base}/assess` },
    { id: 'analyse', label: 'Analyse', icon: BarChart3, path: `${base}/analyse` },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => onNavigate?.('/roadmap')}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--primary-blue)',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <ArrowLeft size={13} /> Roadmap
        </button>
        <ChevronRight size={13} />
        <span>{roadmap.title}</span>
        <ChevronRight size={13} />
        <span>Milestone {milestone.number}</span>
        {subLabel && (
          <>
            <ChevronRight size={13} />
            <strong style={{ color: 'var(--text-primary)' }}>{subLabel}</strong>
          </>
        )}
      </div>

      {/* Milestone Banner Card */}
      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 20, fontFamily: 'var(--font-display)' }}>
                Milestone {milestone.number}: {milestone.title}
              </h1>
              <span
                className={`pf-badge-pill ${
                  milestone.isCompleted
                    ? 'pf-pill-green'
                    : milestone.unlocked
                    ? 'pf-pill-blue'
                    : 'pf-pill-gray'
                }`}
              >
                {milestone.isCompleted ? 'Completed' : milestone.statusLabel || 'In Progress'}
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
              {milestone.objective}
            </p>
          </div>

          <span className="pf-badge-pill pf-pill-amber">
            <Trophy size={13} /> +{milestone.xpReward || 80} XP (On Completion)
          </span>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
              Progress: {pct}% ({doneItems} of {totalItems} steps completed)
            </span>
          </div>
          <div style={{ height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                background: milestone.isCompleted ? '#16a34a' : '#2563eb',
                borderRadius: 999,
                transition: 'width 0.25s ease',
              }}
            />
          </div>
        </div>

        {/* Section Tabs */}
        <div className="pf-tabs" style={{ margin: 0 }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`pf-tab-btn ${activeSection === t.id ? 'active' : ''}`}
                onClick={() => onNavigate?.(t.path)}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
