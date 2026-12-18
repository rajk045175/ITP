import React, { useState } from 'react';
import { BarChart3, RotateCw } from 'lucide-react';
import './QuestionTypeTable.css';

export default function QuestionTypeTable({ rows, onRefresh }) {
  const [isLoading, setIsLoading] = useState(false);

  function handleLoad() {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onRefresh();
    }, 450);
  }

  return (
    <section className="np-card qtype-card">
      <div className="qtype-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <BarChart3 size={18} />
          </span>
          <h3 className="np-card-title">Question Type and Difficulty Level Wise</h3>
        </div>

        <div className="qtype-controls">
          <div className="qtype-diff-legend">
            <span>
              <i className="diff-dot easy" /> Easy
            </span>
            <span>
              <i className="diff-dot medium" /> Medium
            </span>
            <span>
              <i className="diff-dot hard" /> Hard
            </span>
          </div>

          <button
            type="button"
            className="np-btn-outline qtype-load-btn"
            onClick={handleLoad}
            disabled={isLoading}
          >
            <RotateCw size={13} className={isLoading ? 'spin-icon' : ''} />
            <span>{isLoading ? 'Loading...' : 'Load'}</span>
          </button>
        </div>
      </div>

      <div className="qtype-table-scroll">
        <table className="qtype-table">
          <thead>
            <tr>
              <th>Question Type</th>
              <th>Difficulty Level Wise Count</th>
              <th>Correct</th>
              <th>Partially Correct</th>
              <th>Wrong</th>
              <th>Not Viewed</th>
              <th>Skipped</th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={7}>
                      <div className="skeleton-shimmer qtype-skeleton-bar" />
                    </td>
                  </tr>
                ))
              : rows.map((row) => (
                  <tr key={row.type}>
                    <td className="qtype-name-col">{row.type}</td>
                    <td>
                      <div className="diff-pill-group">
                        <span className="stat-pill easy" title="Easy">
                          {row.easy}
                        </span>
                        <span className="stat-pill medium" title="Medium">
                          {row.medium}
                        </span>
                        <span className="stat-pill hard" title="Hard">
                          {row.hard}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="stat-pill easy">{row.correct}</span>
                    </td>
                    <td>
                      <span className="stat-pill medium">{row.partial}</span>
                    </td>
                    <td>
                      <span className="stat-pill hard">{row.wrong}</span>
                    </td>
                    <td>
                      <span className="stat-pill not-viewed">{row.notViewed}</span>
                    </td>
                    <td>
                      <span className="stat-pill skipped">{row.skipped}</span>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
