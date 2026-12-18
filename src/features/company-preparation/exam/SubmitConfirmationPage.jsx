import React, { useEffect, useState, useRef } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Info,
} from 'lucide-react';
import {
  loadExamSession,
  saveCompletedTestResult,
  formatDurationHMS,
  isQuestionAnswered,
} from '../../../utils/companyExamStorage';
import './CompanyExam.css';

export default function SubmitConfirmationPage({
  test,
  studentId,
  onContinueTest,
  onTestCompleted,
  onRedirectToResult,
  onBackToPrep,
}) {
  const [session] = useState(() =>
    test ? loadExamSession(studentId, test.id) : null
  );
  const [remainingSec, setRemainingSec] = useState(() =>
    session?.endTime ? Math.max(0, Math.ceil((session.endTime - Date.now()) / 1000)) : 0
  );
  const submittedRef = useRef(false);

  useEffect(() => {
    if (session?.status === 'completed' && test) {
      onRedirectToResult?.(test.id);
    }
  }, [session?.status, test, onRedirectToResult]);

  useEffect(() => {
    if (!session?.endTime || session.status === 'completed') return;
    const id = setInterval(() => {
      const secs = Math.max(0, Math.ceil((session.endTime - Date.now()) / 1000));
      setRemainingSec(secs);
      if (secs <= 0 && !submittedRef.current && test) {
        submittedRef.current = true;
        const result = saveCompletedTestResult(studentId, test, session, 'time_expired');
        onTestCompleted?.(result);
        onRedirectToResult?.(test.id);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [session, test, studentId, onTestCompleted, onRedirectToResult]);

  if (!test || !session) {
    return (
      <div className="ce-flow-page" style={{ padding: 40, textAlign: 'center' }}>
        <h2>Active Exam Session Not Found</h2>
        <button type="button" className="np-btn-primary" onClick={onBackToPrep}>
          Back to Company Prep
        </button>
      </div>
    );
  }

  if (session.status === 'completed') return null;

  const total = test.questions.length;
  const answers = session.answers || {};
  const answered = test.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;
  const unanswered = total - answered;
  const marked = (session.markedForReview || []).length;

  function handleConfirm() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    const result = saveCompletedTestResult(studentId, test, session, 'manual');
    onTestCompleted?.(result);
    onRedirectToResult?.(test.id);
  }

  return (
    <div className="ce-flow-page">
      <div className="ce-flow-topbar">
        <div>
          <button type="button" className="ce-back-link" onClick={onContinueTest}>
            <ArrowLeft size={14} /> Submit Test
          </button>
          <h1 className="ce-flow-title">
            {test.companyName} • {test.title}
          </h1>
        </div>
        <span className="pf-badge-pill pf-pill-blue">
          Remaining: {formatDurationHMS(remainingSec)}
        </span>
      </div>

      <div style={{ maxWidth: 760, width: '100%', margin: '36px auto', padding: '0 20px' }}>
        <div className="ce-main-card" style={{ alignItems: 'center', textAlign: 'center', padding: 32 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#eff6ff',
              color: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ClipboardCheck size={28} />
          </div>

          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>Confirm Submission</h2>
            <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
              Are you sure you want to submit the test?
            </p>
          </div>

          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
              gap: 10,
              marginTop: 6,
            }}
          >
            <div className="ce-stat-tile" style={{ flexDirection: 'column', gap: 4 }}>
              <span className="ce-stat-tile-label">Total</span>
              <span className="ce-stat-tile-value" style={{ fontSize: 20 }}>{total}</span>
            </div>
            <div className="ce-stat-tile" style={{ flexDirection: 'column', gap: 4, background: '#f0fdf4', borderColor: '#bbf7d0' }}>
              <span className="ce-stat-tile-label" style={{ color: '#15803d' }}>Answered</span>
              <span className="ce-stat-tile-value" style={{ fontSize: 20, color: '#15803d' }}>{answered}</span>
            </div>
            <div className="ce-stat-tile" style={{ flexDirection: 'column', gap: 4, background: '#fef2f2', borderColor: '#fecaca' }}>
              <span className="ce-stat-tile-label" style={{ color: '#b91c1c' }}>Unanswered</span>
              <span className="ce-stat-tile-value" style={{ fontSize: 20, color: '#b91c1c' }}>{unanswered}</span>
            </div>
            <div className="ce-stat-tile" style={{ flexDirection: 'column', gap: 4, background: '#f5f3ff', borderColor: '#ddd6fe' }}>
              <span className="ce-stat-tile-label" style={{ color: '#6d28d9' }}>Marked for Review</span>
              <span className="ce-stat-tile-value" style={{ fontSize: 20, color: '#6d28d9' }}>{marked}</span>
            </div>
            <div className="ce-stat-tile" style={{ flexDirection: 'column', gap: 4 }}>
              <span className="ce-stat-tile-label">Time Remaining</span>
              <span className="ce-stat-tile-value" style={{ fontSize: 16 }}>{formatDurationHMS(remainingSec)}</span>
            </div>
          </div>

          <div
            style={{
              width: '100%',
              background: '#f8fafc',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 13,
              color: 'var(--text-secondary)',
            }}
          >
            <Info size={16} color="#2563eb" />
            <span>Once submitted, you cannot make any changes to your answers.</span>
          </div>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', width: '100%', marginTop: 4, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="np-btn-outline"
              style={{ minWidth: 170, justifyContent: 'center', padding: '10px 20px' }}
              onClick={onContinueTest}
            >
              Continue Test
            </button>
            <button
              type="button"
              className="np-btn-primary"
              style={{ minWidth: 190, justifyContent: 'center', padding: '10px 22px' }}
              onClick={handleConfirm}
            >
              Confirm Submission <CheckCircle2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
