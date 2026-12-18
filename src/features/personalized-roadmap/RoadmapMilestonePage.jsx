import React from 'react';
import {
  CheckCircle2,
  Circle,
  Lock,
  ArrowRight,
  Target,
  BookOpen,
  Code2,
  ClipboardCheck,
  BarChart3,
} from 'lucide-react';
import RoadmapSharedHeader from './RoadmapSharedHeader';

export default function RoadmapMilestonePage({
  roadmap,
  milestone,
  onNavigate,
}) {
  if (!roadmap || !milestone) {
    return (
      <div className="np-card" style={{ padding: 28 }}>
        <h2>Milestone Not Found</h2>
        <button type="button" className="np-btn-primary" onClick={() => onNavigate?.('/roadmap')}>
          Back to Roadmap
        </button>
      </div>
    );
  }

  const base = `/roadmap/milestone/${milestone.id}`;
  const learnedSet = milestone.learnedSet instanceof Set ? milestone.learnedSet : new Set(milestone.learnedIds || []);
  const practicedSet = milestone.practicedSet instanceof Set ? milestone.practicedSet : new Set(milestone.practicedIds || []);

  if (!milestone.unlocked) {
    return (
      <div className="pf-page">
        <div className="np-card" style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <Lock size={34} color="#64748b" />
          <h2 style={{ margin: 0 }}>Milestone {milestone.number} is Locked</h2>
          <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: 460 }}>
            Complete Milestone {milestone.number - 1} (Learn, Practice, Assessment, and Analysis) first to unlock{' '}
            <strong>{milestone.title}</strong>.
          </p>
          <button type="button" className="np-btn-primary" onClick={() => onNavigate?.('/roadmap')}>
            Return to Roadmap
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pf-page">
      <RoadmapSharedHeader
        roadmap={roadmap}
        milestone={milestone}
        activeSection="overview"
        onNavigate={onNavigate}
      />

      <div className="pf-grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(260px, 0.9fr)' }}>
        {/* Left: Milestone Contents */}
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>Milestone Contents</h2>

          {(milestone.learnItems || []).map((item) => {
            const done = learnedSet.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => onNavigate?.(`${base}/learn`)}
                style={{
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: done ? '#f0fdf4' : '#ffffff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {done ? <CheckCircle2 size={17} color="#16a34a" /> : <BookOpen size={17} color="#2563eb" />}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Learn • +{item.xp || 15} XP</div>
                  </div>
                </div>
                <span className={`pf-badge-pill ${done ? 'pf-pill-green' : 'pf-pill-blue'}`}>
                  {done ? 'Completed' : 'Start'}
                </span>
              </div>
            );
          })}

          {(milestone.practiceItems || []).map((pItem) => {
            const done = practicedSet.has(pItem.id);
            return (
              <div
                key={pItem.id}
                onClick={() => onNavigate?.(`${base}/practice/${pItem.id}`)}
                style={{
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: done ? '#f0fdf4' : '#ffffff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {done ? <CheckCircle2 size={17} color="#16a34a" /> : <Code2 size={17} color="#7c3aed" />}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{pItem.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Practice ({pItem.type}) • +{pItem.xp || 25} XP</div>
                  </div>
                </div>
                <span className={`pf-badge-pill ${done ? 'pf-pill-green' : 'pf-pill-purple'}`}>
                  {done ? 'Completed' : 'Practice'}
                </span>
              </div>
            );
          })}

          <div
            onClick={() => onNavigate?.(`${base}/assess`)}
            style={{
              padding: '11px 14px',
              borderRadius: 10,
              border: '1px solid var(--border-color)',
              background: milestone.assessPassed ? '#f0fdf4' : '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {milestone.assessPassed ? (
                <CheckCircle2 size={17} color="#16a34a" />
              ) : milestone.assessUnlocked ? (
                <ClipboardCheck size={17} color="#2563eb" />
              ) : (
                <Circle size={17} color="#94a3b8" />
              )}
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {milestone.assessment?.title || 'Milestone Assessment'}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  Monitored Assessment • +{milestone.assessment?.xp || 45} XP
                </div>
              </div>
            </div>
            <span
              className={`pf-badge-pill ${
                milestone.assessPassed
                  ? 'pf-pill-green'
                  : milestone.assessUnlocked
                  ? 'pf-pill-blue'
                  : 'pf-pill-gray'
              }`}
            >
              {milestone.assessPassed ? 'Passed' : milestone.assessUnlocked ? 'Ready' : 'Complete Learn & Practice'}
            </span>
          </div>

          <div
            onClick={() => onNavigate?.(`${base}/analyse`)}
            style={{
              padding: '11px 14px',
              borderRadius: 10,
              border: '1px solid var(--border-color)',
              background: milestone.analysisViewed ? '#f0fdf4' : '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BarChart3 size={17} color={milestone.analysisViewed ? '#16a34a' : '#2563eb'} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>Performance Analysis &amp; Sign-Off</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  Review strengths, weak areas &amp; unlock next milestone
                </div>
              </div>
            </div>
            <span className={`pf-badge-pill ${milestone.analysisViewed ? 'pf-pill-green' : 'pf-pill-gray'}`}>
              {milestone.analysisViewed ? 'Reviewed' : 'Analyse'}
            </span>
          </div>
        </div>

        {/* Right: Milestone Goal & Quick Navigation */}
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={18} color="#7c3aed" />
            <h2 style={{ margin: 0, fontSize: 16 }}>Milestone Goal</h2>
          </div>

          <ul style={{ paddingLeft: 18, margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li>Complete all {milestone.learnItems?.length || 0} core learning resources.</li>
            <li>Solve all {milestone.practiceItems?.length || 0} topic-wise practice exercises.</li>
            <li>Clear the monitored milestone assessment ({milestone.assessment?.passingScore || 60}%+ passing score).</li>
            <li>Review Analyse insights to earn +{milestone.xpReward || 80} XP and unlock Milestone {milestone.number + 1}.</li>
          </ul>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            <button
              type="button"
              className="np-btn-primary"
              style={{ justifyContent: 'center' }}
              onClick={() => onNavigate?.(`${base}/learn`)}
            >
              Go to Learn Workspace <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="np-btn-outline"
              style={{ justifyContent: 'center' }}
              onClick={() => onNavigate?.(`${base}/practice`)}
            >
              Open Practice Activities <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
