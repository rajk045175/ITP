import React from 'react';
import {
  Compass,
  Laptop,
  Zap,
  Award,
  FlaskConical,
  ArrowRight,
} from 'lucide-react';
import './FirstYearHighlights.css';

export default function FirstYearHighlights({
  student,
  progress,
  rewards,
  labsSummary,
  onNavigate,
}) {
  const adventureDone = progress?.adventureCompleted?.length || 0;
  const adventureTotal = 15;
  const adventurePct = Math.round((adventureDone / adventureTotal) * 100);

  return (
    <section className="fy-dash-section" aria-label="First-Year Learning Highlights">
      <div className="fy-dash-strip">
        <div className="fy-dash-student-pill">
          <span className="fy-badge fy-badge-blue">{student?.yearLabel || '1st Year'}</span>
          <strong>{student?.name}</strong>
          <span className="fy-dash-meta">
            {student?.registerNumber} • {student?.department} • {student?.semester}
          </span>
        </div>

        <div className="fy-dash-metrics">
          <div className="fy-dash-metric">
            <Zap size={15} className="fy-metric-icon amber" />
            <span>
              <strong>{rewards?.xp || 0}</strong> Foundation XP
            </span>
          </div>
          <div className="fy-dash-metric">
            <Award size={15} className="fy-metric-icon purple" />
            <span>
              <strong>{rewards?.badgeCount || 0}</strong> Badges •{' '}
              <strong>{rewards?.superBadgeCount || 0}</strong> Super
            </span>
          </div>
          <div className="fy-dash-metric">
            <FlaskConical size={15} className="fy-metric-icon blue" />
            <span>
              Labs: <strong>{labsSummary?.completed || 0}</strong>/{labsSummary?.enrolled || 0}
            </span>
          </div>
        </div>
      </div>

      <div className="fy-dash-cards">
        {/* Code Adventure Highlight */}
        <div className="fy-card fy-dash-card">
          <div className="fy-dash-card-head">
            <span className="fy-dash-icon blue">
              <Compass size={18} />
            </span>
            <div>
              <h3 className="fy-card-title">First-Year Code Adventure</h3>
              <p className="fy-card-sub">5 Worlds • {adventureDone}/{adventureTotal} challenges</p>
            </div>
          </div>
          <div className="fy-progress-bar">
            <div className="fy-progress-fill" style={{ width: `${adventurePct}%` }} />
          </div>
          <button
            type="button"
            className="fy-btn fy-btn-primary fy-dash-action"
            onClick={() => onNavigate('/code-adventure')}
          >
            Explore Worlds <ArrowRight size={14} />
          </button>
        </div>

        {/* Today's Learning Challenge & Courses */}
        <div className="fy-card fy-dash-card">
          <div className="fy-dash-card-head">
            <span className="fy-dash-icon teal">
              <Laptop size={18} />
            </span>
            <div>
              <h3 className="fy-card-title">Today&apos;s Learning Challenge</h3>
              <p className="fy-card-sub">
                Practice Fundamentals &amp; Practical Exercises or test your logic.
              </p>
            </div>
          </div>
          <div className="fy-dash-dual-btns">
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={() => onNavigate('/courses/fundamentals')}
            >
              Fundamentals
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              onClick={() => onNavigate('/logic-debugging-lab')}
            >
              Daily Challenge
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
