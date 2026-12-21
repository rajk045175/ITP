import React, { useMemo } from 'react';
import { Target, Building2, Trophy, Map, Briefcase, BarChart3 } from 'lucide-react';
import {
  calculateReadinessScore,
  evaluateCompanyEligibility,
  getRoadmapStats,
} from '../../services/placementCentralService';
import '../shared/PlacementFeatures.css';

export default function StudentPlacementWidget({
  student,
  companies = [],
  featureVisibility = {},
  onNavigate,
}) {
  const readiness = useMemo(() => calculateReadinessScore(student), [student]);
  const roadmap = useMemo(() => getRoadmapStats(student), [student]);
  const eligibleCount = useMemo(
    () =>
      companies.filter((c) => evaluateCompanyEligibility(student, c).status === 'Eligible')
        .length,
    [student, companies]
  );

  if (!student || !readiness) return null;

  const cards = [
    {
      key: 'readinessScore',
      title: 'Placement Readiness',
      value: `${readiness.overall}/100`,
      sub: `${readiness.level} (Target ${readiness.targetScore})`,
      route: '/readiness',
      icon: Target,
      bg: '#eff6ff',
      color: '#2563eb',
    },
    {
      key: 'eligibilityMatcher',
      title: 'Eligible Companies',
      value: `${eligibleCount} / ${companies.length}`,
      sub: 'View matching & gaps',
      route: '/eligibility',
      icon: Building2,
      bg: '#dcfce7',
      color: '#15803d',
    },
    {
      key: 'gamification',
      title: 'XP & Learning Streak',
      value: `${student.xp || 0} XP`,
      sub: `🔥 ${student.streak?.current || 0} day streak`,
      route: '/gamification',
      icon: Trophy,
      bg: '#fef3c7',
      color: '#d97706',
    },
    {
      key: 'personalizedRoadmap',
      title: `${student.yearLabel} Roadmap`,
      value: `${roadmap.percentage}%`,
      sub: `${roadmap.completedCount}/${roadmap.totalCount} milestones`,
      route: '/roadmap',
      icon: Map,
      bg: '#f3e8ff',
      color: '#7c3aed',
    },
    {
      key: 'companyPrepHub',
      title: 'Company Prep Hub',
      value: `${companies.length} Tracks`,
      sub: 'Patterns & mock quizzes',
      route: '/company-prep',
      icon: Briefcase,
      bg: '#e0f2fe',
      color: '#0284c7',
    },
    {
      key: 'practiceTracker',
      title: 'Practice & Track',
      value: `${student.codingStats?.solved || 0} Solved`,
      sub: `${student.codingStats?.accuracy || 0}% coding accuracy`,
      route: '/practice-tracker',
      icon: BarChart3,
      bg: '#f1f5f9',
      color: '#334155',
    },
  ].filter((c) => featureVisibility[c.key] !== false);

  if (cards.length === 0) return null;

  return (
    <div className="np-card">
      <div className="np-card-header">
        <span className="np-card-title">Placement Readiness & Career Development Hub</span>
        <span className="pf-badge-pill pf-pill-blue">{student.yearLabel} Personalized</span>
      </div>
      <div className="pf-grid-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onNavigate(c.route)}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid var(--border-light)',
                background: 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                transition: 'border-color 0.15s ease',
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: c.bg,
                  color: c.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {c.value}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{c.sub}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
