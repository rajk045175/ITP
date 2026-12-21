import React, { useState } from 'react';
import { Clock, Info, BookOpen, ClipboardCheck, Code2 } from 'lucide-react';
import './TimeSpentCard.css';

const BUBBLE_ICONS = {
  learning: BookOpen,
  assessment: ClipboardCheck,
  practice: Code2,
};

export default function TimeSpentCard({ data }) {
  const [activityFilter, setActivityFilter] = useState('All Activities');
  const [hoveredBubble, setHoveredBubble] = useState(null);
  const [showInfo, setShowInfo] = useState(false);

  const visibleItems =
    activityFilter === 'All Activities'
      ? data.items
      : data.items.filter((item) => item.label === activityFilter);

  return (
    <section className="np-card time-spent-card">
      <div className="time-spent-head">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <Clock size={18} />
          </span>
          <h3 className="np-card-title">Time Spent</h3>
          <div
            className="info-tooltip-wrap"
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
          >
            <button
              type="button"
              className="info-icon-btn"
              aria-label="Time spent details"
              onClick={() => setShowInfo((p) => !p)}
            >
              <Info size={14} />
            </button>
            {showInfo && (
              <div className="np-tooltip-box">
                <p>Breakdown of active time spent across learning modules, assessments, and coding practice.</p>
              </div>
            )}
          </div>
        </div>

        <select
          className="contrib-select"
          value={activityFilter}
          onChange={(e) => setActivityFilter(e.target.value)}
          aria-label="Filter time spent by activity"
        >
          <option value="All Activities">All Activities</option>
          <option value="Learning Contents">Learning Contents</option>
          <option value="Assessment">Assessment</option>
          <option value="Practice">Practice</option>
        </select>
      </div>

      <div className="time-spent-body">
        <div className="bubble-stage" aria-label="Time Spent Bubble Chart">
          {data.items.map((item) => {
            const Icon = BUBBLE_ICONS[item.id] || BookOpen;
            const isDimmed =
              (activityFilter !== 'All Activities' && activityFilter !== item.label) ||
              (hoveredBubble && hoveredBubble !== item.id);

            return (
              <div
                key={item.id}
                className={`time-bubble bubble-${item.id} ${isDimmed ? 'dimmed' : ''}`}
                style={{ background: item.gradient }}
                onMouseEnter={() => setHoveredBubble(item.id)}
                onMouseLeave={() => setHoveredBubble(null)}
              >
                <Icon size={item.id === 'learning' ? 18 : 14} className="bubble-icon" />
                <strong className="bubble-time">{item.bubbleTime}</strong>
                <span className="bubble-label">{item.label}</span>

                {hoveredBubble === item.id && (
                  <div className="bubble-hover-tip">
                    {item.label}: {item.shortTime} ({item.percent}%)
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="time-spent-summary">
          <div className="total-time-box">
            <div className="total-time-icon">
              <Clock size={18} />
            </div>
            <div>
              <span className="total-time-caption">Total Time Spent</span>
              <strong className="total-time-value">{data.totalLabel}</strong>
            </div>
          </div>

          <div className="time-legend-list">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="time-legend-row"
                onMouseEnter={() => setHoveredBubble(item.id)}
                onMouseLeave={() => setHoveredBubble(null)}
              >
                <span className="legend-dot" style={{ backgroundColor: item.color }} />
                <span className="legend-name">{item.label}</span>
                <span className="legend-metrics">
                  <strong>{item.shortTime}</strong> ({item.percent}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
