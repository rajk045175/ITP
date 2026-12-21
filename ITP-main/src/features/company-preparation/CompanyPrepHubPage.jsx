import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Circle,
  BookOpen,
  Code2,
  Brain,
  MessageSquare,
  ClipboardCheck,
  Edit3,
  Save,
  Play,
  FileBarChart2,
  Clock,
  Award,
  Layers,
  History,
} from 'lucide-react';
import {
  getCompanyPrepDashboard,
  evaluateCompanyEligibility,
} from '../../services/placementCentralService';
import {
  TEST_CATEGORIES,
  getTestsByCompany,
  PRACTICE_TOPICS_CONFIG,
  getCompanyPracticeTopics,
} from '../../data/companyTestsData';
import {
  getTestStatus,
  getTestResult,
  getTestHistoryList,
} from '../../utils/companyExamStorage';
import { StatCard, ProgressBarRow, StatusPill } from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';
import './CompanyPrepHub.css';

const PREP_TOPICS = [
  { id: 'overview', label: 'Overview & Eligibility', icon: Briefcase },
  { id: 'aptitude', label: 'Aptitude Prep', icon: Brain },
  { id: 'logical', label: 'Logical Reasoning', icon: Brain },
  { id: 'tech_mcq', label: 'Technical MCQs', icon: BookOpen },
  { id: 'coding', label: 'Coding Questions', icon: Code2 },
  { id: 'concepts', label: 'Programming Concepts', icon: BookOpen },
  { id: 'interview', label: 'Technical & HR Interview', icon: MessageSquare },
];

const ROADMAP_STEPS = [
  { id: 'aptitude', label: 'Aptitude', targetTab: 'practice' },
  { id: 'logical', label: 'Logical Reasoning', targetTab: 'practice' },
  { id: 'tech_mcq', label: 'Technical MCQs', targetTab: 'practice' },
  { id: 'coding', label: 'Coding Practice', targetTab: 'practice' },
  { id: 'tests', label: 'Mock Tests', targetTab: 'tests' },
  { id: 'interview', label: 'Interview Prep', targetTab: 'insights' },
];

export default function CompanyPrepHubPage({
  role = 'student',
  currentStudent,
  companies = [],
  onTogglePrepTopic,
  onCompleteAssessment,
  onSaveCompany,
  onStartTestFlow,
  onViewTestResult,
  onStartPracticeTopic,
  onViewPracticeResult,
  onOpenAllTestsPage,
  onNotify,
}) {
  const isStudent = role === 'student';
  const canManage = role === 'hr' || role === 'admin';
  const studentId = currentStudent?.registerNumber || 'guest';

  const [selectedId, setSelectedId] = useState(companies[0]?.id || 'zoho');
  const [hubTab, setHubTab] = useState('tests'); // 'overview' | 'practice' | 'tests' | 'study' | 'insights'
  const [practiceTopic, setPracticeTopic] = useState('aptitude');
  const [testCategoryFilter, setTestCategoryFilter] = useState('All Tests');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [editingOverview, setEditingOverview] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState('');

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === selectedId) || companies[0],
    [companies, selectedId]
  );

  const prepDash = useMemo(() => {
    if (!currentStudent || !selectedCompany) return null;
    return getCompanyPrepDashboard(currentStudent, selectedCompany);
  }, [currentStudent, selectedCompany]);

  const eligibility = useMemo(() => {
    if (!currentStudent || !selectedCompany) return null;
    return evaluateCompanyEligibility(currentStudent, selectedCompany);
  }, [currentStudent, selectedCompany]);

  const companyTests = useMemo(
    () => (selectedCompany ? getTestsByCompany(selectedCompany.id) : []),
    [selectedCompany]
  );

  const practiceTopicTests = useMemo(
    () => (selectedCompany ? getCompanyPracticeTopics(selectedCompany.id) : []),
    [selectedCompany]
  );

  const filteredTests = useMemo(() => {
    if (testCategoryFilter === 'All Tests') return companyTests;
    return companyTests.filter((t) => t.category === testCategoryFilter);
  }, [companyTests, testCategoryFilter]);

  const testHistory = useMemo(
    () => (selectedCompany ? getTestHistoryList(studentId, selectedCompany.id) : []),
    [studentId, selectedCompany]
  );

  const completedTopicIds = currentStudent?.companyPrepProgress?.[selectedCompany?.id] || [];

  function handleSelectCompany(id) {
    setSelectedId(id);
    setTestCategoryFilter('All Tests');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
    setEditingOverview(false);
  }

  function handleQuizSubmit(e) {
    e.preventDefault();
    if (!selectedCompany) return;
    const questions = selectedCompany.prepContent?.sampleAssessment || [];
    const correct = questions.filter((q) => quizAnswers[q.id] === q.answerIdx).length;
    setQuizResult({ correct, total: questions.length });
    setQuizSubmitted(true);
    if (isStudent && currentStudent) {
      onCompleteAssessment?.(currentStudent.registerNumber, selectedCompany, correct, questions.length);
    } else {
      onNotify?.(`Sample assessment scored ${correct}/${questions.length}`);
    }
  }

  function handleSaveCompanyOverview() {
    if (!selectedCompany || !onSaveCompany) return;
    onSaveCompany({ ...selectedCompany, overview: overviewDraft });
    setEditingOverview(false);
    onNotify?.(`Updated ${selectedCompany.name} profile.`);
  }

  if (!selectedCompany) return null;

  return (
    <div className="pf-page">
      {/* Header */}
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <h1>Company Prep</h1>
          <p>Company-wise preparation, practice and secure mock tests</p>
        </div>
        <span className="pf-badge-pill pf-pill-blue">
          {companyTests.length} Tests Available for {selectedCompany.name}
        </span>
      </div>

      {/* Company Selector Strip */}
      <div className="np-card" style={{ padding: '10px 14px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {companies.map((c) => {
            const active = c.id === selectedCompany.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`pf-tab-btn ${active ? 'active' : ''}`}
                onClick={() => handleSelectCompany(c.id)}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    background: active ? 'rgba(255,255,255,0.22)' : c.color,
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {c.initials}
                </span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Company Hero Banner */}
      <div className="cp-hero-banner">
        <div className="cp-hero-left">
          <div className="cp-hero-badge" style={{ background: selectedCompany.color }}>
            {selectedCompany.initials}
          </div>
          <div>
            <div style={{ fontSize: 19, fontWeight: 800, fontFamily: 'var(--font-display)' }}>
              {selectedCompany.fullName}
            </div>
            <div className="cp-hero-tags">
              <span className="cp-hero-tag">{selectedCompany.tier}</span>
              <span className="cp-hero-tag">{selectedCompany.ctc}</span>
              <span className="cp-hero-tag">On-Campus &amp; Off-Campus</span>
            </div>
            <p style={{ fontSize: 13, color: '#cbd5e1', margin: '10px 0 0', lineHeight: 1.5 }}>
              {selectedCompany.overview}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {eligibility && <StatusPill status={eligibility.status} />}
          {canManage && !editingOverview && (
            <button
              type="button"
              className="np-btn-outline"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
              onClick={() => {
                setOverviewDraft(selectedCompany.overview);
                setEditingOverview(true);
              }}
            >
              <Edit3 size={13} /> Edit
            </button>
          )}
        </div>
      </div>

      {editingOverview && (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <textarea
            className="pf-textarea"
            rows={3}
            value={overviewDraft}
            onChange={(e) => setOverviewDraft(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="np-btn-primary" onClick={handleSaveCompanyOverview}>
              <Save size={13} /> Save
            </button>
            <button type="button" className="np-btn-outline" onClick={() => setEditingOverview(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* 3 Dashboard KPI Cards */}
      {isStudent && prepDash && eligibility && (
        <div className="pf-grid-3">
          <StatCard
            icon={Briefcase}
            label="Prep Progress"
            value={`${prepDash.percentage}%`}
            sub={`${prepDash.completedTopics.length} of 7 topics completed`}
          />
          <StatCard
            icon={CheckCircle2}
            iconBg="#dcfce7"
            iconColor="#15803d"
            label="Eligibility Status"
            value={eligibility.status}
            sub={`Min CGPA: ${eligibility.minCgpa} • Yours: ${eligibility.studentCgpa}`}
          />
          <StatCard
            icon={ClipboardCheck}
            iconBg="#f3e8ff"
            iconColor="#7c3aed"
            label="Recommended Next"
            value={prepDash.nextRecommended}
            sub={
              prepDash.skillGaps.length > 0
                ? `Skill gap: ${prepDash.skillGaps.join(', ')}`
                : 'No missing required skills'
            }
          />
        </div>
      )}

      {/* Preparation Roadmap */}
      <div className="cp-roadmap-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <strong style={{ fontSize: 14.5 }}>Preparation Roadmap</strong>
          {isStudent && prepDash && (
            <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 600 }}>
              Topic Completion: {prepDash.percentage}%
            </span>
          )}
        </div>
        <div className="cp-roadmap-steps">
          {ROADMAP_STEPS.map((step, idx) => {
            const done =
              step.id === 'tests'
                ? testHistory.length > 0
                : completedTopicIds.includes(step.id);
            const isCurrent = !done && (idx === 0 || completedTopicIds.includes(ROADMAP_STEPS[idx - 1].id));
            return (
              <button
                key={step.id}
                type="button"
                className={`cp-roadmap-step ${done ? 'done' : isCurrent ? 'current' : ''}`}
                onClick={() => {
                  setHubTab(step.targetTab);
                  if (step.targetTab === 'practice') setPracticeTopic(step.id);
                }}
              >
                <span className="cp-roadmap-circle">{done ? '✓' : idx + 1}</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Sub-Navigation Tabs */}
      <div className="pf-tabs">
        {[
          { id: 'overview', label: 'Overview', icon: Briefcase },
          { id: 'practice', label: 'Practice', icon: Brain },
          { id: 'tests', label: 'Tests', icon: ClipboardCheck },
          { id: 'study', label: 'Study Material', icon: BookOpen },
          { id: 'insights', label: 'Company Insights', icon: Layers },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              className={`pf-tab-btn ${hubTab === t.id ? 'active' : ''}`}
              onClick={() => setHubTab(t.id)}
            >
              <Icon size={14} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: TESTS (Dedicated Test Listing & History) */}
      {hubTab === 'tests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 16.5 }}>Available Tests — {selectedCompany.name}</h2>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Full-screen proctored mock tests with timer, question palette, and instant analysis.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {onOpenAllTestsPage && (
                  <button
                    type="button"
                    className="np-btn-outline"
                    style={{ fontSize: 12, padding: '6px 12px' }}
                    onClick={() => onOpenAllTestsPage(selectedCompany.id)}
                  >
                    Open Dedicated Tests Page →
                  </button>
                )}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {TEST_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`pf-tab-btn ${testCategoryFilter === cat ? 'active' : ''}`}
                    style={{ padding: '6px 12px', fontSize: 12 }}
                    onClick={() => setTestCategoryFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
                </div>
              </div>
            </div>

            <div className="cp-tests-grid">
              {filteredTests.map((t) => {
                const status = getTestStatus(studentId, t.id);
                const savedResult = getTestResult(studentId, t.id);
                return (
                  <div key={t.id} className="cp-test-card">
                    <div className="cp-test-card-top">
                      <div className="cp-test-icon">
                        <ClipboardCheck size={18} />
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {t.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {t.companyName} • {t.category}
                        </div>
                      </div>
                    </div>

                    <div className="cp-test-meta-grid">
                      <div>
                        <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {t.durationMinutes} mins
                      </div>
                      <div>
                        <Award size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {t.totalMarks} Marks
                      </div>
                      <div>Questions: <strong>{t.questions.length}</strong></div>
                      <div>
                        Negative:{' '}
                        <strong>{t.negativeMarking > 0 ? `-${t.negativeMarking}` : 'None'}</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <span
                        className={`pf-badge-pill ${
                          t.difficulty === 'Easy'
                            ? 'pf-pill-green'
                            : t.difficulty === 'Medium'
                            ? 'pf-pill-amber'
                            : 'pf-pill-red'
                        }`}
                      >
                        {t.difficulty}
                      </span>
                      <span
                        className={`pf-badge-pill ${
                          status === 'Completed'
                            ? 'pf-pill-green'
                            : status === 'In Progress'
                            ? 'pf-pill-amber'
                            : 'pf-pill-gray'
                        }`}
                      >
                        {status}
                        {status === 'Completed' && savedResult ? ` (${savedResult.percentage}%)` : ''}
                      </span>
                    </div>

                    <div className="cp-test-card-footer">
                      {status === 'Completed' ? (
                        <button
                          type="button"
                          className="np-btn-outline"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => onViewTestResult?.(t.id)}
                        >
                          <FileBarChart2 size={14} /> View Result
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="np-btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => onStartTestFlow?.(t.id)}
                        >
                          <Play size={14} />
                          {status === 'In Progress' ? 'Resume Test' : 'Start Test'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mock Test History & Previous Scores */}
          <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <History size={17} color="#2563eb" />
              <h3 style={{ margin: 0, fontSize: 15.5 }}>
                Mock Test History &amp; Previous Scores ({selectedCompany.name})
              </h3>
            </div>

            {testHistory.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                No completed tests for {selectedCompany.name} yet. Start a test above to record your score!
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '8px 10px' }}>Test</th>
                      <th style={{ padding: '8px 10px' }}>Category</th>
                      <th style={{ padding: '8px 10px' }}>Score</th>
                      <th style={{ padding: '8px 10px' }}>Percentage</th>
                      <th style={{ padding: '8px 10px' }}>Violations</th>
                      <th style={{ padding: '8px 10px' }}>Date</th>
                      <th style={{ padding: '8px 10px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testHistory.map((h, i) => (
                      <tr key={`${h.testId}-${i}`} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '10px', fontWeight: 600 }}>{h.testTitle}</td>
                        <td style={{ padding: '10px' }}>{h.category}</td>
                        <td style={{ padding: '10px' }}>{h.score} / {h.maxMarks}</td>
                        <td style={{ padding: '10px' }}>
                          <span className={`pf-badge-pill ${h.passed ? 'pf-pill-green' : 'pf-pill-red'}`}>
                            {h.percentage}%
                          </span>
                        </td>
                        <td style={{ padding: '10px' }}>{h.violationCount}</td>
                        <td style={{ padding: '10px', color: 'var(--text-muted)' }}>
                          {new Date(h.submittedAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '10px' }}>
                          <button
                            type="button"
                            className="np-btn-outline"
                            style={{ padding: '4px 10px', fontSize: 12 }}
                            onClick={() => onViewTestResult?.(h.testId)}
                          >
                            View Result
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {hubTab === 'overview' && (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {isStudent && prepDash && (
            <ProgressBarRow
              label="Overall Topic Completion"
              value={prepDash.percentage}
              rightText={`${prepDash.percentage}%`}
              color={selectedCompany.color}
            />
          )}
          <div className="pf-grid-2">
            <div>
              <h4 style={{ fontSize: 13.5, marginBottom: 8 }}>Eligibility Criteria</h4>
              <ul style={{ paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <li>Minimum CGPA: <strong>{selectedCompany.eligibility.minCgpa}</strong> (Yours: <strong>{currentStudent?.cgpa ?? '—'}</strong>)</li>
                <li>Max Active Backlogs: <strong>{selectedCompany.eligibility.maxBacklogs}</strong></li>
                <li>Eligible Years: <strong>{(selectedCompany.eligibility.eligibleYears || []).join(', ')}</strong></li>
                <li>Languages: <strong>{(selectedCompany.eligibility.requiredLanguages || []).join(', ')}</strong></li>
                <li>Notes: {selectedCompany.eligibility.otherCriteria}</li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: 13.5, marginBottom: 8 }}>Required Technical Skills</h4>
              <div className="pf-chip-list">
                {(selectedCompany.eligibility.requiredSkills || []).map((sk) => (
                  <span key={sk} className="pf-chip">{sk}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRACTICE (Dedicated Full-Page Practice Topic Tests) */}
      {hubTab === 'practice' && (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 16.5 }}>
                {selectedCompany.name} Topic-Wise Practice Tests
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Select a topic to launch the dedicated 3-column monitored practice examination interface.
              </p>
            </div>
            <span className="pf-badge-pill pf-pill-blue">
              {practiceTopicTests.length} Topics Available
            </span>
          </div>

          <div className="cp-tests-grid">
            {practiceTopicTests.map((pt) => {
              const cfg = PRACTICE_TOPICS_CONFIG.find((c) => c.topicId === pt.topicId);
              const status = getTestStatus(studentId, pt.id);
              const savedResult = getTestResult(studentId, pt.id);
              const isTopicDone = completedTopicIds.includes(pt.topicId) || status === 'Completed';

              return (
                <div key={pt.id} className="cp-test-card">
                  <div className="cp-test-card-top">
                    <div className="cp-test-icon">
                      <Brain size={18} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5, color: 'var(--text-primary)' }}>
                          {cfg?.label || pt.category}
                        </strong>
                        {isTopicDone && <CheckCircle2 size={14} color="#16a34a" />}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                        {cfg?.description}
                      </div>
                    </div>
                  </div>

                  <div className="cp-test-meta-grid">
                    <div>
                      <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {pt.durationMinutes} mins
                    </div>
                    <div>
                      <Award size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      +{pt.xpReward} XP
                    </div>
                    <div>
                      Questions: <strong>{pt.questions.length}</strong>
                    </div>
                    <div>
                      Negative: <strong>{pt.negativeMarking > 0 ? `-${pt.negativeMarking}` : 'None'}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span
                      className={`pf-badge-pill ${
                        pt.difficulty === 'Easy'
                          ? 'pf-pill-green'
                          : pt.difficulty === 'Medium'
                          ? 'pf-pill-amber'
                          : 'pf-pill-red'
                      }`}
                    >
                      {pt.difficulty}
                    </span>
                    <span
                      className={`pf-badge-pill ${
                        status === 'Completed'
                          ? 'pf-pill-green'
                          : status === 'In Progress'
                          ? 'pf-pill-amber'
                          : 'pf-pill-gray'
                      }`}
                    >
                      {status}
                      {status === 'Completed' && savedResult ? ` (${savedResult.percentage}%)` : ''}
                    </span>
                  </div>

                  <div className="cp-test-card-footer">
                    {status === 'Completed' ? (
                      <button
                        type="button"
                        className="np-btn-outline"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => onViewPracticeResult?.(selectedCompany.id, pt.topicId)}
                      >
                        <FileBarChart2 size={14} /> View Result
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="np-btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => onStartPracticeTopic?.(selectedCompany.id, pt.topicId)}
                      >
                        <Play size={14} />
                        {status === 'In Progress' ? 'Resume Practice' : 'Start Practice Test'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: STUDY MATERIAL */}
      {hubTab === 'study' && (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: 0, fontSize: 15.5 }}>
            {selectedCompany.name} Core Concepts &amp; Quick Practice Quiz
          </h3>
          <div className="pf-chip-list">
            {(selectedCompany.prepContent?.concepts || []).map((c, i) => (
              <span key={i} className="pf-chip match">{c}</span>
            ))}
          </div>

          {(selectedCompany.prepContent?.sampleAssessment || []).length > 0 && (
            <form onSubmit={handleQuizSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {selectedCompany.prepContent.sampleAssessment.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                    Q{idx + 1}. {q.question}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {q.options.map((opt, optIdx) => {
                      const checked = quizAnswers[q.id] === optIdx;
                      const isCorrect = quizSubmitted && optIdx === q.answerIdx;
                      return (
                        <label
                          key={optIdx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: 13,
                            cursor: 'pointer',
                            color: isCorrect ? '#15803d' : 'var(--text-primary)',
                            fontWeight: isCorrect ? 700 : 400,
                          }}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={checked}
                            disabled={quizSubmitted}
                            onChange={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {!quizSubmitted ? (
                  <button type="submit" className="np-btn-primary">
                    Submit Quick Quiz
                  </button>
                ) : (
                  <>
                    {quizResult && (
                      <span className="pf-badge-pill pf-pill-green">
                        Score: {quizResult.correct} / {quizResult.total}
                      </span>
                    )}
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => {
                        setQuizSubmitted(false);
                        setQuizResult(null);
                        setQuizAnswers({});
                      }}
                    >
                      Retake Quiz
                    </button>
                  </>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB: COMPANY INSIGHTS */}
      {hubTab === 'insights' && (
        <div className="np-card pf-grid-2">
          <div>
            <h4 style={{ fontSize: 14, marginBottom: 8 }}>Technical Interview Focus</h4>
            <ul style={{ paddingLeft: 18, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {(selectedCompany.prepContent?.interviewQuestions || []).map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 style={{ fontSize: 14, marginBottom: 8 }}>HR &amp; Culture Insights</h4>
            <ul style={{ paddingLeft: 18, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {(selectedCompany.prepContent?.hrPrep || []).map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
