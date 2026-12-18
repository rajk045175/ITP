import React, { useState } from 'react';
import { CalendarRange, Clock, Flame, TrendingUp } from 'lucide-react';
import './ContributionsHeatmap.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ContributionsHeatmap({ contributionData }) {
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedCategory, setSelectedCategory] = useState('All Activities');
  const [hoveredCell, setHoveredCell] = useState(null);

  const currentData =
    contributionData[selectedYear]?.[selectedCategory] ||
    contributionData['2026']['All Activities'];

  return (
    <section className="np-card contrib-card">
      <div className="contrib-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <CalendarRange size={18} />
          </span>
          <h3 className="np-card-title">Contributions</h3>
        </div>

        <div className="contrib-controls">
          <select
            className="contrib-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter contributions by category"
          >
            <option value="All Activities">All Activities</option>
            <option value="Coding">Coding</option>
            <option value="Tests">Tests</option>
            <option value="Labs">Labs</option>
          </select>

          <select
            className="contrib-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Select contribution year"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
          </select>
        </div>
      </div>

      <div className="contrib-summary-row">
        <div className="contrib-stat-pill">
          <Flame size={15} className="contrib-stat-icon green" />
          <span>
            Total Contribution: <strong>{currentData.totalContributions}</strong>
          </span>
        </div>

        <div className="contrib-stat-pill">
          <Clock size={15} className="contrib-stat-icon blue" />
          <span>
            Total Hours Spent: <strong>{currentData.totalHours}</strong>
          </span>
        </div>

        <div className="contrib-stat-pill">
          <TrendingUp size={15} className="contrib-stat-icon amber" />
          <span>
            Average Time: <strong>{currentData.averageTime}</strong>
          </span>
        </div>
      </div>

      <div className="contrib-grid-scroll">
        <div className="contrib-months-row">
          {MONTHS.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>

        <div className="contrib-weeks-grid" role="grid" aria-label="Contribution Activity Grid">
          {currentData.weeks.map((week, wIdx) => (
            <div key={wIdx} className="contrib-week-col">
              {week.map((cell, dIdx) => (
                <div
                  key={`${wIdx}-${dIdx}`}
                  className={`contrib-cell level-${cell.level}`}
                  onMouseEnter={() => setHoveredCell(cell)}
                  onMouseLeave={() => setHoveredCell(null)}
                  title={`${cell.count} contributions on ${cell.date}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="contrib-footer">
        <div className="contrib-hover-readout">
          {hoveredCell ? (
            <span>
              <strong>{hoveredCell.count}</strong> contributions ({hoveredCell.minutes} mins) on{' '}
              <strong>{hoveredCell.date}</strong>
            </span>
          ) : (
            <span>Hover over any square to view daily activity details</span>
          )}
        </div>

        <div className="contrib-legend">
          <span>Less</span>
          <span className="contrib-cell level-0" />
          <span className="contrib-cell level-1" />
          <span className="contrib-cell level-2" />
          <span className="contrib-cell level-3" />
          <span className="contrib-cell level-4" />
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
