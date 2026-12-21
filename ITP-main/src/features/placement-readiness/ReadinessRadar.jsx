import React, { useState, useMemo } from 'react';

export const READINESS_PROGRESSION_TIERS = [
  { id: 'beginner', label: 'Beginner', min: 0, max: 54, desc: 'Build core academics & first coding streak' },
  { id: 'developing', label: 'Developing', min: 55, max: 71, desc: 'Expand technical skills & solve DSA problems' },
  { id: 'career-ready', label: 'Career Ready', min: 72, max: 84, desc: 'Ready for campus drives & mock interviews' },
  { id: 'placement-star', label: 'Placement Star', min: 85, max: 94, desc: 'Strong profile across all 6 readiness pillars' },
  { id: 'placement-champion', label: 'Placement Champion', min: 95, max: 100, desc: 'Top-tier readiness across academics & projects' },
];

export function getCategoryBreakdownDetail(cat, student) {
  if (!cat || !student) return null;
  const weightedPts = ((cat.score * cat.weight) / 100).toFixed(1);

  if (cat.key === 'academic') {
    return {
      metric: `CGPA ${Number(student.cgpa || 0).toFixed(2)} • Active Backlogs: ${student.activeBacklogs || 0}`,
      detail: `Contributes ${weightedPts} / ${cat.weight} pts to your Readiness Score.`,
      route: '/eligibility',
      cta: 'Check Drive Eligibility',
    };
  }
  if (cat.key === 'technical') {
    return {
      metric: `${student.skills?.length || 0} Verified Skills • DSA: ${student.techStats?.dsa || 0}%`,
      detail: `Contributes ${weightedPts} / ${cat.weight} pts. Add skills or complete technical assessments.`,
      route: '/roadmap',
      cta: 'Open Skill Roadmap',
    };
  }
  if (cat.key === 'coding') {
    return {
      metric: `${student.codingStats?.solved || 0} Solved • ${student.codingStats?.accuracy || 0}% Accuracy`,
      detail: `Contributes ${weightedPts} / ${cat.weight} pts. Solve problems in Practice & Track.`,
      route: '/practice-tracker',
      cta: 'Open Coding Practice',
    };
  }
  if (cat.key === 'projects') {
    return {
      metric: `${student.projects?.length || 0} Logged Projects`,
      detail: `Contributes ${weightedPts} / ${cat.weight} pts. Add hands-on projects in Live Profile Sync.`,
      route: '/roadmap',
      cta: 'Open Project Roadmap',
    };
  }
  if (cat.key === 'certifications') {
    return {
      metric: `${student.certifications?.length || 0} Verified Certifications`,
      detail: `Contributes ${weightedPts} / ${cat.weight} pts. Complete certifications in Courses.`,
      route: '/courses',
      cta: 'Explore Courses',
    };
  }
  return {
    metric: `${(student.interviewStats?.technicalMock || 0) + (student.interviewStats?.hrMock || 0)} Mock Interviews • Comm: ${student.interviewStats?.communicationScore || 60}%`,
    detail: `Contributes ${weightedPts} / ${cat.weight} pts. Practice HR & Technical interviews.`,
    route: '/practice-tracker',
    cta: 'Practice Interviews',
  };
}

const SHORT_LABELS = {
  academic: 'Academics',
  technical: 'Tech Skills',
  coding: 'Coding',
  projects: 'Projects',
  certifications: 'Certs',
  interview: 'Interview',
};

export function ReadinessRadarChart({
  categories = [],
  selectedKey,
  onSelectCategory,
}) {
  const [hoveredCat, setHoveredCat] = useState(null);

  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 108;

  const axes = useMemo(() => {
    const n = Math.max(1, categories.length);
    return categories.map((cat, idx) => {
      const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const r = (Math.max(8, cat.score) / 100) * maxR;
      return {
        cat,
        angle,
        x: cx + r * cos,
        y: cy + r * sin,
        outerX: cx + maxR * cos,
        outerY: cy + maxR * sin,
        labelX: cx + (maxR + 26) * cos,
        labelY: cy + (maxR + 26) * sin,
      };
    });
  }, [categories]);

  const polygonPoints = axes.map((a) => `${a.x.toFixed(1)},${a.y.toFixed(1)}`).join(' ');

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        style={{ width: '100%', maxWidth: 320, overflow: 'visible' }}
        role="img"
        aria-label="6-Axis Placement Readiness Radar Chart"
      >
        {/* Concentric Hexagons */}
        {[0.25, 0.5, 0.75, 1].map((scale) => {
          const pts = axes
            .map((a) => {
              const rx = cx + maxR * scale * Math.cos(a.angle);
              const ry = cy + maxR * scale * Math.sin(a.angle);
              return `${rx.toFixed(1)},${ry.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={scale}
              points={pts}
              fill="none"
              stroke="rgba(148, 163, 184, 0.24)"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis Spokes */}
        {axes.map((a) => (
          <line
            key={`spoke-${a.cat.key}`}
            x1={cx}
            y1={cy}
            x2={a.outerX}
            y2={a.outerY}
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth="1"
          />
        ))}

        {/* Data Polygon */}
        <polygon
          points={polygonPoints}
          fill="rgba(56, 189, 248, 0.24)"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeLinejoin="round"
          style={{ transition: 'all 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />

        {/* Axis Labels & Interactive Vertices */}
        {axes.map((a) => {
          const isSelected = a.cat.key === selectedKey;
          return (
            <g
              key={a.cat.key}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectCategory?.(a.cat.key)}
              onMouseEnter={() => setHoveredCat(a.cat)}
              onMouseLeave={() => setHoveredCat(null)}
            >
              <text
                x={a.labelX}
                y={a.labelY}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isSelected ? '#38bdf8' : '#cbd5e1'}
                fontSize="11"
                fontWeight={isSelected ? '800' : '600'}
              >
                {SHORT_LABELS[a.cat.key] || a.cat.label}
              </text>
              <circle
                cx={a.x}
                cy={a.y}
                r={isSelected ? 7 : 5}
                fill={isSelected ? '#a78bfa' : '#38bdf8'}
                stroke="#ffffff"
                strokeWidth="2"
                style={{ transition: 'all 0.2s ease' }}
              />
            </g>
          );
        })}
      </svg>

      {hoveredCat && (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            borderRadius: 10,
            padding: '7px 12px',
            fontSize: 12,
            color: '#f8fafc',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <strong>{hoveredCat.label}</strong>
          <span style={{ color: '#38bdf8', fontWeight: 700 }}>{hoveredCat.score}/100</span>
          <span style={{ color: '#94a3b8' }}>Weight: {hoveredCat.weight}%</span>
        </div>
      )}
    </div>
  );
}
