import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  loadExamSession,
  saveExamSession,
  createNewExamSession,
  saveCompletedTestResult,
} from '../../../utils/companyExamStorage';
import ExamHeader from './ExamHeader';
import QuestionPalette from './QuestionPalette';
import QuestionRenderer from './QuestionRenderer';
import ViolationMonitor from './ViolationMonitor';
import SubmitConfirmation from './SubmitConfirmation';
import './CompanyExam.css';

export default function CompanyExamPage({
  test,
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

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isFullscreen, setIsFullscreen] = useState(
    Boolean(document.fullscreenElement)
  );
  const submittedRef = useRef(false);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  // If test is already completed, never allow editing — redirect to results
  useEffect(() => {
    if (session?.status === 'completed' && test) {
      onRedirectToResult?.(test.id);
    }
  }, [session?.status, test, onRedirectToResult]);

  // Persist session changes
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
      setShowSubmitModal(false);

      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }

      const result = saveCompletedTestResult(studentId, test, latestSession, reason);
      onTestCompleted?.(result);
      onRedirectToResult?.(test.id);
    },
    [studentId, test, onTestCompleted, onRedirectToResult]
  );

  if (!test || !session) {
    return (
      <div className="ce-flow-page" style={{ padding: 40, textAlign: 'center' }}>
        <h2>Examination Not Found</h2>
        <button type="button" className="np-btn-primary" onClick={onBackToPrep}>
          Return to Company Prep
        </button>
      </div>
    );
  }

  if (session.status === 'completed') {
    return null;
  }

  const currentIdx = Math.min(
    Math.max(0, session.currentQuestionIndex || 0),
    test.questions.length - 1
  );
  const currentQuestion = test.questions[currentIdx];

  function updateAnswer(value) {
    setSession((prev) => ({
      ...prev,
      answers: {
        ...(prev.answers || {}),
        [currentQuestion.id]: value,
      },
    }));
  }

  function clearResponse() {
    setSession((prev) => {
      const nextAnswers = { ...(prev.answers || {}) };
      delete nextAnswers[currentQuestion.id];
      return { ...prev, answers: nextAnswers };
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
    setSession((prev) => ({
      ...prev,
      currentQuestionIndex: idx,
    }));
  }

  function handleViolation(reason, timestamp) {
    setSession((prev) => {
      const prevViolations = prev.violations || { count: 0, events: [] };
      const next = {
        ...prev,
        violations: {
          count: prevViolations.count + 1,
          events: [...prevViolations.events, { reason, timestamp }],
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

  return (
    <div className="ce-exam-shell">
      <ExamHeader
        test={test}
        endTime={session.endTime}
        isSubmitted={submittedRef.current}
        violationCount={session.violations?.count || 0}
        maxWarnings={test.maxWarnings || 3}
        isOnline={isOnline}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onTimeWarning={(msg) => onNotify?.(msg)}
        onTimeExpired={() => finalizeSubmission('time_expired')}
        onOpenSubmitModal={() => {
          if (onRequestSubmitPage) {
            onRequestSubmitPage(test.id);
          } else {
            setShowSubmitModal(true);
          }
        }}
      />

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
            onNotify?.('Network connection lost. Answers continue to be saved locally.');
          }
        }}
      />

      <div className="ce-exam-workspace">
        <QuestionPalette
          questions={test.questions}
          answers={session.answers || {}}
          markedForReview={session.markedForReview || []}
          currentIndex={currentIdx}
          onSelectQuestion={selectQuestion}
        />

        <QuestionRenderer
          question={currentQuestion}
          questionIndex={currentIdx}
          totalQuestions={test.questions.length}
          answer={(session.answers || {})[currentQuestion.id]}
          isMarkedForReview={(session.markedForReview || []).includes(currentQuestion.id)}
          onChangeAnswer={updateAnswer}
          onToggleReview={toggleMarkForReview}
          onClearResponse={clearResponse}
          onPrevious={() => selectQuestion(Math.max(0, currentIdx - 1))}
          onNext={() => selectQuestion(Math.min(test.questions.length - 1, currentIdx + 1))}
        />
      </div>

      {showSubmitModal && (
        <SubmitConfirmation
          test={test}
          answers={session.answers || {}}
          markedForReview={session.markedForReview || []}
          endTime={session.endTime}
          onContinue={() => setShowSubmitModal(false)}
          onConfirm={() => finalizeSubmission('manual')}
        />
      )}
    </div>
  );
}
