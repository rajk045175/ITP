import React from 'react';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { formatDurationHMS, isQuestionAnswered } from '../../../utils/companyExamStorage';

export default function SubmitConfirmation({
  test,
  answers,
  markedForReview,
  endTime,
  onContinue,
  onConfirm,
}) {
  const total = test.questions.length;
  const answered = test.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;
  const unanswered = total - answered;
  const marked = markedForReview.length;
  const remainingSec = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

  return (
    <div className="ce-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="submit-modal-title">
      <div className="ce-modal-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertCircle size={22} color="#2563eb" />
          <h2 id="submit-modal-title" style={{ margin: 0, fontSize: 18 }}>
            Confirm Examination Submission
          </h2>
        </div>

        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Once submitted, your answers are permanently locked and cannot be edited.
        </p>

        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: 10,
            padding: 14,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            fontSize: 13,
          }}
        >
          <div>
            Total Questions: <strong>{total}</strong>
          </div>
          <div>
            Answered: <strong style={{ color: '#15803d' }}>{answered}</strong>
          </div>
          <div>
            Unanswered: <strong style={{ color: unanswered > 0 ? '#b91c1c' : 'inherit' }}>{unanswered}</strong>
          </div>
          <div>
            Marked for Review: <strong style={{ color: '#6d28d9' }}>{marked}</strong>
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={14} color="#2563eb" />
            <span>
              Remaining Time: <strong>{formatDurationHMS(remainingSec)}</strong>
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="np-btn-outline" onClick={onContinue}>
            Continue Test
          </button>
          <button type="button" className="np-btn-primary" onClick={onConfirm}>
            <CheckCircle2 size={14} /> Confirm Submission
          </button>
        </div>
      </div>
    </div>
  );
}
