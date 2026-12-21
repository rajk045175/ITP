import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  ShieldAlert,
  RotateCcw,
  Award,
  Target,
} from 'lucide-react';
import { formatDurationHMS } from '../../../utils/companyExamStorage';
import PerformanceAnalysis from './PerformanceAnalysis';
import './CompanyExam.css';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function TestResult({
  test,
  result,
  backLabel = 'Back to Company Prep',
  onBackToPrep,
  onRetakeTest,
  onViewQuestionReview,
}) {
  if (!result) {
    return (
      <div className="ce-result-page">
        <div className="ce-result-container">
          <div className="np-card" style={{ padding: 28, textAlign: 'center' }}>
            <h2>No Result Found</h2>
            <p style={{ color: 'var(--text-muted)' }}>
              This test has not been submitted yet.
            </p>
            <button type="button" className="np-btn-primary" onClick={onBackToPrep}>
              Back to Company Prep
            </button>
          </div>
        </div>
      </div>
    );
  }

  const reasonLabel =
    result.submissionReason === 'time_expired'
      ? 'Auto-submitted (Time Expired)'
      : result.submissionReason === 'max_violations'
      ? 'Auto-submitted (Max Tab-Switch Violations)'
      : 'Submitted Manually';

  return (
    <div className="ce-result-page">
      <div className="ce-result-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <button type="button" className="ce-back-link" onClick={onBackToPrep}>
            <ArrowLeft size={15} /> {backLabel}
          </button>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {test?.allowRetake && (
              <button type="button" className="np-btn-outline" onClick={onRetakeTest}>
                <RotateCcw size={14} /> Retake Test
              </button>
            )}
            {onViewQuestionReview && (
              <button type="button" className="np-btn-primary" onClick={onViewQuestionReview}>
                View Question Review <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Hero Summary */}
        <div className="ce-result-hero">
          <div>
            <div style={{ fontSize: 12.5, opacity: 0.85, marginBottom: 4 }}>
              {result.companyName} Company Prep • {result.category}
            </div>
            <h1 style={{ margin: 0, fontSize: 22, fontFamily: 'var(--font-display)' }}>
              {result.testTitle}
            </h1>
            <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 6 }}>{reasonLabel}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>
                {result.percentage}%
              </div>
              <div style={{ fontSize: 12.5, opacity: 0.9, marginTop: 4 }}>
                Score: {result.score} / {result.maxMarks}
              </div>
            </div>
            <span
              className={`pf-badge-pill ${
                result.passed ? 'pf-pill-green' : 'pf-pill-red'
              }`}
              style={{ fontSize: 14, padding: '8px 16px' }}
            >
              {result.passed ? 'PASSED' : 'NEEDS IMPROVEMENT'}
            </span>
          </div>
        </div>

        {/* Metric Strip */}
        <div className="pf-grid-4">
          <div className="np-card pf-stat-card">
            <div className="pf-stat-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="pf-stat-label">Correct Answers</div>
              <div className="pf-stat-value">{result.correctCount}</div>
              <div className="pf-stat-sub">of {result.totalQuestions} questions</div>
            </div>
          </div>

          <div className="np-card pf-stat-card">
            <div className="pf-stat-icon" style={{ background: '#fee2e2', color: '#b91c1c' }}>
              <XCircle size={20} />
            </div>
            <div>
              <div className="pf-stat-label">Incorrect / Unanswered</div>
              <div className="pf-stat-value">
                {result.incorrectCount} / {result.unansweredCount}
              </div>
              <div className="pf-stat-sub">Wrong / Skipped</div>
            </div>
          </div>

          <div className="np-card pf-stat-card">
            <div className="pf-stat-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
              <Target size={20} />
            </div>
            <div>
              <div className="pf-stat-label">Accuracy</div>
              <div className="pf-stat-value">{result.accuracy}%</div>
              <div className="pf-stat-sub">Attempted precision</div>
            </div>
          </div>

          <div className="np-card pf-stat-card">
            <div
              className="pf-stat-icon"
              style={{
                background: result.violationCount > 0 ? '#fef3c7' : '#f3e8ff',
                color: result.violationCount > 0 ? '#b45309' : '#7c3aed',
              }}
            >
              {result.violationCount > 0 ? <ShieldAlert size={20} /> : <Clock size={20} />}
            </div>
            <div>
              <div className="pf-stat-label">Time &amp; Violations</div>
              <div className="pf-stat-value" style={{ fontSize: 18 }}>
                {formatDurationHMS(result.timeTakenSeconds)}
              </div>
              <div className="pf-stat-sub">
                {result.violationCount} violation{result.violationCount === 1 ? '' : 's'}
              </div>
            </div>
          </div>
        </div>

        {/* Topic-Wise Analysis */}
        <PerformanceAnalysis result={result} />

        {/* Question-by-Question Review */}
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} color="#2563eb" />
            <h3 style={{ margin: 0, fontSize: 16 }}>Question-by-Question Review &amp; Explanations</h3>
          </div>

          {(result.questionReviews || []).map((item, idx) => {
            const q = item.question;
            const isCorrect = item.status === 'correct';
            const isUnanswered = item.status === 'unanswered';
            return (
              <div
                key={q.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderLeft: `4px solid ${
                    isCorrect ? '#22c55e' : isUnanswered ? '#94a3b8' : '#ef4444'
                  }`,
                  borderRadius: 10,
                  padding: 16,
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <strong style={{ fontSize: 14 }}>
                    Q{idx + 1}. {q.topic || q.category}
                  </strong>
                  <span
                    className={`pf-badge-pill ${
                      isCorrect
                        ? 'pf-pill-green'
                        : isUnanswered
                        ? 'pf-pill-gray'
                        : 'pf-pill-red'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={12} /> Correct (+{item.earned})
                      </>
                    ) : isUnanswered ? (
                      <>
                        <MinusCircle size={12} /> Unanswered (0)
                      </>
                    ) : (
                      <>
                        <XCircle size={12} /> Incorrect ({item.earned})
                      </>
                    )}
                  </span>
                </div>

                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{q.question}</div>

                {q.type !== 'coding' && Array.isArray(q.options) && (
                  <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div>
                      <strong>Your Answer:</strong>{' '}
                      {isUnanswered
                        ? 'Not Answered'
                        : Array.isArray(item.userAnswer)
                        ? item.userAnswer.map((i) => `${OPTION_LETTERS[i]}. ${q.options[i]}`).join(', ')
                        : `${OPTION_LETTERS[item.userAnswer]}. ${q.options[item.userAnswer]}`}
                    </div>
                    <div style={{ color: '#15803d' }}>
                      <strong>Correct Answer:</strong>{' '}
                      {Array.isArray(q.correctAnswers)
                        ? q.correctAnswers.map((i) => `${OPTION_LETTERS[i]}. ${q.options[i]}`).join(', ')
                        : `${OPTION_LETTERS[q.correctAnswer]}. ${q.options[q.correctAnswer]}`}
                    </div>
                  </div>
                )}

                {q.type === 'coding' && item.codingEval && (
                  <div style={{ fontSize: 13 }}>
                    <strong>Sample Test Cases Passed:</strong>{' '}
                    {item.codingEval.passed} / {item.codingEval.total}
                  </div>
                )}

                {q.explanation && (
                  <div
                    style={{
                      fontSize: 12.5,
                      color: 'var(--text-secondary)',
                      background: '#ffffff',
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-light)',
                    }}
                  >
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
