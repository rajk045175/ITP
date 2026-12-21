import React from 'react';
import { Trophy, Award, Layers, Target } from 'lucide-react';
import './TestPerformanceRow.css';

const PERF_ICONS = {
  trophy: Trophy,
  medal: Award,
  layers: Layers,
  target: Target,
};

function Sparkline({ trend }) {
  const isUp = trend === 'up';
  const stroke = isUp ? '#16a34a' : '#ef4444';
  const fill = isUp ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.14)';
  const points = isUp
    ? '2,28 16,22 28,25 44,14 58,17 76,5'
    : '2,6 18,12 32,9 46,20 60,17 76,28';
  const areaPoints = isUp
    ? '2,28 16,22 28,25 44,14 58,17 76,5 76,32 2,32'
    : '2,6 18,12 32,9 46,20 60,17 76,28 76,32 2,32';

  return (
    <svg viewBox="0 0 78 34" className="perf-sparkline" aria-hidden="true">
      <polygon points={areaPoints} fill={fill} />
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TestPerformanceRow({ cards }) {
  return (
    <div className="test-perf-grid" aria-label="Test and Topic Performance Analytics">
      {cards.map((card) => {
        const Icon = PERF_ICONS[card.iconType] || Trophy;
        const isUp = card.trend === 'up';

        return (
          <section key={card.id} className="np-card test-perf-card">
            <div className="test-perf-head">
              <span className={`test-perf-icon ${isUp ? 'up' : 'down'}`}>
                <Icon size={16} />
              </span>
              <h3 className="test-perf-heading">{card.heading}</h3>
            </div>

            <div className="test-perf-body">
              <div className="test-perf-meta">
                <p className="test-perf-title" title={card.title}>
                  {card.title}
                </p>
                <span className={`test-perf-pill ${isUp ? 'up' : 'down'}`}>
                  {card.metricLabel}: <strong>{card.metricValue}</strong>
                </span>
              </div>

              <Sparkline trend={card.trend} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
