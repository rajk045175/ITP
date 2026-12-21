import React from 'react';
import { MonitorPlay, Code2, Play } from 'lucide-react';
import './ContinueLearning.css';

export default function ContinueLearning({ data, onContinue, onViewAll }) {
  return (
    <section className="np-card continue-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <MonitorPlay size={18} />
          </span>
          <h3 className="np-card-title">Continue Learning</h3>
        </div>
        <button type="button" className="np-view-all" onClick={onViewAll}>
          View All
        </button>
      </div>

      <div className="continue-inner">
        <div className="continue-course-row">
          <div className="continue-thumb" aria-hidden="true">
            <Code2 size={22} />
          </div>

          <div className="continue-info">
            <h4 className="continue-course-name">{data.courseName}</h4>
            <p className="continue-lesson-name">
              {data.lessonTitle} <span className="continue-dot">•</span>{' '}
              <span className="continue-module">{data.moduleLabel}</span>
            </p>
          </div>
        </div>

        <div className="continue-progress-action">
          <div className="continue-progress-wrap">
            <div className="continue-progress-track">
              <div
                className="continue-progress-fill"
                style={{ width: `${data.progress}%` }}
              />
            </div>
            <span className="continue-progress-pct">{data.progress}%</span>
          </div>

          <button type="button" className="np-btn-primary continue-btn" onClick={onContinue}>
            <span>Continue</span>
            <Play size={12} fill="currentColor" />
          </button>
        </div>
      </div>
    </section>
  );
}
