import React, { useState } from 'react';
import { Trophy, Info } from 'lucide-react';
import './TotalCompletionCard.css';

function MultiRing({ block }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="total-ring-block">
      <div className="total-ring-wrap">
        <svg viewBox="0 0 112 112" className="total-ring-svg">
          <circle cx="56" cy="56" r={radius} fill="none" stroke="#e5e9f2" strokeWidth="9" />
          {block.breakdown.map((item) => {
            const segLen = (item.percent / 100) * circumference;
            const dashOffset = -(offsetAcc / 100) * circumference;
            offsetAcc += item.percent;
            return (
              <circle
                key={item.label}
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="9"
                strokeDasharray={`${segLen} ${circumference - segLen}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                transform="rotate(-90 56 56)"
              />
            );
          })}
        </svg>
        <div className="total-ring-center">
          <strong>
            {block.completedCount}/{block.totalCount}
          </strong>
          <span>{block.label}</span>
        </div>
      </div>

      <div className="total-ring-legend">
        {block.breakdown.map((item) => (
          <div key={item.label} className="total-legend-row">
            <span className="legend-dot" style={{ backgroundColor: item.color }} />
            <span className="total-legend-name">{item.label}</span>
            <span className="total-legend-pct">{item.percent}%</span>
            <span className="total-legend-cnt">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TotalCompletionCard({ data }) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <section className="np-card total-completion-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <Trophy size={18} />
          </span>
          <h3 className="np-card-title">Total Completion Status</h3>
          <div
            className="info-tooltip-wrap"
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
          >
            <button
              type="button"
              className="info-icon-btn"
              aria-label="Total completion info"
              onClick={() => setShowInfo((p) => !p)}
            >
              <Info size={14} />
            </button>
            {showInfo && (
              <div className="np-tooltip-box">
                <p>Tracks overall completion across assigned tests and enrolled courses.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="total-completion-grid">
        <MultiRing block={data.tests} />
        <MultiRing block={data.courses} />
      </div>
    </section>
  );
}
