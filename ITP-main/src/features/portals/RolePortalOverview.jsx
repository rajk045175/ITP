import React, { useMemo } from 'react';
import {
  Target,
  Building2,
  Trophy,
  Map,
  Briefcase,
  BarChart3,
  Users,
  AlertTriangle,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  calculateReadinessScore,
  evaluateCompanyEligibility,
  getRoadmapStats,
} from '../../services/placementCentralService';
import { StatCard, ProgressBarRow, StatusPill } from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';

export default function RolePortalOverview({
  roleUser,
  allStudents = [],
  companies = [],
  gamificationConfig,
  onToggleFeatureVisibility,
  onResetDemoData,
  onNavigate,
}) {
  const role = roleUser?.role || 'mentor';
  const isMentorOrTutor = role === 'mentor' || role === 'tutor';
  const isAdmin = role === 'admin';

  const monitoredStudents = useMemo(() => {
    if (isMentorOrTutor && Array.isArray(roleUser?.assignedStudentIds)) {
      const set = new Set(roleUser.assignedStudentIds);
      const list = allStudents.filter((s) => set.has(s.registerNumber));
      return list.length > 0 ? list : allStudents;
    }
    return allStudents;
  }, [isMentorOrTutor, roleUser, allStudents]);

  const metrics = useMemo(() => {
    const readinessList = monitoredStudents.map((s) => ({
      student: s,
      readiness: calculateReadinessScore(s),
      roadmap: getRoadmapStats(s),
      eligibleCompanies: companies.filter(
        (c) => evaluateCompanyEligibility(s, c).status === 'Eligible'
      ).length,
    }));

    const avgReadiness =
      readinessList.length > 0
        ? Math.round(
            readinessList.reduce((sum, i) => sum + i.readiness.overall, 0) /
              readinessList.length
          )
        : 0;

    const attentionCount = readinessList.filter(
      (i) => i.readiness.overall < 65 || (i.student.lastActiveDaysAgo || 0) >= 3
    ).length;

    const avgRoadmap =
      readinessList.length > 0
        ? Math.round(
            readinessList.reduce((sum, i) => sum + i.roadmap.percentage, 0) /
              readinessList.length
          )
        : 0;

    return { readinessList, avgReadiness, attentionCount, avgRoadmap };
  }, [monitoredStudents, companies]);

  const roleTitles = {
    mentor: 'Mentor Portal — Assigned Student Development',
    tutor: 'Tutor Portal — Technical & Practice Monitoring',
    hod: 'HOD Portal — Department Placement & Readiness Analytics',
    coordinator: 'Academic Coordinator Portal — Year-Wise Progress & Reports',
    hr: 'HR & Placement Cell Portal — Company Matching & Readiness',
    admin: 'Admin Portal — Centralized System & Mock Data Configuration',
  };

  const quickModules = [
    { id: 'readiness', title: 'Placement Readiness', desc: 'Scores, strengths & year comparison', route: '/readiness', icon: Target },
    { id: 'eligibility', title: 'Eligibility Matcher', desc: 'Company matching, skill gaps & criteria', route: '/eligibility', icon: Building2 },
    { id: 'gamification', title: 'Gamification & Streaks', desc: 'XP rules, badges & inactive alerts', route: '/gamification', icon: Trophy },
    { id: 'roadmap', title: 'Roadmap Monitoring', desc: 'Year-wise milestone completion', route: '/roadmap', icon: Map },
    { id: 'companyPrep', title: 'Company Prep Hub', desc: 'Illustrative company patterns & quizzes', route: '/company-prep', icon: Briefcase },
    { id: 'practice', title: 'Practice & Track', desc: 'Coding, aptitude & assessment analytics', route: '/practice-tracker', icon: BarChart3 },
  ];

  return (
    <div className="pf-page">
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <h1>{roleTitles[role] || 'Portal Overview'}</h1>
          <p>
            Signed in as <strong>{roleUser?.name}</strong> ({roleUser?.designation}) •{' '}
            {roleUser?.department}
          </p>
        </div>
        {isAdmin && (
          <button type="button" className="np-btn-outline" onClick={onResetDemoData}>
            <RotateCcw size={14} /> Reset Mock Data
          </button>
        )}
      </div>

      <div className="pf-grid-4">
        <StatCard
          icon={Users}
          label={isMentorOrTutor ? 'Assigned Students' : 'Total Students'}
          value={monitoredStudents.length}
          sub="Across Years 1–4"
        />
        <StatCard
          icon={Target}
          iconBg="#dcfce7"
          iconColor="#15803d"
          label="Avg Readiness Score"
          value={`${metrics.avgReadiness}/100`}
          sub="Dynamic weighted score"
        />
        <StatCard
          icon={AlertTriangle}
          iconBg="#fee2e2"
          iconColor="#b91c1c"
          label="Need Attention"
          value={metrics.attentionCount}
          sub="Low readiness or inactive"
        />
        <StatCard
          icon={Map}
          iconBg="#f3e8ff"
          iconColor="#7c3aed"
          label="Avg Roadmap Completion"
          value={`${metrics.avgRoadmap}%`}
          sub={`${companies.length} mock companies active`}
        />
      </div>

      {/* Quick Module Navigation */}
      <div className="pf-grid-3">
        {quickModules.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              className="np-card"
              onClick={() => onNavigate(m.route)}
              style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14 }}
            >
              <div className="pf-stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <Icon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {m.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{m.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {isAdmin && gamificationConfig?.featureVisibility && (
        <div className="np-card">
          <div className="np-card-header">
            <span className="np-card-title">
              <Sliders size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Admin Feature Visibility Controls
            </span>
          </div>
          <div className="pf-grid-3">
            {Object.entries(gamificationConfig.featureVisibility).map(([key, enabled]) => (
              <label
                key={key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span>{key}</span>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => onToggleFeatureVisibility?.(key)}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Monitored Cohort Summary Table */}
      <div className="np-card">
        <div className="np-card-header">
          <span className="np-card-title">
            {isMentorOrTutor ? 'Assigned Students Snapshot' : 'Department Student Development Snapshot'}
          </span>
        </div>
        <div className="pf-table-wrap">
          <table className="pf-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Year</th>
                <th>CGPA</th>
                <th>Readiness</th>
                <th>Eligible Companies</th>
                <th>Roadmap</th>
                <th>XP / Streak</th>
              </tr>
            </thead>
            <tbody>
              {metrics.readinessList.map(({ student, readiness, roadmap, eligibleCompanies }) => (
                <tr key={student.registerNumber}>
                  <td>
                    <strong>{student.name}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {student.registerNumber}
                    </div>
                  </td>
                  <td>{student.yearLabel}</td>
                  <td>{Number(student.cgpa).toFixed(2)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong>{readiness.overall}</strong>
                      <StatusPill status={readiness.level} />
                    </div>
                  </td>
                  <td>
                    <span className="pf-badge-pill pf-pill-blue">
                      {eligibleCompanies} / {companies.length}
                    </span>
                  </td>
                  <td style={{ minWidth: 130 }}>
                    <ProgressBarRow label="" value={roadmap.percentage} rightText={`${roadmap.percentage}%`} />
                  </td>
                  <td>
                    {student.xp} XP • 🔥 {student.streak?.current || 0}d
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
