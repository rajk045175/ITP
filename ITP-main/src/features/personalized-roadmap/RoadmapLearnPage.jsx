import React from 'react';
import {
  CheckCircle2,
  BookOpen,
  PlayCircle,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import RoadmapSharedHeader from './RoadmapSharedHeader';

export default function RoadmapLearnPage({
  roadmap,
  milestone,
  onCompleteLearnItem,
  onNavigate,
}) {
  if (!roadmap || !milestone) return null;

  const learnedSet = milestone.learnedSet instanceof Set ? milestone.learnedSet : new Set(milestone.learnedIds || []);
  const base = `/roadmap/milestone/${milestone.id}`;

  return (
    <div className="pf-page">
      <RoadmapSharedHeader
        roadmap={roadmap}
        milestone={milestone}
        activeSection="learn"
        subLabel="Learn"
        onNavigate={onNavigate}
      />

      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5 }}>Concept Explanations &amp; Study Notes</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              {milestone.learnDone || 0} of {milestone.learnItems?.length || 0} learning resources completed
            </p>
          </div>

          <button
            type="button"
            className="np-btn-primary"
            onClick={() => onNavigate?.(`${base}/practice`)}
          >
            Continue to Practice <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(milestone.learnItems || []).map((item, idx) => {
            const done = learnedSet.has(item.id);
            return (
              <div
                key={item.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderLeft: `4px solid ${done ? '#22c55e' : '#2563eb'}`,
                  borderRadius: 12,
                  padding: 18,
                  background: done ? '#f0fdf4' : '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <BookOpen size={18} color={done ? '#16a34a' : '#2563eb'} />
                    <div>
                      <strong style={{ fontSize: 15 }}>
                        Topic {idx + 1}: {item.title}
                      </strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        +{item.xp || 15} XP • Study Notes &amp; Examples
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={done ? 'np-btn-outline' : 'np-btn-primary'}
                    disabled={done}
                    onClick={() => onCompleteLearnItem?.(item)}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 size={14} color="#16a34a" /> Completed
                      </>
                    ) : (
                      `Mark as Completed (+${item.xp || 15} XP)`
                    )}
                  </button>
                </div>

                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {item.summary}
                </p>

                {Array.isArray(item.keyPoints) && item.keyPoints.length > 0 && (
                  <div
                    style={{
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 8,
                      padding: '10px 14px',
                    }}
                  >
                    <strong style={{ fontSize: 12.5 }}>Key Takeaways &amp; Examples:</strong>
                    <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {item.keyPoints.map((kp, kIdx) => (
                        <li key={kIdx}>{kp}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: 12.5 }}>
                  <span className="pf-badge-pill pf-pill-purple">
                    <PlayCircle size={12} /> Video Concept: {item.title} (10m)
                  </span>
                  {(milestone.lmsLinks || []).map((lnk) => (
                    <button
                      key={lnk.route}
                      type="button"
                      className="np-btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() => onNavigate?.(lnk.route)}
                    >
                      <ExternalLink size={12} /> {lnk.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
