import React, { useState, useMemo, useEffect } from 'react';
import {
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Users,
  Plus,
  GraduationCap,
  ArrowUpRight,
  Trash2,
  Award,
  FolderKanban,
  Cpu,
} from 'lucide-react';
import {
  calculateReadinessScore,
  YEAR_READINESS_CONFIG,
} from '../../services/placementCentralService';
import {
  CircularGauge,
  StatCard,
  ProgressBarRow,
  StatusPill,
} from '../shared/PlacementSharedUI';
import {
  ReadinessRadarChart,
  READINESS_PROGRESSION_TIERS,
  getCategoryBreakdownDetail,
} from './ReadinessRadar';
import '../shared/PlacementFeatures.css';
import './ReadinessCenter.css';

function mapRecommendationCta(text) {
  const lower = String(text || '').toLowerCase();
  if (lower.includes('coding') || lower.includes('mock')) {
    return { route: '/practice-tracker', label: 'Open Practice & Track' };
  }
  if (lower.includes('project') || lower.includes('roadmap')) {
    return { route: '/roadmap', label: 'Open Roadmap' };
  }
  if (lower.includes('certification')) {
    return { route: '/courses', label: 'Explore Courses' };
  }
  if (lower.includes('backlog') || lower.includes('drive')) {
    return { route: '/eligibility', label: 'Check Eligibility' };
  }
  return { route: '/company-prep', label: 'Open Company Prep' };
}

export default function PlacementReadinessPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  onUpdateStudent,
  onNavigate,
  onNotify,
}) {
  const isStudent = role === 'student';
  const [selectedStudentId, setSelectedStudentId] = useState(
    currentStudent?.registerNumber || allStudents[0]?.registerNumber || ''
  );
  const [yearFilter, setYearFilter] = useState('All');
  const [selectedCatKey, setSelectedCatKey] = useState('technical');
  const [syncTab, setSyncTab] = useState('academics'); // academics | skills | certifications | projects

  const [cgpaInput, setCgpaInput] = useState(currentStudent?.cgpa ?? 8.0);
  const [backlogInput, setBacklogInput] = useState(currentStudent?.activeBacklogs ?? 0);
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState('');
  const [newProject, setNewProject] = useState('');

  useEffect(() => {
    setCgpaInput(currentStudent?.cgpa ?? 8.0);
    setBacklogInput(currentStudent?.activeBacklogs ?? 0);
  }, [currentStudent?.registerNumber, currentStudent?.cgpa, currentStudent?.activeBacklogs]);

  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const filtered = allStudents.filter((s) => set.has(s.registerNumber));
      return filtered.length > 0 ? filtered : allStudents;
    }
    return allStudents;
  }, [role, allStudents, assignedStudentIds]);

  const activeStudent = isStudent
    ? currentStudent
    : visibleCohort.find((s) => s.registerNumber === selectedStudentId) || visibleCohort[0];

  const readiness = useMemo(
    () => calculateReadinessScore(activeStudent),
    [activeStudent]
  );

  const selectedCategory = useMemo(
    () =>
      readiness?.categories?.find((c) => c.key === selectedCatKey) ||
      readiness?.categories?.[0] ||
      null,
    [readiness, selectedCatKey]
  );

  const selectedCatDetail = useMemo(
    () => getCategoryBreakdownDetail(selectedCategory, activeStudent),
    [selectedCategory, activeStudent]
  );

  const cohortWithScores = useMemo(
    () =>
      visibleCohort.map((s) => ({
        student: s,
        readiness: calculateReadinessScore(s),
      })),
    [visibleCohort]
  );

  const yearComparison = useMemo(() => {
    return [1, 2, 3, 4].map((yr) => {
      const list = cohortWithScores.filter((item) => Number(item.student.academicYear) === yr);
      const avg =
        list.length > 0
          ? Math.round(list.reduce((sum, i) => sum + i.readiness.overall, 0) / list.length)
          : 0;
      return {
        year: yr,
        label: `${yr === 1 ? '1st' : yr === 2 ? '2nd' : yr === 3 ? '3rd' : '4th'} Year`,
        count: list.length,
        avg,
        target: YEAR_READINESS_CONFIG[yr].targetScore,
      };
    });
  }, [cohortWithScores]);

  const deptAverage = useMemo(() => {
    if (cohortWithScores.length === 0) return 0;
    return Math.round(
      cohortWithScores.reduce((sum, i) => sum + i.readiness.overall, 0) / cohortWithScores.length
    );
  }, [cohortWithScores]);

  const attentionList = useMemo(
    () =>
      cohortWithScores.filter(
        (i) => i.readiness.overall < 65 || Number(i.student.activeBacklogs) > 0
      ),
    [cohortWithScores]
  );

  const filteredCohort = useMemo(() => {
    if (yearFilter === 'All') return cohortWithScores;
    return cohortWithScores.filter((i) => String(i.student.academicYear) === String(yearFilter));
  }, [cohortWithScores, yearFilter]);

  function handleSaveAcademicStats(e) {
    e.preventDefault();
    if (!activeStudent || !onUpdateStudent) return;
    const parsedCgpa = Math.max(0, Math.min(10, parseFloat(cgpaInput) || 0));
    const parsedBacklogs = Math.max(0, parseInt(backlogInput, 10) || 0);
    onUpdateStudent(activeStudent.registerNumber, (prev) => ({
      ...prev,
      cgpa: Number(parsedCgpa.toFixed(2)),
      activeBacklogs: parsedBacklogs,
    }));
    onNotify?.('Academic stats updated! Readiness Score & Company Eligibility recalculated.');
  }

  function handleAddSkill(e) {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed || !activeStudent || !onUpdateStudent) return;
    onUpdateStudent(activeStudent.registerNumber, (prev) => {
      const existing = prev.skills || [];
      if (existing.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return prev;
      return { ...prev, skills: [...existing, trimmed] };
    });
    setNewSkill('');
    onNotify?.(`Added skill "${trimmed}" — Readiness & Eligibility updated!`);
  }

  function handleRemoveListItem(field, value) {
    if (!activeStudent || !onUpdateStudent) return;
    onUpdateStudent(activeStudent.registerNumber, (prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((item) => item !== value),
    }));
    onNotify?.(`Updated ${field} — Readiness Score recalculated.`);
  }

  function handleAddCert(e) {
    e.preventDefault();
    const trimmed = newCert.trim();
    if (!trimmed || !activeStudent || !onUpdateStudent) return;
    onUpdateStudent(activeStudent.registerNumber, (prev) => {
      const existing = prev.certifications || [];
      if (existing.some((c) => c.toLowerCase() === trimmed.toLowerCase())) return prev;
      return { ...prev, certifications: [...existing, trimmed] };
    });
    setNewCert('');
    onNotify?.(`Added certification "${trimmed}" — Readiness updated!`);
  }

  function handleAddProject(e) {
    e.preventDefault();
    const trimmed = newProject.trim();
    if (!trimmed || !activeStudent || !onUpdateStudent) return;
    onUpdateStudent(activeStudent.registerNumber, (prev) => {
      const existing = prev.projects || [];
      if (existing.some((p) => p.toLowerCase() === trimmed.toLowerCase())) return prev;
      return { ...prev, projects: [...existing, trimmed] };
    });
    setNewProject('');
    onNotify?.(`Added project "${trimmed}" — Readiness updated!`);
  }

  const initials = (activeStudent?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const currentTierIndex = readiness
    ? READINESS_PROGRESSION_TIERS.findIndex(
        (t) => readiness.overall >= t.min && readiness.overall <= t.max
      )
    : 0;
  const nextTier = READINESS_PROGRESSION_TIERS[currentTierIndex + 1] || null;

  return (
    <div className="pf-page pr-page">
      {!isStudent && (
        <>
          <div className="pf-header-bar">
            <div className="pf-title-group">
              <h1>{role.toUpperCase()} — Placement Readiness Analytics</h1>
              <p>Real-time student readiness tracking, year-wise comparison, and early intervention insights.</p>
            </div>
          </div>

          <div className="pf-grid-4">
            <StatCard icon={Users} label="Monitored Students" value={cohortWithScores.length} sub="Across active batches" />
            <StatCard icon={TrendingUp} iconBg="#dcfce7" iconColor="#15803d" label="Average Readiness" value={`${deptAverage}/100`} sub="Dynamic cohort mean" />
            <StatCard icon={AlertTriangle} iconBg="#fee2e2" iconColor="#b91c1c" label="Needs Attention" value={attentionList.length} sub="Score < 65 or backlogs" />
            <StatCard icon={GraduationCap} iconBg="#f3e8ff" iconColor="#7c3aed" label="Job Ready / Star" value={cohortWithScores.filter((i) => i.readiness.overall >= 72).length} sub="Meeting placement benchmark" />
          </div>

          <div className="pf-grid-2">
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Year-Wise Readiness Comparison</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {yearComparison.map((yc) => (
                  <ProgressBarRow
                    key={yc.year}
                    label={`${yc.label} (${yc.count} students)`}
                    value={yc.avg}
                    rightText={`${yc.avg}/100 (Target ${yc.target})`}
                    color={yc.avg >= yc.target ? '#16a34a' : '#2563eb'}
                  />
                ))}
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Students Needing Attention</span>
                <span className="pf-badge-pill pf-pill-red">{attentionList.length} Flagged</span>
              </div>
              {attentionList.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  All monitored students are currently above the minimum readiness threshold.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {attentionList.slice(0, 4).map(({ student, readiness: r }) => (
                    <div key={student.registerNumber} className="pf-alert-box warning" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ fontSize: 13 }}>{student.name}</strong>{' '}
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({student.yearLabel} • CGPA {student.cgpa})</span>
                        <div style={{ fontSize: 12, color: '#92400e', marginTop: 2 }}>
                          Readiness: {r.overall}/100 • {r.recommendedActivities[0]}
                        </div>
                      </div>
                      <button type="button" className="np-btn-outline" onClick={() => setSelectedStudentId(student.registerNumber)}>
                        Inspect
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="np-card">
            <div className="np-card-header">
              <span className="np-card-title">Student Readiness Directory</span>
              <select className="pf-select" style={{ width: 150 }} value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
                <option value="All">All Years</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
            <div className="pf-table-wrap">
              <table className="pf-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Year</th>
                    <th>CGPA</th>
                    <th>Score</th>
                    <th>Level</th>
                    <th>Coding Solved</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCohort.map(({ student, readiness: r }) => (
                    <tr key={student.registerNumber}>
                      <td>
                        <strong>{student.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{student.registerNumber}</div>
                      </td>
                      <td>{student.yearLabel}</td>
                      <td>{Number(student.cgpa).toFixed(2)}</td>
                      <td><strong>{r.overall}</strong> / 100</td>
                      <td><StatusPill status={r.level} /></td>
                      <td>{student.codingStats?.solved || 0}</td>
                      <td>
                        <button type="button" className="np-btn-outline" onClick={() => setSelectedStudentId(student.registerNumber)}>
                          View Breakdown
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeStudent && readiness && (
        <>
          {/* 1. HERO — STUDENT READINESS PROFILE */}
          <section className="pr-hero" aria-label="Placement Readiness Intelligence Center">
            <div className="pr-hero-left">
              <div className="pr-eyebrow">
                <Sparkles size={12} /> Placement Readiness Intelligence Center
              </div>

              <div className="pr-profile-row">
                <div className="pr-avatar">{initials}</div>
                <div>
                  <h1 style={{ margin: 0, fontSize: 24, fontFamily: 'var(--font-display)', color: '#ffffff' }}>
                    {activeStudent.name}
                  </h1>
                  <div style={{ fontSize: 13.5, color: '#cbd5e1', marginTop: 2 }}>
                    {activeStudent.yearLabel} • {readiness.overall}/100 – {readiness.level.toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="pr-meta-chips">
                <span className="pr-chip">CGPA {Number(activeStudent.cgpa || 0).toFixed(2)}</span>
                <span className="pr-chip">Backlogs: {activeStudent.activeBacklogs || 0}</span>
                <span className="pr-chip">{activeStudent.skills?.length || 0} Verified Skills</span>
                <span className="pr-chip">{activeStudent.projects?.length || 0} Projects</span>
                <span className="pr-chip">Target: {readiness.targetScore}/100</span>
              </div>

              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#94a3b8', marginBottom: 6, textTransform: 'uppercase' }}>
                  {activeStudent.yearLabel} Focus Pillars
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {readiness.focusAreas.map((f) => (
                    <span key={f} className="pf-badge-pill pf-pill-blue">{f}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pr-hero-score-box">
              <CircularGauge
                value={readiness.overall}
                size={144}
                strokeWidth={11}
                color={readiness.levelColor}
                label={readiness.level}
              />
              <div style={{ fontSize: 12, color: '#cbd5e1', textAlign: 'center' }}>
                {nextTier
                  ? `${Math.max(1, nextTier.min - readiness.overall)} pts to ${nextTier.label}`
                  : 'Highest readiness tier achieved!'}
              </div>
            </div>
          </section>

          {/* 2. INTERACTIVE 6-AXIS SKILL RADAR & CATEGORY BREAKDOWN */}
          <div className="pr-radar-grid">
            <div className="pr-panel pr-radar-dark">
              <div>
                <h2 style={{ margin: 0, fontSize: 17, fontFamily: 'var(--font-display)', color: '#ffffff' }}>
                  Interactive Skill Radar
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#94a3b8' }}>
                  Hover any axis for weighted contribution. Click to inspect category details.
                </p>
              </div>

              <ReadinessRadarChart
                categories={readiness.categories}
                selectedKey={selectedCategory?.key}
                onSelectCategory={(k) => setSelectedCatKey(k)}
              />
            </div>

            <div className="pr-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 17, fontFamily: 'var(--font-display)' }}>
                    Category-Wise Breakdown
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Click any pillar to view exact metrics &amp; improvement action
                  </p>
                </div>
                <span className="pf-badge-pill pf-pill-blue">100% Weighted</span>
              </div>

              <div className="pr-cat-list">
                {readiness.categories.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    className={`pr-cat-btn ${selectedCategory?.key === cat.key ? 'active' : ''}`}
                    onClick={() => setSelectedCatKey(cat.key)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, fontWeight: 700 }}>
                      <span>{cat.label}</span>
                      <span style={{ color: '#2563eb' }}>{cat.score}/100</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-muted)' }}>
                      <span>Weight: {cat.weight}%</span>
                      <span>+{((cat.score * cat.weight) / 100).toFixed(1)} pts</span>
                    </div>
                  </button>
                ))}
              </div>

              {selectedCategory && selectedCatDetail && (
                <div className="pr-breakdown-detail">
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1e3a8a' }}>
                      {selectedCategory.label} — {selectedCatDetail.metric}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#1e40af', marginTop: 2 }}>
                      {selectedCatDetail.detail}
                    </div>
                  </div>
                  {isStudent && onNavigate && (
                    <button
                      type="button"
                      className="np-btn-primary"
                      style={{ padding: '7px 12px', fontSize: 12.5 }}
                      onClick={() => onNavigate(selectedCatDetail.route)}
                    >
                      {selectedCatDetail.cta} <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. READINESS PROGRESSION TRACK */}
          <section className="pr-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 16.5, fontFamily: 'var(--font-display)' }}>
                Readiness Progression Tiers
              </h2>
              <span className="pf-badge-pill pf-pill-purple">
                Current: {readiness.level} ({readiness.overall}/100)
              </span>
            </div>

            <div className="pr-progression-track">
              {READINESS_PROGRESSION_TIERS.map((tier, idx) => {
                const reached = readiness.overall >= tier.min;
                const isCurrent = idx === currentTierIndex;
                return (
                  <div
                    key={tier.id}
                    className={`pr-tier-step ${isCurrent ? 'current' : reached ? 'reached' : ''}`}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8 }}>
                      {tier.min}–{tier.max} pts
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{tier.label}</div>
                    <div style={{ fontSize: 11.5, opacity: 0.85, lineHeight: 1.4 }}>{tier.desc}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. STRENGTHS & IMPROVEMENT ANALYSIS + PERSONALIZED IMPROVEMENT ROADMAP */}
          <div className="pf-grid-2">
            <div className="pr-panel">
              <h2 style={{ margin: 0, fontSize: 16.5, fontFamily: 'var(--font-display)' }}>
                Skill Intelligence Analysis
              </h2>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#15803d', marginBottom: 6 }}>
                  Top Strengths
                </div>
                <div className="pf-chip-list">
                  {readiness.strengths.map((s) => (
                    <span key={s} className="pf-chip match">
                      <CheckCircle2 size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#b45309', marginBottom: 6 }}>
                  Missing Core Skills ({readiness.skillsToImprove.length})
                </div>
                {readiness.skillsToImprove.length === 0 ? (
                  <span className="pf-badge-pill pf-pill-green">All core skills for {activeStudent.yearLabel} covered!</span>
                ) : (
                  <div className="pf-chip-list">
                    {readiness.skillsToImprove.map((sk) => (
                      <span key={sk} className="pf-chip missing">Missing: {sk}</span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  Verified Technical Skills ({activeStudent.skills?.length || 0})
                </div>
                <div className="pf-chip-list">
                  {(activeStudent.skills || []).map((sk) => (
                    <span key={sk} className="pf-chip">{sk}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pr-panel">
              <h2 style={{ margin: 0, fontSize: 16.5, fontFamily: 'var(--font-display)' }}>
                Personalized Improvement Roadmap
              </h2>
              <div className="pr-journey-grid">
                {readiness.categories
                  .filter((c) => c.score < 85)
                  .slice(0, 4)
                  .map((cat) => {
                    const detail = getCategoryBreakdownDetail(cat, activeStudent);
                    return (
                      <div key={cat.key} className="pr-journey-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
                          <span>{cat.label}</span>
                          <span style={{ color: '#2563eb' }}>{cat.score}% → 85%</span>
                        </div>
                        <div style={{ height: 7, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                          <div style={{ width: `${cat.score}%`, height: '100%', background: 'linear-gradient(90deg, #2563eb, #06b6d4)' }} />
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{detail?.metric}</div>
                        {isStudent && onNavigate && (
                          <button
                            type="button"
                            className="np-btn-outline"
                            style={{ padding: '5px 10px', fontSize: 12, alignSelf: 'flex-start', marginTop: 'auto' }}
                            onClick={() => onNavigate(detail.route)}
                          >
                            {detail.cta} <ArrowUpRight size={12} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                {readiness.categories.every((c) => c.score >= 85) && (
                  <div className="pf-badge-pill pf-pill-green">
                    All 6 readiness pillars are at 85%+! Focus on company mock drives.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 5. SMART ACTIVITY RECOMMENDATIONS */}
          <section className="pr-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 16.5, fontFamily: 'var(--font-display)' }}>
                Smart Activity Recommendations
              </h2>
              <Sparkles size={16} color="#2563eb" />
            </div>

            <div className="pr-rec-grid">
              {readiness.recommendedActivities.map((act, idx) => {
                const cta = mapRecommendationCta(act);
                return (
                  <div key={idx} className="pr-rec-card">
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                      {act}
                    </div>
                    {isStudent && onNavigate && (
                      <button
                        type="button"
                        className="np-btn-primary"
                        style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: 12.5 }}
                        onClick={() => onNavigate(cta.route)}
                      >
                        {cta.label} <ArrowUpRight size={13} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6. LIVE PROFILE SYNCHRONIZATION */}
          {isStudent && (
            <section className="pr-panel" aria-label="Live Profile Synchronization">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16.5, fontFamily: 'var(--font-display)' }}>
                    Live Profile Synchronization
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Updates immediately recalculate Readiness Score, Skill Radar, and CareerVerse Company Eligibility.
                  </p>
                </div>
                <div className="pr-sync-tabs">
                  {[
                    { id: 'academics', label: 'Academics' },
                    { id: 'skills', label: `Skills (${activeStudent.skills?.length || 0})` },
                    { id: 'certifications', label: `Certifications (${activeStudent.certifications?.length || 0})` },
                    { id: 'projects', label: `Projects (${activeStudent.projects?.length || 0})` },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pr-sync-tab ${syncTab === t.id ? 'active' : ''}`}
                      onClick={() => setSyncTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {syncTab === 'academics' && (
                <form onSubmit={handleSaveAcademicStats} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <div style={{ minWidth: 160 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      CGPA (0 - 10)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      className="pf-input"
                      value={cgpaInput}
                      onChange={(e) => setCgpaInput(e.target.value)}
                    />
                  </div>
                  <div style={{ minWidth: 160 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      Active Backlogs
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="15"
                      className="pf-input"
                      value={backlogInput}
                      onChange={(e) => setBacklogInput(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="np-btn-primary">
                    Save &amp; Recalculate
                  </button>
                </form>
              )}

              {syncTab === 'skills' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <form onSubmit={handleAddSkill} style={{ display: 'flex', gap: 10, maxWidth: 480 }}>
                    <input
                      type="text"
                      className="pf-input"
                      placeholder="e.g. System Design, REST APIs, React"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                    />
                    <button type="submit" className="np-btn-primary">
                      <Plus size={14} /> Add Skill
                    </button>
                  </form>
                  <div className="pf-chip-list">
                    {(activeStudent.skills || []).map((sk) => (
                      <span key={sk} className="pf-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Cpu size={12} /> {sk}
                        <button
                          type="button"
                          onClick={() => handleRemoveListItem('skills', sk)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', padding: 0 }}
                          aria-label={`Remove ${sk}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {syncTab === 'certifications' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <form onSubmit={handleAddCert} style={{ display: 'flex', gap: 10, maxWidth: 480 }}>
                    <input
                      type="text"
                      className="pf-input"
                      placeholder="e.g. AWS Cloud Practitioner"
                      value={newCert}
                      onChange={(e) => setNewCert(e.target.value)}
                    />
                    <button type="submit" className="np-btn-primary">
                      <Plus size={14} /> Add Certification
                    </button>
                  </form>
                  <div className="pf-chip-list">
                    {(activeStudent.certifications || []).map((c) => (
                      <span key={c} className="pf-chip match" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Award size={12} /> {c}
                        <button
                          type="button"
                          onClick={() => handleRemoveListItem('certifications', c)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#15803d', padding: 0 }}
                          aria-label={`Remove ${c}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {syncTab === 'projects' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <form onSubmit={handleAddProject} style={{ display: 'flex', gap: 10, maxWidth: 480 }}>
                    <input
                      type="text"
                      className="pf-input"
                      placeholder="e.g. Full-Stack E-Commerce Platform"
                      value={newProject}
                      onChange={(e) => setNewProject(e.target.value)}
                    />
                    <button type="submit" className="np-btn-primary">
                      <Plus size={14} /> Add Project
                    </button>
                  </form>
                  <div className="pf-chip-list">
                    {(activeStudent.projects || []).map((p) => (
                      <span key={p} className="pf-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <FolderKanban size={12} /> {p}
                        <button
                          type="button"
                          onClick={() => handleRemoveListItem('projects', p)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', padding: 0 }}
                          aria-label={`Remove ${p}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
