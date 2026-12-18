import React from 'react';
import './PlacementFeatures.css';

export function CircularGauge({
  value = 0,
  size = 136,
  strokeWidth = 11,
  color = '#2563eb',
  label = 'Readiness',
  subLabel = '/ 100',
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="pf-gauge-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e9f2"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="pf-gauge-center">
        <span className="pf-gauge-score">{clamped}</span>
        <span className="pf-gauge-outof">{subLabel}</span>
        {label && (
          <span style={{ fontSize: '10.5px', fontWeight: 700, color, marginTop: '2px' }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export function StatCard({ icon: Icon, iconBg = '#eff6ff', iconColor = '#2563eb', label, value, sub }) {
  return (
    <div className="np-card pf-stat-card">
      <div className="pf-stat-icon" style={{ background: iconBg, color: iconColor }}>
        {Icon && <Icon size={20} strokeWidth={2} />}
      </div>
      <div className="pf-stat-body">
        <div className="pf-stat-label">{label}</div>
        <div className="pf-stat-value">{value}</div>
        {sub && <div className="pf-stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

export function ProgressBarRow({ label, value, max = 100, rightText, color = '#2563eb' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="pf-bar-row">
      <div className="pf-bar-meta">
        <span>{label}</span>
        <span>{rightText ?? `${pct}%`}</span>
      </div>
      <div className="pf-bar-track">
        <div className="pf-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export function TrendLineChart({ points = [], height = 140, color = '#2563eb' }) {
  if (!points || points.length === 0) {
    return <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No trend data available yet.</div>;
  }
  const width = 460;
  const padX = 28;
  const padY = 20;
  const maxVal = Math.max(100, ...points.map((p) => p.value));
  const minVal = 0;

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y =
      height -
      padY -
      ((p.value - minVal) / (maxVal - minVal || 1)) * (height - padY * 2);
    return { ...p, x, y };
  });

  const pathD = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {[0, 25, 50, 75, 100].map((tick) => {
        const y = height - padY - (tick / maxVal) * (height - padY * 2);
        return (
          <g key={tick}>
            <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#edf1f7" strokeWidth="1" />
            <text x={4} y={y + 3} fontSize="9.5" fill="#9ca3af">
              {tick}
            </text>
          </g>
        );
      })}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {coords.map((c, idx) => (
        <g key={idx}>
          <circle cx={c.x} cy={c.y} r="4.2" fill="#ffffff" stroke={color} strokeWidth="2.2" />
          <text x={c.x} y={height - 4} textAnchor="middle" fontSize="9.5" fill="#6b7280">
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function StatusPill({ status }) {
  const map = {
    Eligible: 'pf-pill-green',
    'Placement Star': 'pf-pill-green',
    'Job Ready': 'pf-pill-blue',
    'Almost Eligible': 'pf-pill-amber',
    Developing: 'pf-pill-amber',
    'Not Yet Eligible': 'pf-pill-red',
    'Needs Attention': 'pf-pill-red',
  };
  const cls = map[status] || 'pf-pill-gray';
  return <span className={`pf-badge-pill ${cls}`}>{status}</span>;
}
