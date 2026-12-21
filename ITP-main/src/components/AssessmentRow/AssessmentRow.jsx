import React, { useState } from 'react';
import { Award, Users, Layers, Info, ClipboardList } from 'lucide-react';
import './AssessmentRow.css';

export default function AssessmentRow({ neoPat, neoColab, solvedQuestions }) {
  const [showPatInfo, setShowPatInfo] = useState(false);
  const [hoveredDifficulty, setHoveredDifficulty] = useState(null);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const ratio = solvedQuestions.solved / solvedQuestions.total;
  const strokeOffset = circumference - ratio * circumference;

  return (
    <div className="row-assessment-col">
      {/* Neo-PAT */}
      <section className="np-card neopat-card">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <Award size={18} />
            </span>
            <h3 className="np-card-title">Neo-PAT</h3>
          </div>
        </div>

        <div className="neopat-body">
          <div className="neopat-shield">
            <span className="shield-caption">Your Score</span>
            <strong className="shield-score">{neoPat.score}</strong>
          </div>

          <div className="neopat-level-col">
            <div className="neopat-level-row">
              <span className="neopat-level-text">{neoPat.level}</span>
              <div
                className="info-tooltip-wrap"
                onMouseEnter={() => setShowPatInfo(true)}
                onMouseLeave={() => setShowPatInfo(false)}
              >
                <button
                  type="button"
                  className="info-icon-btn"
                  aria-label="Neo-PAT level details"
                  onClick={() => setShowPatInfo((prev) => !prev)}
                >
                  <Info size={14} />
                </button>
                {showPatInfo && (
                  <div className="np-tooltip-box">
                    <p>{neoPat.infoText}</p>
                    <span>
                      {neoPat.percentile} • Next level at {neoPat.nextLevelScore} pts
                    </span>
                  </div>
                )}
              </div>
            </div>
            <span className="neopat-percentile">{neoPat.percentile}</span>
          </div>
        </div>
      </section>

      {/* Neo-Colab */}
      <section className="np-card neocolab-card">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <Users size={18} />
            </span>
            <h3 className="np-card-title">Neo-Colab</h3>
          </div>
        </div>

        {neoColab.courses.length === 0 ? (
          <div className="neocolab-empty">
            <div className="neocolab-empty-icon">
              <ClipboardList size={28} strokeWidth={1.5} />
            </div>
            <p className="neocolab-empty-title">{neoColab.emptyMessage}</p>
            <span className="neocolab-empty-sub">{neoColab.emptyHint}</span>
          </div>
        ) : (
          <div className="neocolab-list" />
        )}
      </section>

      {/* Solved Questions */}
      <section className="np-card solved-card">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <Layers size={18} />
            </span>
            <h3 className="np-card-title">Solved Questions</h3>
          </div>
        </div>

        <div className="solved-body">
          <div className="solved-donut-wrap">
            <svg viewBox="0 0 108 108" className="solved-donut-svg">
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="#e5e9f2"
                strokeWidth="8"
              />
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="var(--primary-blue)"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                transform="rotate(-90 54 54)"
              />
            </svg>
            <div className="solved-donut-center">
              <strong>
                {solvedQuestions.solved}/{solvedQuestions.total}
              </strong>
              <span>Questions</span>
            </div>
          </div>

          <div className="solved-bars">
            {solvedQuestions.difficulties.map((diff) => {
              const pct = Math.round((diff.solved / diff.total) * 100);
              const isHovered = hoveredDifficulty === diff.label;
              return (
                <div
                  key={diff.label}
                  className="difficulty-row"
                  onMouseEnter={() => setHoveredDifficulty(diff.label)}
                  onMouseLeave={() => setHoveredDifficulty(null)}
                >
                  <div className="difficulty-header">
                    <span className="difficulty-label">{diff.label}</span>
                    <span className="difficulty-count">
                      {diff.solved}/{diff.total}
                    </span>
                  </div>     
                  <div className="difficulty-track">
                    <div
                      className="difficulty-fill"
                      style={{ width: `${pct}%`, backgroundColor: diff.color }}
                    />
                  </div>
                  {isHovered && (
                    <div className="difficulty-tooltip">
                      {pct}% completed • {diff.accuracy} accuracy
                    </div>
                  )}     
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
