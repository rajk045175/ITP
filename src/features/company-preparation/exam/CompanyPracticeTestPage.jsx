import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronRight,
  Lock,
  AlertTriangle,
  Send,
  X,
  Clock,
  Maximize2,
  Minimize2,
  ShieldCheck,
  CheckCircle2,
  BarChart2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  loadExamSession,
  saveExamSession,
  createNewExamSession,
  saveCompletedTestResult,
  isQuestionAnswered,
  formatDurationHMS,
} from '../../../utils/companyExamStorage';
import QuestionPalette from './QuestionPalette';
import QuestionRenderer from './QuestionRenderer';
import ViolationMonitor from './ViolationMonitor';
import './CompanyExam.css';
import './CompanyPracticeTest.css';

export default function CompanyPracticeTestPage({
  test,
  company,
  studentId,
  onTestCompleted,
  onRequestSubmitPage,
  onRedirectToResult,
  onBackToPrep,
  onNotify,
}) {
  const [session, setSession] = useState(() => {
    if (!test) return null;
    const existing = loadExamSession(studentId, test.id);
    if (existing?.status === 'completed') return existing;
    if (existing?.status === 'in_progress') return existing;
    return createNewExamSession(studentId, test);
  });

  const [showNotice, setShowNotice] = useState(true);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isFullscreen, setIsFullscreen] = useState(
    Boolean(document.fullscreenElement)
  );
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    session?.endTime ? Math.max(0, Math.ceil((session.endTime - Date.now()) / 1000)) : 0
  );

  const submittedRef = useRef(false);
  const sessionRef = useRef(session);
  sessionRef.current = session;
  const warnedThresholdsRef = useRef(new Set());

  // Never allow completed practice test to be reopened/edited
  useEffect(() => {
    if (session?.status === 'completed' && test) {
      onRedirectToResult?.(test.id);
    }
  }, [session?.status, test, onRedirectToResult]);

  // Autosave session changes
  useEffect(() => {
    if (test && session && session.status === 'in_progress') {
      saveExamSession(studentId, test.id, session);
    }
  }, [studentId, test, session]);

  const finalizeSubmission = useCallback(
    (reason = 'manual') => {
      const latestSession = sessionRef.current;
      if (submittedRef.current || !test || !latestSession) return;
      submittedRef.current = true;

      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }

      const result = saveCompletedTestResult(studentId, test, latestSession, reason);
      onTestCompleted?.(result);
      onRedirectToResult?.(test.id);
    },
    [studentId, test, onTestCompleted, onRedirectToResult]
  );

  // Real countdown timer with 10m / 5m / 1m / 10s alerts
  useEffect(() => {
    if (!session?.endTime || session.status === 'completed' || submittedRef.current) return;

    function tick() {
      const secs = Math.max(0, Math.ceil((session.endTime - Date.now()) / 1000));
      setRemainingSeconds(secs);

      const thresholds = [
        { sec: 600, msg: '10 minutes remaining in the practice test.' },
        { sec: 300, msg: '5 minutes remaining! Please review your answers.' },
        { sec: 60, msg: '1 minute remaining! Prepare to submit.' },
      ];
      for (const t of thresholds) {
        if (secs <= t.sec && secs > t.sec - 5 && !warnedThresholdsRef.current.has(t.sec)) {
          warnedThresholdsRef.current.add(t.sec);
          onNotify?.(t.msg);
        }
      }

      if (secs <= 0 && !submittedRef.current) {
        finalizeSubmission('time_expired');
      }
    }

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session?.endTime, session?.status, finalizeSubmission, onNotify]);

  if (!test || !session) {
    return (
      <div className="ce-flow-page" style={{ padding: 40, textAlign: 'center' }}>
        <h2>Practice Test Not Found</h2>
        <button type="button" className="np-btn-primary" onClick={onBackToPrep}>
          Back to Company Prep
        </button>
      </div>
    );
  }

  if (session.status === 'completed') return null;

  const currentIdx = Math.min(
    Math.max(0, session.currentQuestionIndex || 0),
    test.questions.length - 1
  );
  const currentQuestion = test.questions[currentIdx];

  const answers = session.answers || {};
  const markedForReview = session.markedForReview || [];
  const answeredCount = test.questions.filter((q) =>
    isQuestionAnswered(q, answers[q.id])
  ).length;
  const unansweredCount = test.questions.length - answeredCount;
  const completionPct =
    test.questions.length > 0
      ? Math.round((answeredCount / test.questions.length) * 100)
      : 0;

  function updateAnswer(value) {
    setSession((prev) => ({
      ...prev,
      answers: { ...(prev.answers || {}), [currentQuestion.id]: value },
    }));
  }

  function clearResponse() {
    setSession((prev) => {
      const next = { ...(prev.answers || {}) };
      delete next[currentQuestion.id];
      return { ...prev, answers: next };
    });
  }

  function toggleMarkForReview() {
    setSession((prev) => {
      const list = prev.markedForReview || [];
      const exists = list.includes(currentQuestion.id);
      return {
        ...prev,
        markedForReview: exists
          ? list.filter((id) => id !== currentQuestion.id)
          : [...list, currentQuestion.id],
      };
    });
  }

  function selectQuestion(idx) {
    setSession((prev) => ({ ...prev, currentQuestionIndex: idx }));
  }

  function handleViolation(reason, timestamp) {
    setSession((prev) => {
      const prevV = prev.violations || { count: 0, events: [] };
      const next = {
        ...prev,
        violations: {
          count: prevV.count + 1,
          events: [...prevV.events, { reason, timestamp }],
        },
      };
      sessionRef.current = next;
      saveExamSession(studentId, test.id, next);
      return next;
    });
  }

  function handleToggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  const timerClass =
    remainingSeconds <= 60
      ? 'cpt-timer-clock critical'
      : remainingSeconds <= 300
      ? 'cpt-timer-clock warn'
      : 'cpt-timer-clock';

  return (
    <div className="cpt-shell">
      {/* Top Page Header */}
      <header className="cpt-topbar">
        <div className="cpt-breadcrumb">
          <span>Company Prep</span>
          <ChevronRight size={13} />
          <span>{test.companyName}</span>
          <ChevronRight size={13} />
          <strong>Practice Test – {test.category}</strong>
        </div>

        <div className="cpt-header-row">
          <div className="cpt-header-left">
            <div
              className="cpt-company-badge"
              style={{ background: company?.color || '#2563eb' }}
            >
              {company?.initials || test.companyName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="cpt-header-title">{test.title}</h1>
              <div className="cpt-header-sub">
                {test.testType || 'Practice Test'} • {test.questions.length} Question
                {test.questions.length === 1 ? '' : 's'} • {test.durationMinutes} Minutes • +
                {test.xpReward || 25} XP
              </div>
            </div>
          </div>

          <div className="cpt-header-actions">
            <span className="pf-badge-pill pf-pill-green">
              <Lock size={12} /> Monitored Test
            </span>
            <span
              className={`pf-badge-pill ${
                (session.violations?.count || 0) > 0 ? 'pf-pill-red' : 'pf-pill-amber'
              }`}
            >
              <AlertTriangle size={12} /> Tab Switch Warning:{' '}
              {session.violations?.count || 0} / {test.maxWarnings || 3}
            </span>
            <button
              type="button"
              className="ce-submit-btn"
              onClick={() => onRequestSubmitPage?.(test.id)}
            >
              <Send size={13} /> Submit Test
            </button>
          </div>
        </div>
      </header>

      {/* Monitored Notice Banner */}
      {showNotice && (
        <div className="cpt-notice-bar" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} color="#b45309" />
            <span>
              This is a monitored practice test. Tab switching, opening other applications, or
              leaving the test window will be counted as a violation.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowNotice(false)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#854d0e' }}
            aria-label="Dismiss notice"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Centralized Violation Monitor */}
      <ViolationMonitor
        active={!submittedRef.current}
        maxWarnings={test.maxWarnings || 3}
        violationCount={session.violations?.count || 0}
        inactivityTimeoutSeconds={test.inactivityTimeoutSeconds || 120}
        onViolation={handleViolation}
        onMaxViolationsReached={() => finalizeSubmission('max_violations')}
        onFullscreenChange={setIsFullscreen}
        onConnectivityChange={(online) => {
          setIsOnline(online);
          if (!online) {
            onNotify?.('Network disconnected. Your answers continue to autosave locally.');
          }
        }}
      />

      {remainingSeconds > 0 && remainingSeconds <= 10 && !submittedRef.current && (
        <div className="ce-countdown-overlay" role="alert">
          Final Countdown: Auto-submitting in {remainingSeconds}s
        </div>
      )}

      {/* Three-Column Examination Layout */}
      <div className="cpt-grid-3col">
        {/* LEFT – Question Palette */}
        <QuestionPalette
          questions={test.questions}
          answers={answers}
          markedForReview={markedForReview}
          currentIndex={currentIdx}
          onSelectQuestion={selectQuestion}
        />

        {/* CENTER – Question Workspace */}
        <QuestionRenderer
          question={currentQuestion}
          questionIndex={currentIdx}
          totalQuestions={test.questions.length}
          answer={answers[currentQuestion.id]}
          isMarkedForReview={markedForReview.includes(currentQuestion.id)}
          onChangeAnswer={updateAnswer}
          onToggleReview={toggleMarkForReview}
          onClearResponse={clearResponse}
          onPrevious={() => selectQuestion(Math.max(0, currentIdx - 1))}
          onNext={() =>
            selectQuestion(Math.min(test.questions.length - 1, currentIdx + 1))
          }
        />

        {/* RIGHT – Examination Information */}
        <aside className="cpt-right-col" aria-label="Examination Information">
          {/* Timer Card */}
          <div className="cpt-info-card">
            <div className="cpt-timer-display">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    background: '#eff6ff',
                    color: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Clock size={18} />
                </div>
                <div>
                  <div className={timerClass}>{formatDurationHMS(remainingSeconds)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Total Time: {test.durationMinutes} Minutes
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="np-btn-outline"
                style={{ padding: '6px 8px' }}
                onClick={handleToggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              >
                {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            </div>
          </div>

          {/* Active Restrictions Card */}
          <div className="cpt-info-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={16} color="#2563eb" />
              <strong style={{ fontSize: 13.5 }}>
                Test Restrictions <span style={{ color: '#16a34a' }}>(Active)</span>
              </strong>
            </div>
            <ul className="cpt-restriction-list">
              <li>
                <CheckCircle2 size={14} color="#16a34a" />
                <span>Tab switching is monitored</span>
              </li>
              <li>
                <CheckCircle2 size={14} color="#16a34a" />
                <span>Copy &amp; paste is disabled</span>
              </li>
              <li>
                <CheckCircle2 size={14} color="#16a34a" />
                <span>Right click is disabled</span>
              </li>
              <li>
                <CheckCircle2 size={14} color="#16a34a" />
                <span>Multiple windows are monitored</span>
              </li>
              <li>
                <CheckCircle2 size={14} color="#16a34a" />
                <span>Answers autosave locally</span>
              </li>
            </ul>
          </div>

          {/* Test Progress & Connection Card */}
          <div className="cpt-info-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <BarChart2 size={16} color="#2563eb" />
                <strong style={{ fontSize: 13.5 }}>Test Progress</strong>
              </div>
              <span className={`ce-conn-pill ${isOnline ? 'online' : 'offline'}`}>
                {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>

            <div className="cpt-progress-row">
              <span>Questions</span>
              <strong>{test.questions.length}</strong>
            </div>
            <div className="cpt-progress-row">
              <span>Answered</span>
              <span className="pf-badge-pill pf-pill-green">{answeredCount}</span>
            </div>
            <div className="cpt-progress-row">
              <span>Not Answered</span>
              <span className="pf-badge-pill pf-pill-gray">{unansweredCount}</span>
            </div>
            <div className="cpt-progress-row">
              <span>Marked for Review</span>
              <span className="pf-badge-pill pf-pill-purple">{markedForReview.length}</span>
            </div>

            <div style={{ marginTop: 4 }}>
              <div className="cpt-progress-row" style={{ marginBottom: 5 }}>
                <span>Completion</span>
                <strong>{completionPct}%</strong>
              </div>
              <div
                style={{
                  height: 7,
                  borderRadius: 999,
                  background: '#e2e8f0',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${completionPct}%`,
                    height: '100%',
                    background: '#2563eb',
                    borderRadius: 999,
                    transition: 'width 0.2s ease',
                  }}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
