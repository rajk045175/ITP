import React from 'react';
import { Code2, FolderGit2, CheckSquare } from 'lucide-react';
import './PerformanceCards.css';

const CARD_ICONS = {
  coding: Code2,
  projects: FolderGit2,
  mcq: CheckSquare,
};

export default function PerformanceCards({ cards }) {
  return (
    <div className="row-stats-three" aria-label="Coding, Projects, and MCQ Statistics">
      {cards.map((card) => {
        const Icon = CARD_ICONS[card.id] || Code2;
        return (
          <section key={card.id} className="np-card perf-card">
            <div className="perf-card-top">
              <div className="perf-title-row">
                <div
                  className="perf-icon-box"
                  style={{ backgroundColor: card.softBg, color: card.accent }}
                >
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="perf-title">{card.title}</h3>
                  <p className="perf-subtitle">{card.subtitle}</p>
                </div>
              </div>

              <span
                className="perf-accuracy-pill"
                style={{ backgroundColor: card.softBg, color: card.accent }}
              >
                {card.accuracy}% Acc
              </span>
            </div>

            <div className="perf-metrics-grid">
              <div className="perf-metric">
                <span className="perf-metric-label">Attended</span>
                <strong className="perf-metric-value">{card.attended}</strong>
              </div>
              <div className="perf-metric">
                <span className="perf-metric-label">Solved</span>
                <strong className="perf-metric-value">{card.solved}</strong>
              </div>
              <div className="perf-metric">
                <span className="perf-metric-label">Total Score</span>
                <strong className="perf-metric-value">{card.totalScore.toLocaleString()}</strong>
              </div>
              <div className="perf-metric">
                <span className="perf-metric-label">Accuracy</span>
                <strong className="perf-metric-value">{card.accuracy}%</strong>
              </div>
            </div>

            <div className="perf-bar-track">
              <div
                className="perf-bar-fill"
                style={{ width: `${card.accuracy}%`, backgroundColor: card.accent }}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
}
