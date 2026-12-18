import React from 'react';
import { Activity, ArrowRight, Sparkles, Info } from 'lucide-react';
import './ActivityProfileCard.css';

export default function ActivityProfileCard({ activityProfile, onNavigate }) {
  if (!activityProfile) return null;

  const {
    score,
    tier,
    tierColor,
    tierBg,
    summary,
    windowDays,
    breakdown,
    recommendations,
  } = activityProfile;

  return (
    <section className="fy-card ap-card" aria-label="Student Activity Profile">
      <div className="ap-header">
        <div className="ap-title-row">
          <span className="ap-icon">
            <Activity size={18} />
          </span>
          <div>
            <h3 className="fy-card-title" style={{ margin: 0 }}>
              Student Activity Profile
            </h3>
            <p className="fy-card-sub">
              Rolling {windowDays}-day engagement index (updates live as you learn)
            </p>
          </div>
        </div>

        <div className="ap-score-badge-wrap">
          <span
            className="ap-tier-pill"
            style={{ background: tierBg, color: tierColor }}
          >
            {tier}
          </span>
          <div className="ap-score-num">
            <strong>{score}</strong>
            <span>/ 100</span>
          </div>
        </div>
      </div>

      <p className="ap-summary">{summary}</p>

      <div className="ap-body-grid">
        {/* 6-Pillar Breakdown */}
        <div className="ap-breakdown">
          {breakdown.map((item) => (
            <div key={item.key} className="ap-metric-row">
              <div className="ap-metric-label">
                <span>{item.label}</span>
                <strong>
                  {item.points}/{item.maxPoints} pts
                </strong>
              </div>
              <div className="fy-progress-bar" style={{ height: 6 }}>
                <div
                  className="fy-progress-fill"
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Personalized Recommendations */}
        <div className="ap-recs">
          <div className="ap-recs-head">
            <Sparkles size={14} color="#2563eb" />
            <span>Recommended Next Steps ({tier})</span>
          </div>
          <div className="ap-recs-list">
            {recommendations.map((rec) => (
              <div key={rec.id} className="ap-rec-item">
                <div>
                  <strong>{rec.title}</strong>
                  <p>{rec.reason}</p>
                </div>
                <button
                  type="button"
                  className="fy-btn fy-btn-secondary ap-rec-btn"
                  onClick={() => onNavigate(rec.route)}
                >
                  <span>{rec.cta}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="ap-disclaimer">
        <Info size={13} />
        <span>
          This engagement profile reflects your rolling 30-day learning activity — not an academic grade or permanent label.
        </span>
      </div>
    </section>
  );
}
