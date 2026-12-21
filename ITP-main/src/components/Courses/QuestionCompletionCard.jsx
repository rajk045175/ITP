import React, { useState } from 'react';
import { ShieldCheck, Info } from 'lucide-react';
import './QuestionCompletionCard.css';

export default function QuestionCompletionCard({ data }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const [showInfo, setShowInfo] = useState(false);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <section className="np-card q-completion-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <ShieldCheck size={18} />
          </span>
          <h3 className="np-card-title">Question Completion Status</h3>
          <div
            className="info-tooltip-wrap"
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
          >
            <button
              type="button"
              className="info-icon-btn"
              aria-label="Question completion info"
              onClick={() => setShowInfo((p) => !p)}
            >
              <Info size={14} />
            </button>
            {showInfo && (
              <div className="np-tooltip-box">
                <p>Status distribution across all assigned course and practice questions.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="q-completion-body">
        <div className="q-donut-wrap">
          <svg viewBox="0 0 130 130" className="q-donut-svg">
            {data.segments.map((seg) => {
              const dashLength = (seg.percent / 100) * circumference;
              const dashOffset = -(cumulativePercent / 100) * circumference;
              cumulativePercent += seg.percent;
              const isHovered = hoveredSegment?.label === seg.label;

              return (
                <circle
                  key={seg.label}
                  cx="65"
                  cy="65"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? 18 : 15}
                  strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 65 65)"
                  className="q-donut-slice"
                  onMouseEnter={() => setHoveredSegment(seg)}
                  onMouseLeave={() => setHoveredSegment(null)}
                />
              );
            })}
          </svg>

          <div className="q-donut-center">
            <strong>{hoveredSegment ? hoveredSegment.count : data.total}</strong>
            <span>{hoveredSegment ? hoveredSegment.label : 'Questions'}</span>
          </div>
        </div>

        <div className="q-legend-list">
          {data.segments.map((seg) => (
            <div
              key={seg.label}
              className={`q-legend-row ${
                hoveredSegment?.label === seg.label ? 'active' : ''
              }`}
              onMouseEnter={() => setHoveredSegment(seg)}
              onMouseLeave={() => setHoveredSegment(null)}
            >
              <span className="legend-dot" style={{ backgroundColor: seg.color }} />
              <span className="q-legend-label">{seg.label}</span>
              <span className="q-legend-pct">{seg.percent}%</span>
              <span className="q-legend-count">({seg.count})</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
