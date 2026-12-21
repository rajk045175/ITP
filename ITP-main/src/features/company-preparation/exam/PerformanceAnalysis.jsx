import React from 'react';
import { TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { ProgressBarRow } from '../../shared/PlacementSharedUI';

export default function PerformanceAnalysis({ result }) {
  const breakdown = result.topicBreakdown || [];
  const weakTopics = result.weakTopics || [];

  return (
    <div className="pf-grid-2">
      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={18} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: 15.5 }}>Topic-Wise Performance Analysis</h3>
        </div>
        {breakdown.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No topic data available.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {breakdown.map((t) => (
              <ProgressBarRow
                key={t.topic}
                label={`${t.topic} (${t.correct}/${t.total} correct)`}
                value={t.accuracy}
                rightText={`${t.accuracy}%`}
                color={
                  t.accuracy >= 70
                    ? '#16a34a'
                    : t.accuracy >= 50
                    ? '#f59e0b'
                    : '#dc2626'
                }
              />
            ))}
          </div>
        )}
      </div>

      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Target size={18} color="#7c3aed" />
          <h3 style={{ margin: 0, fontSize: 15.5 }}>Recommendations & Focus Areas</h3>
        </div>

        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
            Areas Requiring Improvement
          </div>
          {weakTopics.length > 0 ? (
            <div className="pf-chip-list">
              {weakTopics.map((wt) => (
                <span key={wt} className="pf-chip missing">
                  <AlertTriangle size={12} /> {wt}
                </span>
              ))}
            </div>
          ) : (
            <span className="pf-badge-pill pf-pill-green">
              Strong performance across all tested topics!
            </span>
          )}
        </div>

        <div
          style={{
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 10,
            padding: 12,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#1d4ed8' }}>
            Recommended Next Preparation Topic
          </div>
          <div style={{ fontSize: 14.5, fontWeight: 700, marginTop: 2 }}>
            {result.recommendedNextTopic}
          </div>
        </div>

        {(result.violationEvents || []).length > 0 && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 10,
              padding: 12,
              fontSize: 12.5,
            }}
          >
            <strong style={{ color: '#b91c1c' }}>
              Proctoring Log ({result.violationCount} Violation{result.violationCount > 1 ? 's' : ''})
            </strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: '#7f1d1d' }}>
              {result.violationEvents.map((ev, i) => (
                <li key={i}>
                  {ev.reason} ({new Date(ev.timestamp).toLocaleTimeString()})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
