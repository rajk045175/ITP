import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ChevronRight,
} from 'lucide-react';
import './CompanyExam.css';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuestionReviewPage({
  result,
  onBackToResult,
  onBackToPrep,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'correct' | 'incorrect' | 'unanswered'
  const [selectedIdx, setSelectedIdx] = useState(0);

  const reviews = result?.questionReviews || [];

  const counts = useMemo(() => {
    const correct = reviews.filter((r) => r.status === 'correct').length;
    const unanswered = reviews.filter((r) => r.status === 'unanswered').length;
    const incorrect = reviews.length - correct - unanswered;
    return { all: reviews.length, correct, incorrect, unanswered };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews
      .map((r, originalIndex) => ({ ...r, originalIndex }))
      .filter((r) => {
        if (filter === 'all') return true;
        if (filter === 'correct') return r.status === 'correct';
        if (filter === 'unanswered') return r.status === 'unanswered';
        return r.status === 'incorrect' || r.status === 'partial';
      });
  }, [reviews, filter]);

  const activeItem = filteredReviews[selectedIdx] || filteredReviews[0] || null;

  if (!result) {
    return (
      <div className="ce-result-page">
        <div className="ce-result-container">
          <div className="np-card" style={{ padding: 28, textAlign: 'center' }}>
            <h2>No Review Available</h2>
            <button type="button" className="np-btn-primary" onClick={onBackToPrep}>
              Back to Company Prep
            </button>
          </div>
        </div>
      </div>
    );
  }

  function handleFilterChange(nextFilter) {
    setFilter(nextFilter);
    setSelectedIdx(0);
  }

  return (
    <div className="ce-flow-page">
      <div className="ce-flow-topbar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-muted)' }}>
            <button type="button" className="ce-back-link" style={{ padding: 0 }} onClick={onBackToResult}>
              <ArrowLeft size={13} /> Test Result
            </button>
            <ChevronRight size={13} />
            <span>Question Review</span>
          </div>
          <h1 className="ce-flow-title">
            {result.companyName} • {result.testTitle}
          </h1>
        </div>
        <button type="button" className="np-btn-outline" onClick={onBackToResult}>
          <ArrowLeft size={14} /> Back to Result
        </button>
      </div>

      <div style={{ maxWidth: 1180, width: '100%', margin: '20px auto', padding: '0 20px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Filter Tabs */}
        <div className="np-card" style={{ padding: '10px 14px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'correct', label: `Correct (${counts.correct})` },
            { id: 'incorrect', label: `Incorrect (${counts.incorrect})` },
            { id: 'unanswered', label: `Unanswered (${counts.unanswered})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`pf-tab-btn ${filter === tab.id ? 'active' : ''}`}
              onClick={() => handleFilterChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredReviews.length === 0 ? (
          <div className="np-card" style={{ padding: 28, textAlign: 'center' }}>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              No questions in this filter category.
            </p>
          </div>
        ) : (
          <div className="ce-flow-body" style={{ margin: 0, padding: 0, maxWidth: '100%' }}>
            {/* Left Question List */}
            <aside className="ce-stepper-card" style={{ maxHeight: 540, overflowY: 'auto' }}>
              {filteredReviews.map((item, idx) => {
                const isActive = idx === selectedIdx || (!filteredReviews[selectedIdx] && idx === 0);
                const isCorrect = item.status === 'correct';
                const isUnanswered = item.status === 'unanswered';
                return (
                  <button
                    key={item.question.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 12px',
                      borderRadius: 8,
                      border: isActive ? '1.5px solid #2563eb' : '1px solid var(--border-light)',
                      background: isActive ? '#eff6ff' : '#ffffff',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: 13,
                      color: isActive ? '#1d4ed8' : 'var(--text-primary)',
                    }}
                  >
                    <span>Q{item.originalIndex + 1}</span>
                    {isCorrect ? (
                      <CheckCircle2 size={16} color="#16a34a" />
                    ) : isUnanswered ? (
                      <MinusCircle size={16} color="#94a3b8" />
                    ) : (
                      <XCircle size={16} color="#dc2626" />
                    )}
                  </button>
                );
              })}
            </aside>

            {/* Right Question Detail */}
            {activeItem && (
              <main className="ce-main-card">
                <div className="ce-question-meta">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong style={{ fontSize: 16 }}>
                      Question {activeItem.originalIndex + 1}
                    </strong>
                    <span className="pf-badge-pill pf-pill-purple">
                      {activeItem.question.topic || activeItem.question.category}
                    </span>
                  </div>
                  <span
                    className={`pf-badge-pill ${
                      activeItem.status === 'correct'
                        ? 'pf-pill-green'
                        : activeItem.status === 'unanswered'
                        ? 'pf-pill-gray'
                        : 'pf-pill-red'
                    }`}
                  >
                    {activeItem.status === 'correct'
                      ? `Correct (+${activeItem.earned})`
                      : activeItem.status === 'unanswered'
                      ? 'Unanswered (0)'
                      : `Incorrect (${activeItem.earned})`}
                  </span>
                </div>

                <div className="ce-question-stem">{activeItem.question.question}</div>

                {activeItem.question.codeSnippet && (
                  <pre className="ce-code-block">
                    <code>{activeItem.question.codeSnippet}</code>
                  </pre>
                )}

                {activeItem.question.type !== 'coding' &&
                  Array.isArray(activeItem.question.options) && (
                    <div className="ce-options-list">
                      {activeItem.question.options.map((opt, oIdx) => {
                        const isCorrectOpt = Array.isArray(activeItem.question.correctAnswers)
                          ? activeItem.question.correctAnswers.includes(oIdx)
                          : activeItem.question.correctAnswer === oIdx;
                        const isUserOpt = Array.isArray(activeItem.userAnswer)
                          ? activeItem.userAnswer.includes(oIdx)
                          : activeItem.userAnswer === oIdx;

                        let borderColor = 'var(--border-color)';
                        let bg = '#ffffff';
                        if (isCorrectOpt) {
                          borderColor = '#22c55e';
                          bg = '#f0fdf4';
                        } else if (isUserOpt && !isCorrectOpt) {
                          borderColor = '#ef4444';
                          bg = '#fef2f2';
                        }

                        return (
                          <div
                            key={oIdx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 10,
                              padding: '12px 14px',
                              borderRadius: 10,
                              border: `1.5px solid ${borderColor}`,
                              background: bg,
                              fontSize: 14,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <strong style={{ minWidth: 20 }}>{OPTION_LETTERS[oIdx]}.</strong>
                              <span>{opt}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
                              {isUserOpt && (
                                <span style={{ color: isCorrectOpt ? '#15803d' : '#b91c1c' }}>
                                  Your Answer
                                </span>
                              )}
                              {isCorrectOpt && <CheckCircle2 size={16} color="#16a34a" />}
                              {isUserOpt && !isCorrectOpt && <XCircle size={16} color="#dc2626" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                {activeItem.question.type === 'interview' && (
                  <div style={{ fontSize: 13.5, background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)' }}>
                    <strong>Your Response:</strong>
                    <p style={{ margin: '6px 0 0', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
                      {activeItem.userAnswer || 'No response submitted.'}
                    </p>
                  </div>
                )}

                {activeItem.question.type === 'coding' && activeItem.codingEval && (
                  <div style={{ fontSize: 13.5, background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)' }}>
                    <strong>Sample Test Cases Passed:</strong>{' '}
                    {activeItem.codingEval.passed} / {activeItem.codingEval.total}
                  </div>
                )}

                {activeItem.question.explanation && (
                  <div
                    style={{
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: 10,
                      padding: 14,
                      fontSize: 13.5,
                      color: '#1e3a8a',
                    }}
                  >
                    <strong>Explanation:</strong> {activeItem.question.explanation}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border-light)' }}>
                  <button
                    type="button"
                    className="np-btn-outline"
                    disabled={selectedIdx === 0}
                    onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
                    style={{ opacity: selectedIdx === 0 ? 0.5 : 1 }}
                  >
                    <ArrowLeft size={14} /> Previous
                  </button>
                  <button
                    type="button"
                    className="np-btn-primary"
                    disabled={selectedIdx >= filteredReviews.length - 1}
                    onClick={() =>
                      setSelectedIdx((i) => Math.min(filteredReviews.length - 1, i + 1))
                    }
                    style={{ opacity: selectedIdx >= filteredReviews.length - 1 ? 0.5 : 1 }}
                  >
                    Next <ArrowRight size={14} />
                  </button>
                </div>
              </main>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
