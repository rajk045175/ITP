import React, { useState, useMemo, useEffect } from 'react';
import {
  Code2,
  Brain,
  Cpu,
  MessageSquare,
  BarChart3,
  Clock,
  CheckCircle2,
  Users,
  AlertTriangle,
  Play,
  FileBarChart2,
  RotateCcw,
  Award,
  ChevronRight,
} from 'lucide-react';
import {
  PRACTICE_CODING_PROBLEMS,
  INTERVIEW_PRACTICE_BANK,
} from '../../data/placementSystemData';
import { getPracticeTestsByPortal } from '../../data/practiceTestsData';
import {
  getTestStatus,
  getTestResult,
  getTestHistoryList,
} from '../../utils/companyExamStorage';
import {
  StatCard,
  ProgressBarRow,
  TrendLineChart,
} from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';

function PortalTestCards({
  portal,
  studentId,
  onStartTestFlow,
  onViewTestResult,
}) {
  const tests = useMemo(() => getPracticeTestsByPortal(portal), [portal]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
      {tests.map((t) => {
        const status = getTestStatus(studentId, t.id);
        const savedResult = getTestResult(studentId, t.id);

        return (
          <div
            key={t.id}
            style={{
              background: '#ffffff',
              border: '1px solid var(--border-color)',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <strong style={{ fontSize: 14.5 }}>{t.title}</strong>
                <span
                  className={`pf-badge-pill ${
                    t.difficulty === 'Easy'
                      ? 'pf-pill-green'
                      : t.difficulty === 'Medium'
                      ? 'pf-pill-amber'
                      : 'pf-pill-red'
                  }`}
                  style={{ fontSize: 11 }}
                >
                  {t.difficulty}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                {t.category} • +{t.xpReward} XP
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 6,
                background: 'var(--bg-subtle)',
                padding: '9px 11px',
                borderRadius: 8,
                fontSize: 12,
                color: 'var(--text-secondary)',
              }}
            >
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
                Negative: <strong>{t.negativeMarking > 0 ? `-${t.negativeMarking}` : 'None'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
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

              {status === 'Completed' ? (
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => onViewTestResult?.(t.id)}
                >
                  <FileBarChart2 size={14} /> View Result
                </button>
              ) : status === 'In Progress' ? (
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => onStartTestFlow?.(t.id)}
                >
                  <RotateCcw size={14} /> Resume
                </button>
              ) : (
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => onStartTestFlow?.(t.id)}
                >
                  <Play size={14} /> Start Timed Test
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function PracticeTrackerPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  onOpenCodingProblem,
  onStartTestFlow,
  onViewTestResult,
  onRecordInterviewPractice,
}) {
  const isStudent = role === 'student';
  const studentId = currentStudent?.registerNumber || 'guest';
  const [activeTab, setActiveTab] = useState(isStudent ? 'coding' : 'analytics');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [selfAssessScore, setSelfAssessScore] = useState(
    currentStudent?.interviewStats?.selfAssessment || 75
  );

  useEffect(() => {
    setSelfAssessScore(currentStudent?.interviewStats?.selfAssessment || 75);
  }, [currentStudent?.registerNumber, currentStudent?.interviewStats?.selfAssessment]);

  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const list = allStudents.filter((s) => set.has(s.registerNumber));
      return list.length > 0 ? list : allStudents;
    }
    return allStudents;
  }, [role, allStudents, assignedStudentIds]);

  const topicBreakdown = useMemo(() => {
    if (!currentStudent?.techStats) return [];
    return Object.entries(currentStudent.techStats)
      .map(([k, v]) => ({ topic: k.toUpperCase(), score: v }))
      .sort((a, b) => b.score - a.score);
  }, [currentStudent]);

  const trendPoints = useMemo(() => {
    const base = currentStudent?.aptitudeStats?.avgScore || 70;
    return [
      { label: 'Wk 1', value: Math.max(30, base - 10) },
      { label: 'Wk 2', value: Math.max(35, base - 6) },
      { label: 'Wk 3', value: Math.max(40, base - 2) },
      { label: 'Wk 4', value: base },
      { label: 'Now', value: Math.min(100, base + 4) },
    ];
  }, [currentStudent]);

  const filteredProblems = useMemo(() => {
    if (difficultyFilter === 'All') return PRACTICE_CODING_PROBLEMS;
    return PRACTICE_CODING_PROBLEMS.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const practiceHistory = useMemo(
    () => getTestHistoryList(studentId, 'practice'),
    [studentId]
  );

  const solvedCount = currentStudent?.codingStats?.solved || 0;
  const totalBankGoal = 100;
  const codingProgressPct = Math.min(100, Math.round((solvedCount / totalBankGoal) * 100));

  return (
    <div className="pf-page">
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <h1>
            {isStudent
              ? 'Practice & Track'
              : `${role.toUpperCase()} — Practice & Assessment Analytics`}
          </h1>
          <p>
            {isStudent
              ? 'Centralized coding, aptitude, core CS technical assessments, interview practice, and performance trends.'
              : 'Track coding performance, weak technical topics, assessment completion, and inactive students.'}
          </p>
        </div>
        {isStudent && currentStudent && (
          <span className="pf-badge-pill pf-pill-purple">
            {currentStudent.xp || 0} Total XP
          </span>
        )}
      </div>

      {/* Student Top KPI Cards */}
      {isStudent && currentStudent && (
        <div className="pf-grid-4">
          <StatCard
            icon={Code2}
            label="Coding Solved"
            value={currentStudent.codingStats?.solved || 0}
            sub={`Accuracy: ${currentStudent.codingStats?.accuracy || 0}% (${currentStudent.codingStats?.attempted || 0} tried)`}
          />
          <StatCard
            icon={Brain}
            iconBg="#f3e8ff"
            iconColor="#7c3aed"
            label="Aptitude Avg"
            value={`${currentStudent.aptitudeStats?.avgScore || 0}%`}
            sub={`${currentStudent.aptitudeStats?.testsTaken || 0} timed tests taken`}
          />
          <StatCard
            icon={Cpu}
            iconBg="#dcfce7"
            iconColor="#15803d"
            label="Strongest CS Topic"
            value={topicBreakdown[0]?.topic || 'DSA'}
            sub={`Score: ${topicBreakdown[0]?.score || 0}%`}
          />
          <StatCard
            icon={MessageSquare}
            iconBg="#fef3c7"
            iconColor="#b45309"
            label="Mock Interviews"
            value={(currentStudent.interviewStats?.technicalMock || 0) + (currentStudent.interviewStats?.hrMock || 0)}
            sub={`Comm Score: ${currentStudent.interviewStats?.communicationScore || 0}%`}
          />
        </div>
      )}

      {/* 4 Portal Tabs + Performance Analytics */}
      <div className="pf-tabs">
        {isStudent && (
          <>
            <button
              type="button"
              className={`pf-tab-btn ${activeTab === 'coding' ? 'active' : ''}`}
              onClick={() => setActiveTab('coding')}
            >
              <Code2 size={14} /> Coding Practice
            </button>
            <button
              type="button"
              className={`pf-tab-btn ${activeTab === 'aptitude' ? 'active' : ''}`}
              onClick={() => setActiveTab('aptitude')}
            >
              <Brain size={14} /> Aptitude Practice
            </button>
            <button
              type="button"
              className={`pf-tab-btn ${activeTab === 'technical' ? 'active' : ''}`}
              onClick={() => setActiveTab('technical')}
            >
              <Cpu size={14} /> Technical Assessment
            </button>
            <button
              type="button"
              className={`pf-tab-btn ${activeTab === 'interview' ? 'active' : ''}`}
              onClick={() => setActiveTab('interview')}
            >
              <MessageSquare size={14} /> Interview Practice
            </button>
          </>
        )}
        <button
          type="button"
          className={`pf-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <BarChart3 size={14} /> Performance Analytics
        </button>
      </div>

      {/* PORTAL 1: CODING PRACTICE */}
      {isStudent && activeTab === 'coding' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="pf-grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.45fr) minmax(260px, 0.85fr)' }}>
            {/* Coding Problem Bank */}
            <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16 }}>Coding Problem Bank</h2>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Easy: {currentStudent?.codingStats?.easy || 0} • Med: {currentStudent?.codingStats?.medium || 0} • Hard: {currentStudent?.codingStats?.hard || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      className={`pf-tab-btn ${difficultyFilter === diff ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: 11.5 }}
                      onClick={() => setDifficultyFilter(diff)}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {filteredProblems.map((prob) => (
                  <button
                    key={prob.id}
                    type="button"
                    onClick={() => onOpenCodingProblem?.(prob.id)}
                    style={{
                      textAlign: 'left',
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: '1px solid var(--border-color)',
                      background: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-primary)' }}>
                        {prob.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {prob.topic} • +{prob.xp} XP
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        className={`pf-badge-pill ${
                          prob.difficulty === 'Easy'
                            ? 'pf-pill-green'
                            : prob.difficulty === 'Medium'
                            ? 'pf-pill-amber'
                            : 'pf-pill-red'
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        className="np-btn-outline"
                        style={{ padding: '4px 10px', fontSize: 11.5 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onStartTestFlow?.(`pt-problem-${prob.id}`);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            onStartTestFlow?.(`pt-problem-${prob.id}`);
                          }
                        }}
                      >
                        <Play size={11} /> Start Assessment
                      </span>
                      <ChevronRight size={15} color="#64748b" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Your Progress Card */}
            <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ margin: 0, fontSize: 16 }}>Your Progress</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: '50%',
                    background: `conic-gradient(#16a34a ${codingProgressPct * 3.6}deg, #e2e8f0 0deg)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: '50%',
                      background: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 15,
                    }}
                  >
                    {codingProgressPct}%
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Practice Progress</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {solvedCount} / {totalBankGoal} Problems Solved
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <ProgressBarRow label="Arrays & Hashing" value={currentStudent?.techStats?.dsa || 72} rightText={`${currentStudent?.techStats?.dsa || 72}%`} color="#2563eb" />
                <ProgressBarRow label="Fundamentals" value={currentStudent?.techStats?.fundamentals || 78} rightText={`${currentStudent?.techStats?.fundamentals || 78}%`} color="#16a34a" />
                <ProgressBarRow label="OOP & Design" value={currentStudent?.techStats?.oop || 68} rightText={`${currentStudent?.techStats?.oop || 68}%`} color="#7c3aed" />
                <ProgressBarRow label="DBMS & SQL" value={currentStudent?.techStats?.dbms || 60} rightText={`${currentStudent?.techStats?.dbms || 60}%`} color="#f59e0b" />
              </div>
            </div>
          </div>

          {/* Timed Coding Assessments */}
          <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 16 }}>Timed Coding Assessments (Proctored Exam Mode)</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Launch a full-screen timed coding examination with Instructions, System Check, Tab Monitoring, and Results.
              </p>
            </div>
            <PortalTestCards
              portal="coding"
              studentId={studentId}
              onStartTestFlow={onStartTestFlow}
              onViewTestResult={onViewTestResult}
            />
          </div>
        </div>
      )}

      {/* PORTAL 2: APTITUDE PRACTICE */}
      {isStudent && activeTab === 'aptitude' && (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5 }}>Aptitude &amp; Reasoning Timed Tests</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              Quantitative aptitude, numerical ability, and logical reasoning tests using the full secure examination workflow.
            </p>
          </div>
          <PortalTestCards
            portal="aptitude"
            studentId={studentId}
            onStartTestFlow={onStartTestFlow}
            onViewTestResult={onViewTestResult}
          />
        </div>
      )}

      {/* PORTAL 3: TECHNICAL ASSESSMENT */}
      {isStudent && activeTab === 'technical' && (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5 }}>Core CS Technical Assessments</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              Timed MCQs, output prediction, and programming concepts across DSA, DBMS, OS, CN, and OOP.
            </p>
          </div>
          <PortalTestCards
            portal="technical"
            studentId={studentId}
            onStartTestFlow={onStartTestFlow}
            onViewTestResult={onViewTestResult}
          />
        </div>
      )}

      {/* PORTAL 4: INTERVIEW PRACTICE */}
      {isStudent && activeTab === 'interview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 16.5 }}>Timed Interview Assessments</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Structured Technical &amp; HR interview assessments with proctored timer, keyword evaluation, and review.
              </p>
            </div>
            <PortalTestCards
              portal="interview"
              studentId={studentId}
              onStartTestFlow={onStartTestFlow}
              onViewTestResult={onViewTestResult}
            />
          </div>

          <div className="pf-grid-2">
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">Technical Interview Prep Bank</span>
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() =>
                    onRecordInterviewPractice?.(currentStudent.registerNumber, 'technical', selfAssessScore)
                  }
                >
                  Log Tech Mock (+30 XP)
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {INTERVIEW_PRACTICE_BANK.technical.map((q) => (
                  <div
                    key={q.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{q.question}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Tip: {q.tip}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">HR &amp; Self-Evaluation</span>
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() =>
                    onRecordInterviewPractice?.(currentStudent.registerNumber, 'hr', selfAssessScore)
                  }
                >
                  Log HR Mock (+25 XP)
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                {INTERVIEW_PRACTICE_BANK.hr.map((q) => (
                  <div
                    key={q.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{q.question}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Tip: {q.tip}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Self-Assessment Confidence: {selfAssessScore}%
                </label>
                <input
                  type="range"
                  min={30}
                  max={100}
                  value={selfAssessScore}
                  onChange={(e) => setSelfAssessScore(Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PERFORMANCE ANALYTICS */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {isStudent && currentStudent ? (
            <>
              <div className="pf-grid-2">
                <div className="np-card">
                  <div className="np-card-header">
                    <span className="np-card-title">Core CS Topic Accuracy</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {topicBreakdown.map((t) => (
                      <ProgressBarRow
                        key={t.topic}
                        label={t.topic}
                        value={t.score}
                        rightText={`${t.score}%`}
                        color={t.score >= 70 ? '#16a34a' : t.score >= 50 ? '#f59e0b' : '#dc2626'}
                      />
                    ))}
                  </div>
                </div>

                <div className="np-card">
                  <div className="np-card-header">
                    <span className="np-card-title">Weekly Performance Trend</span>
                  </div>
                  <TrendLineChart points={trendPoints} />
                </div>
              </div>

              <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 15.5 }}>Completed Timed Assessments ({practiceHistory.length})</h3>
                {practiceHistory.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
                    No timed Practice &amp; Track assessments completed yet.
                  </p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '8px 10px' }}>Assessment</th>
                          <th style={{ padding: '8px 10px' }}>Portal</th>
                          <th style={{ padding: '8px 10px' }}>Score</th>
                          <th style={{ padding: '8px 10px' }}>Accuracy</th>
                          <th style={{ padding: '8px 10px' }}>Violations</th>
                          <th style={{ padding: '8px 10px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {practiceHistory.map((h, i) => (
                          <tr key={`${h.testId}-${i}`} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '10px', fontWeight: 600 }}>{h.testTitle}</td>
                            <td style={{ padding: '10px' }}>{h.category}</td>
                            <td style={{ padding: '10px' }}>{h.score} / {h.maxMarks} ({h.percentage}%)</td>
                            <td style={{ padding: '10px' }}>{h.accuracy}%</td>
                            <td style={{ padding: '10px' }}>{h.violationCount}</td>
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
            </>
          ) : (
            <div className="np-card">
              <div className="np-card-header">
                <span className="np-card-title">
                  <Users size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Cohort Practice &amp; Inactive Students Tracker ({visibleCohort.length})
                </span>
              </div>
              <table className="pf-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Year</th>
                    <th>Coding Solved</th>
                    <th>Aptitude Avg</th>
                    <th>Weakest CS Topic</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCohort.map((s) => {
                    const entries = Object.entries(s.techStats || {}).sort((a, b) => a[1] - b[1]);
                    const weakest = entries[0];
                    const inactive = (s.lastActiveDaysAgo || 0) >= 3;
                    return (
                      <tr key={s.registerNumber}>
                        <td>
                          <strong>{s.name}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{s.registerNumber}</div>
                        </td>
                        <td>{s.yearLabel}</td>
                        <td>{s.codingStats?.solved || 0} ({s.codingStats?.accuracy || 0}%)</td>
                        <td>{s.aptitudeStats?.avgScore || 0}%</td>
                        <td>
                          {weakest ? (
                            <span className="pf-badge-pill pf-pill-amber">
                              {weakest[0].toUpperCase()} ({weakest[1]}%)
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          {inactive ? (
                            <span className="pf-badge-pill pf-pill-red">
                              <AlertTriangle size={12} /> Inactive {s.lastActiveDaysAgo}d
                            </span>
                          ) : (
                            <span className="pf-badge-pill pf-pill-green">
                              <CheckCircle2 size={12} /> Active
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
