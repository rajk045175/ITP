import React, { useState, useMemo } from 'react';
import {
  Building2,
  Bell,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit3,
  Plus,
  Save,
  Users,
  Sparkles,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import {
  calculateReadinessScore,
  evaluateCompanyEligibility,
  generateSmartAlerts,
} from '../../services/placementCentralService';
import { StatCard, StatusPill } from '../shared/PlacementSharedUI';
import {
  computeCompanyMatchMetrics,
  CircularProgressRing,
  InteractiveCareerRadar,
  CompanyDetailExperience,
} from './CareerVerseComponents';
import '../shared/PlacementFeatures.css';
import './CareerVerse.css';

export default function EligibilityMatcherPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  companies = [],
  customAlerts = [],
  readAlertIds = [],
  onMarkAlertRead,
  onSaveCompany,
  onAddCompany,
  onNavigate,
  onNotify,
}) {
  const isStudent = role === 'student';
  const canManageCompanies = role === 'hr' || role === 'admin';
  const [categoryTab, setCategoryTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);

  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompForm, setNewCompForm] = useState({
    name: '',
    tier: 'Enterprise IT',
    ctc: '6.0 LPA (Illustrative)',
    minCgpa: 7.0,
    maxBacklogs: 0,
    requiredSkills: 'Data Structures, SQL',
    requiredLanguages: 'Java, Python',
  });

  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const list = allStudents.filter((s) => set.has(s.registerNumber));
      return list.length > 0 ? list : allStudents;
    }
    return allStudents;
  }, [role, allStudents, assignedStudentIds]);

  const studentEvaluations = useMemo(() => {
    if (!currentStudent) return [];
    return companies.map((comp) => evaluateCompanyEligibility(currentStudent, comp));
  }, [currentStudent, companies]);

  const eligibleList = studentEvaluations.filter((e) => e.status === 'Eligible');
  const almostList = studentEvaluations.filter((e) => e.status === 'Almost Eligible');
  const notYetList = studentEvaluations.filter((e) => e.status === 'Not Yet Eligible');

  const smartAlerts = useMemo(() => {
    if (!currentStudent) return [];
    return generateSmartAlerts(currentStudent, companies, customAlerts, readAlertIds);
  }, [currentStudent, companies, customAlerts, readAlertIds]);

  const heroMetrics = useMemo(() => {
    if (!currentStudent || studentEvaluations.length === 0) {
      return { avgMatch: 0, readinessPct: 0, skillMatchPct: 0, academicPct: 0 };
    }
    const readiness = calculateReadinessScore(currentStudent)?.overall || 0;
    const matchScores = studentEvaluations.map(
      (ev) => computeCompanyMatchMetrics(currentStudent, ev).matchScore
    );
    const avgMatch = Math.round(
      matchScores.reduce((sum, v) => sum + v, 0) / Math.max(1, matchScores.length)
    );

    const totalReqSkills = studentEvaluations.reduce((sum, ev) => sum + ev.requiredSkills.length, 0);
    const totalMatchedSkills = studentEvaluations.reduce(
      (sum, ev) => sum + ev.matchingSkills.length,
      0
    );
    const skillMatchPct =
      totalReqSkills > 0 ? Math.round((totalMatchedSkills / totalReqSkills) * 100) : 100;

    const cgpaRatio = Math.min(100, Math.round(((Number(currentStudent.cgpa) || 0) / 10) * 100));
    const academicPct = (currentStudent.activeBacklogs || 0) === 0 ? cgpaRatio : Math.max(25, cgpaRatio - 20);

    return { avgMatch, readinessPct: readiness, skillMatchPct, academicPct };
  }, [currentStudent, studentEvaluations]);

  const filteredEvaluations = useMemo(() => {
    const base =
      categoryTab === 'Eligible'
        ? eligibleList
        : categoryTab === 'Almost Eligible'
        ? almostList
        : categoryTab === 'Not Yet Eligible'
        ? notYetList
        : studentEvaluations;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (ev) =>
        ev.company.name.toLowerCase().includes(q) ||
        ev.company.tier?.toLowerCase().includes(q) ||
        ev.requiredSkills.some((sk) => sk.toLowerCase().includes(q))
    );
  }, [categoryTab, searchQuery, eligibleList, almostList, notYetList, studentEvaluations]);

  const selectedEvaluation = useMemo(
    () => studentEvaluations.find((ev) => ev.company.id === selectedCompanyId) || null,
    [studentEvaluations, selectedCompanyId]
  );

  // Cohort analytics for Mentor/Tutor/HOD/Coordinator/HR
  const cohortAnalytics = useMemo(() => {
    const gapCounts = {};
    const studentSummaries = visibleCohort.map((st) => {
      const evals = companies.map((c) => evaluateCompanyEligibility(st, c));
      const eligCount = evals.filter((e) => e.status === 'Eligible').length;
      const almostCount = evals.filter((e) => e.status === 'Almost Eligible').length;
      evals.forEach((e) => {
        e.missingSkills.forEach((sk) => {
          gapCounts[sk] = (gapCounts[sk] || 0) + 1;
        });
      });
      return { student: st, eligCount, almostCount, evals };
    });

    const commonGaps = Object.entries(gapCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const approaching = studentSummaries.filter((s) => s.almostCount > 0);
    const struggling = studentSummaries.filter((s) => s.eligCount === 0);

    return { studentSummaries, commonGaps, approaching, struggling };
  }, [visibleCohort, companies]);

  function startEditCompany(comp) {
    setEditingCompanyId(comp.id);
    setEditDraft({
      ...comp,
      minCgpa: comp.eligibility.minCgpa,
      maxBacklogs: comp.eligibility.maxBacklogs,
      requiredSkillsStr: (comp.eligibility.requiredSkills || []).join(', '),
      requiredLanguagesStr: (comp.eligibility.requiredLanguages || []).join(', '),
      eligibleYearsStr: (comp.eligibility.eligibleYears || [3, 4]).join(', '),
    });
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    if (!editDraft || !onSaveCompany) return;
    const updated = {
      ...editDraft,
      eligibility: {
        ...editDraft.eligibility,
        minCgpa: Number(editDraft.minCgpa) || 6.0,
        maxBacklogs: Number(editDraft.maxBacklogs) || 0,
        requiredSkills: editDraft.requiredSkillsStr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        requiredLanguages: editDraft.requiredLanguagesStr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        eligibleYears: editDraft.eligibleYearsStr
          .split(',')
          .map((n) => parseInt(n.trim(), 10))
          .filter((n) => [1, 2, 3, 4].includes(n)),
      },
    };
    delete updated.minCgpa;
    delete updated.maxBacklogs;
    delete updated.requiredSkillsStr;
    delete updated.requiredLanguagesStr;
    delete updated.eligibleYearsStr;
    onSaveCompany(updated);
    setEditingCompanyId(null);
    setEditDraft(null);
    onNotify?.(`Updated eligibility criteria for ${updated.name}. Smart alerts notified!`);
  }

  function handleCreateCompany(e) {
    e.preventDefault();
    if (!newCompForm.name.trim() || !onAddCompany) return;
    const id = newCompForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const comp = {
      id: `${id}-${Date.now()}`,
      name: newCompForm.name.trim(),
      fullName: newCompForm.name.trim(),
      initials: newCompForm.name.trim().slice(0, 2).toUpperCase(),
      color: '#2563eb',
      tier: newCompForm.tier,
      ctc: newCompForm.ctc,
      overview: `Illustrative mock company profile for ${newCompForm.name.trim()}.`,
      illustrativeNote: 'Illustrative mock recruitment pattern for campus preparation only.',
      eligibility: {
        minCgpa: Number(newCompForm.minCgpa) || 7.0,
        maxBacklogs: Number(newCompForm.maxBacklogs) || 0,
        eligibleYears: [3, 4],
        requiredSkills: newCompForm.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        requiredLanguages: newCompForm.requiredLanguages.split(',').map((s) => s.trim()).filter(Boolean),
        requiredCertifications: [],
        otherCriteria: 'Configurable mock requirement.',
      },
      prepContent: {
        aptitude: ['Quantitative & Analytical Reasoning'],
        logical: ['Logical Puzzles & Pattern Series'],
        techMcqs: ['Core CS & Programming Fundamentals'],
        codingQuestions: [{ title: 'Array & String Problem Solving', difficulty: 'Medium', topic: 'Arrays' }],
        concepts: ['Data Structures & SQL'],
        interviewQuestions: ['Explain your key academic project.'],
        hrPrep: ['Why this company?'],
        sampleAssessment: [],
      },
    };
    onAddCompany(comp);
    setShowAddForm(false);
    setNewCompForm({
      name: '',
      tier: 'Enterprise IT',
      ctc: '6.0 LPA (Illustrative)',
      minCgpa: 7.0,
      maxBacklogs: 0,
      requiredSkills: 'Data Structures, SQL',
      requiredLanguages: 'Java, Python',
    });
    onNotify?.(`Added mock company "${comp.name}" to CareerVerse & Prep Hub!`);
  }

  // Dedicated Full-Page Company Detail Experience for Students
  if (isStudent && currentStudent && selectedEvaluation) {
    return (
      <div className="pf-page cv-page">
        <CompanyDetailExperience
          student={currentStudent}
          evaluation={selectedEvaluation}
          onBack={() => setSelectedCompanyId(null)}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  return (
    <div className="pf-page cv-page">
      {isStudent && currentStudent ? (
        <>
          {/* 1. HERO — CAREER INTELLIGENCE CENTER */}
          <section className="cv-hero" aria-label="Career Intelligence Center">
            <div className="cv-hero-left">
              <div className="cv-eyebrow">
                <Sparkles size={13} /> NeoPAT CareerVerse • Placement Intelligence
              </div>
              <h1 className="cv-hero-title">
                {currentStudent.name}&apos;s Placement Radar
              </h1>
              <p className="cv-hero-sub">
                Real-time eligibility intelligence matched against your CGPA, active backlogs,
                technical skills, and certifications across {companies.length} campus recruiters.
              </p>
              <div className="cv-profile-chips">
                <span className="cv-chip">{currentStudent.yearLabel}</span>
                <span className="cv-chip">CGPA {Number(currentStudent.cgpa || 0).toFixed(2)}</span>
                <span className="cv-chip">Backlogs: {currentStudent.activeBacklogs || 0}</span>
                <span className="cv-chip">
                  {eligibleList.length} Eligible • {almostList.length} Almost
                </span>
              </div>
            </div>

            <div className="cv-rings-grid">
              <CircularProgressRing
                percentage={heroMetrics.avgMatch}
                color="#38bdf8"
                label="Eligibility Score"
                sub={`${eligibleList.length}/${companies.length} Ready`}
              />
              <CircularProgressRing
                percentage={heroMetrics.readinessPct}
                color="#a78bfa"
                label="Readiness"
                sub="Overall Index"
              />
              <CircularProgressRing
                percentage={heroMetrics.skillMatchPct}
                color="#22c55e"
                label="Skill Match"
                sub={`${(currentStudent.skills || []).length} Skills`}
              />
              <CircularProgressRing
                percentage={heroMetrics.academicPct}
                color="#fbbf24"
                valueText={`${Number(currentStudent.cgpa || 0).toFixed(1)}`}
                label="Academic CGPA"
                sub={(currentStudent.activeBacklogs || 0) === 0 ? '0 Backlogs' : `${currentStudent.activeBacklogs} Backlogs`}
              />
            </div>
          </section>

          {/* 2. INTERACTIVE CAREER RADAR + LIVE INTELLIGENCE FEED */}
          <div className="cv-radar-layout">
            <InteractiveCareerRadar
              student={currentStudent}
              evaluations={studentEvaluations}
              onSelectCompany={(id) => setSelectedCompanyId(id)}
            />

            <div className="cv-glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 17, fontFamily: 'var(--font-display)' }}>
                    Placement Intelligence Signals
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Live criteria changes and personalized gap alerts
                  </p>
                </div>
                <span className="pf-badge-pill pf-pill-blue">
                  {smartAlerts.filter((a) => a.unread).length} Unread
                </span>
              </div>

              <div className="cv-intel-list">
                {smartAlerts.slice(0, 4).map((alert) => (
                  <div key={alert.id} className={`cv-intel-item ${alert.type || ''}`}>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {alert.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {alert.message}
                      </div>
                    </div>
                    {alert.unread && onMarkAlertRead && (
                      <button
                        type="button"
                        className="np-btn-outline"
                        style={{ padding: '4px 10px', fontSize: 11.5, flexShrink: 0 }}
                        onClick={() => onMarkAlertRead(alert.id)}
                      >
                        Acknowledge
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. COMPANY DISCOVERY UNIVERSE */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="cv-discovery-bar">
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontFamily: 'var(--font-display)' }}>
                  Company Discovery Universe
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Explore matched recruiters, inspect CGPA &amp; skill gaps, and open the Eligibility Skill Tree.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={14}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
                  />
                  <input
                    className="pf-input"
                    style={{ paddingLeft: 30, minWidth: 210 }}
                    placeholder="Search company or skill..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="cv-filter-pills">
                  {['All', 'Eligible', 'Almost Eligible', 'Not Yet Eligible'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`cv-filter-pill ${categoryTab === tab ? 'active' : ''}`}
                      onClick={() => setCategoryTab(tab)}
                    >
                      {tab} (
                      {tab === 'All'
                        ? studentEvaluations.length
                        : tab === 'Eligible'
                        ? eligibleList.length
                        : tab === 'Almost Eligible'
                        ? almostList.length
                        : notYetList.length}
                      )
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="cv-discovery-grid">
              {filteredEvaluations.map((ev) => {
                const { matchScore } = computeCompanyMatchMetrics(currentStudent, ev);
                const ringColor =
                  ev.status === 'Eligible'
                    ? '#16a34a'
                    : ev.status === 'Almost Eligible'
                    ? '#d97706'
                    : '#dc2626';
                const cgpaPct = Math.min(100, Math.round((ev.studentCgpa / Math.max(1, ev.minCgpa)) * 100));

                return (
                  <button
                    key={ev.company.id}
                    type="button"
                    className="cv-company-card"
                    style={{ '--comp-accent': ev.company.color }}
                    onClick={() => setSelectedCompanyId(ev.company.id)}
                  >
                    <div className="cv-comp-head">
                      <div className="cv-comp-brand">
                        <div className="cv-comp-avatar" style={{ background: ev.company.color }}>
                          {ev.company.initials}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--text-primary)' }}>
                            {ev.company.name}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {ev.company.tier} • {ev.company.ctc}
                          </div>
                        </div>
                      </div>

                      <CircularProgressRing
                        percentage={matchScore}
                        size={56}
                        strokeWidth={5}
                        color={ringColor}
                        trackColor="#e2e8f0"
                        dark={false}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <StatusPill status={ev.status} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: ev.cgpaOk ? '#15803d' : '#b91c1c' }}>
                        CGPA {ev.studentCgpa.toFixed(2)} / {ev.minCgpa.toFixed(2)}
                      </span>
                    </div>

                    <div>
                      <div className="cv-cgpa-bar">
                        <div
                          className="cv-cgpa-fill"
                          style={{
                            width: `${cgpaPct}%`,
                            background: ev.cgpaOk ? '#22c55e' : '#f59e0b',
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ev.missingSkills.length > 0 ? (
                        ev.missingSkills.slice(0, 3).map((sk) => (
                          <span key={sk} className="pf-badge-pill pf-pill-red" style={{ fontSize: 11 }}>
                            Missing: {sk}
                          </span>
                        ))
                      ) : (
                        <span className="pf-badge-pill pf-pill-green" style={{ fontSize: 11 }}>
                          All Skills Matched
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        marginTop: 'auto',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#2563eb',
                        paddingTop: 6,
                        borderTop: '1px solid var(--border-light)',
                      }}
                    >
                      <span>Open Skill Tree &amp; Analysis</span>
                      <ArrowUpRight size={14} />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        /* MENTOR / TUTOR / HR / HOD / ADMIN COHORT & COMPANY MANAGEMENT VIEW */
        <>
          <div className="pf-header-bar">
            <div className="pf-title-group">
              <h1>{role.toUpperCase()} — Eligibility &amp; Skill Gap Insights</h1>
              <p>
                Illustrative mock criteria used for academic preparation — dynamically matched against student CGPA, backlogs, and skills.
              </p>
            </div>
            {canManageCompanies && (
              <button
                type="button"
                className="np-btn-primary"
                onClick={() => setShowAddForm((prev) => !prev)}
              >
                <Plus size={15} /> Add Mock Company
              </button>
            )}
          </div>

          <div className="pf-grid-3">
            <StatCard
              icon={Users}
              label="Monitored Students"
              value={visibleCohort.length}
              sub={`${cohortAnalytics.approaching.length} almost eligible`}
            />
            <StatCard
              icon={AlertCircle}
              iconBg="#fef3c7"
              iconColor="#b45309"
              label="Needs Immediate Support"
              value={cohortAnalytics.struggling.length}
              sub="0 eligible mock companies yet"
            />
            <StatCard
              icon={Building2}
              iconBg="#eff6ff"
              iconColor="#2563eb"
              label="Active Mock Companies"
              value={companies.length}
              sub="Configured eligibility rules"
            />
          </div>

          {canManageCompanies && showAddForm && (
            <form className="np-card" onSubmit={handleCreateCompany}>
              <div className="np-card-header">
                <span className="np-card-title">Add New Mock Company</span>
              </div>
              <div className="pf-grid-3">
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Company Name</label>
                  <input
                    className="pf-input"
                    required
                    value={newCompForm.name}
                    onChange={(e) => setNewCompForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Min CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    className="pf-input"
                    value={newCompForm.minCgpa}
                    onChange={(e) => setNewCompForm((p) => ({ ...p, minCgpa: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>Required Skills (comma-separated)</label>
                  <input
                    className="pf-input"
                    value={newCompForm.requiredSkills}
                    onChange={(e) => setNewCompForm((p) => ({ ...p, requiredSkills: e.target.value }))}
                  />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button type="submit" className="np-btn-primary">
                  <Save size={14} /> Create Mock Company
                </button>
              </div>
            </form>
          )}

          <div className="np-card">
            <div className="np-card-header">
              <span className="np-card-title">Top Missing Skills Across Cohort</span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {cohortAnalytics.commonGaps.map(([skill, count]) => (
                <span key={skill} className="pf-badge-pill pf-pill-amber">
                  {skill} ({count} student-company gaps)
                </span>
              ))}
            </div>
          </div>

          <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="np-card-header">
              <span className="np-card-title">Configured Companies</span>
            </div>
            {companies.map((comp) => (
              <div
                key={comp.id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <strong>{comp.name}</strong> ({comp.tier}) — Min CGPA {comp.eligibility.minCgpa}, Max Backlogs {comp.eligibility.maxBacklogs}
                </div>
                {canManageCompanies && (
                  <button type="button" className="np-btn-outline" onClick={() => startEditCompany(comp)}>
                    <Edit3 size={13} /> Edit Criteria
                  </button>
                )}
              </div>
            ))}

            {editingCompanyId && editDraft && (
              <form onSubmit={handleSaveEdit} style={{ padding: 16, background: '#f8fafc', borderRadius: 10 }}>
                <div className="pf-grid-3">
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>Min CGPA</label>
                    <input
                      type="number"
                      step="0.1"
                      className="pf-input"
                      value={editDraft.minCgpa}
                      onChange={(e) => setEditDraft((p) => ({ ...p, minCgpa: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>Required Skills</label>
                    <input
                      className="pf-input"
                      value={editDraft.requiredSkillsStr}
                      onChange={(e) => setEditDraft((p) => ({ ...p, requiredSkillsStr: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>Eligible Years</label>
                    <input
                      className="pf-input"
                      value={editDraft.eligibleYearsStr}
                      onChange={(e) => setEditDraft((p) => ({ ...p, eligibleYearsStr: e.target.value }))}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <button type="submit" className="np-btn-primary">Save Criteria</button>
                  <button type="button" className="np-btn-outline" onClick={() => setEditingCompanyId(null)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
}
