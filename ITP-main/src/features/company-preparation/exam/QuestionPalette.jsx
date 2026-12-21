import React from 'react';
import { isQuestionAnswered } from '../../../utils/companyExamStorage';

export default function QuestionPalette({
  questions = [],
  answers = {},
  markedForReview = [],
  currentIndex = 0,
  onSelectQuestion,
}) {
  let answeredCount = 0;
  let reviewCount = 0;

  const states = questions.map((q) => {
    const answered = isQuestionAnswered(q, answers[q.id]);
    const marked = markedForReview.includes(q.id);
    if (answered) answeredCount += 1;
    if (marked) reviewCount += 1;

    if (answered && marked) return 'answered-review';
    if (answered) return 'answered';
    if (marked) return 'review';
    return 'unanswered';
  });

  const notAnsweredCount = questions.length - answeredCount;

  return (
    <aside className="ce-palette-panel" aria-label="Question Palette">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Question Palette</h3>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
          Total: {questions.length}
        </span>
      </div>

      <div className="ce-palette-legend">
        <div className="ce-legend-row">
          <span className="ce-legend-left">
            <span className="ce-legend-dot" style={{ background: '#22c55e' }} />
            Answered
          </span>
          <strong>{answeredCount}</strong>
        </div>
        <div className="ce-legend-row">
          <span className="ce-legend-left">
            <span className="ce-legend-dot" style={{ background: '#e2e8f0' }} />
            Not Answered
          </span>
          <strong>{notAnsweredCount}</strong>
        </div>
        <div className="ce-legend-row">
          <span className="ce-legend-left">
            <span className="ce-legend-dot" style={{ background: '#7c3aed' }} />
            Marked for Review
          </span>
          <strong>{reviewCount}</strong>
        </div>
        <div className="ce-legend-row">
          <span className="ce-legend-left">
            <span
              className="ce-legend-dot"
              style={{ background: 'linear-gradient(135deg, #22c55e 55%, #7c3aed 55%)' }}
            />
            Answered &amp; Marked
          </span>
          <strong>{states.filter((s) => s === 'answered-review').length}</strong>
        </div>
      </div>

      <div className="ce-palette-grid">
        {questions.map((q, idx) => {
          const st = states[idx];
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              className={`ce-q-num-btn ${st !== 'unanswered' ? st : ''} ${
                isCurrent ? 'current' : ''
              }`}
              onClick={() => onSelectQuestion(idx)}
              aria-label={`Question ${idx + 1}, ${st}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
