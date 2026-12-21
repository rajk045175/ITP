import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Zap,
  Target,
  Clock,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Wrench,
  FileSearch,
} from 'lucide-react';
import { formatDuration } from '../../../utils/techDetectiveStorage';

export default function InvestigationResults({
  caseItem,
  result,
  onRetry,
  onBackToCases,
  onNextCase,
  hasNextCase,
}) {
  if (!caseItem || !result) return null;

  const isCorrect = Boolean(result.isCorrect);
  const helpfulClues = caseItem.clues.filter((c) =>
    (caseItem.helpfulClueIds || []).includes(c.id)
  );
  const correctAnswerText = caseItem.options[caseItem.correctOptionIndex];
  const studentAnswerText =
    caseItem.options[result.selectedOptionIndex] || 'No option selected';

  const feedback = isCorrect
    ? result.attempts === 1
      ? 'Outstanding forensic precision! You isolated the root cause on your very first attempt.'
      : 'Case closed! You refined your hypothesis and pinpointed the underlying failure.'
    : 'Your selected root cause did not match the forensic evidence. Review the clues on the Evidence Board and try again!';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="td-btn td-btn-secondary" onClick={onBackToCases}>
          <ArrowLeft size={15} /> Back to Mystery Cases
        </button>
        <span className="td-badge td-badge-blue">{caseItem.caseNumber}</span>
      </div>

      {/* Verdict Banner */}
      <div
        className="td-card"
        style={{
          marginBottom: 20,
          borderColor: isCorrect
            ? 'rgba(16, 185, 129, 0.5)'
            : 'rgba(244, 63, 94, 0.5)',
          background: isCorrect
            ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(10, 20, 42, 0.92))'
            : 'linear-gradient(135deg, rgba(244, 63, 94, 0.14), rgba(10, 20, 42, 0.92))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            {isCorrect ? (
              <CheckCircle2 size={36} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <XCircle size={36} color="#f43f5e" style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <div>
              <span className={`td-badge ${isCorrect ? 'td-badge-green' : 'td-badge-red'}`}>
                {isCorrect ? 'INVESTIGATION COMPLETED' : 'INCORRECT HYPOTHESIS'}
              </span>
              <h1 className="td-welcome-title" style={{ fontSize: 22, margin: '6px 0 4px' }}>
                {caseItem.caseNumber} – {caseItem.title}
              </h1>
              <p style={{ fontSize: 13.5, color: '#cbd5e1', margin: 0 }}>{feedback}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div className="td-agent-chip">
              <div className="td-agent-chip-label">XP Earned</div>
              <div className="td-agent-chip-val" style={{ color: '#fcd34d' }}>
                <Zap size={14} /> +{result.xpEarned || 0} XP
              </div>
            </div>
            <div className="td-agent-chip">
              <div className="td-agent-chip-label">Accuracy</div>
              <div className="td-agent-chip-val" style={{ color: '#6ee7b7' }}>
                <Target size={14} /> {result.accuracy ?? 0}%
              </div>
            </div>
            <div className="td-agent-chip">
              <div className="td-agent-chip-label">Time Taken</div>
              <div className="td-agent-chip-val" style={{ color: '#93c5fd' }}>
                <Clock size={14} /> {formatDuration(result.timeTakenSec)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 20 }}>
        <div className="td-card">
          <h2 className="td-section-title" style={{ fontSize: 15, marginBottom: 10 }}>
            <Lightbulb size={16} color="#22d3ee" /> Root Cause Breakdown
          </h2>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 4 }}>Your Selection:</div>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 9,
                fontSize: 13,
                background: isCorrect ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)',
                border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)'}`,
                color: '#f1f5f9',
              }}
            >
              {studentAnswerText}
            </div>
          </div>

          {isCorrect && (
            <>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11.5, color: '#6ee7b7', fontWeight: 700, marginBottom: 4 }}>
                  Verified Root Cause:
                </div>
                <div style={{ fontSize: 13.5, color: '#e2e8f0', lineHeight: 1.55 }}>
                  {correctAnswerText}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: '#93c5fd', fontWeight: 700, marginBottom: 4 }}>
                  Technical Explanation:
                </div>
                <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.55, margin: 0 }}>
                  {caseItem.explanation}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="td-card">
          <h2 className="td-section-title" style={{ fontSize: 15, marginBottom: 10 }}>
            <Wrench size={16} color="#10b981" /> Recommended Solution
          </h2>
          {isCorrect ? (
            <p style={{ fontSize: 13.5, color: '#e2e8f0', lineHeight: 1.6, marginBottom: 16 }}>
              {caseItem.recommendedSolution}
            </p>
          ) : (
            <p style={{ fontSize: 13.5, color: '#94a3b8', lineHeight: 1.6, marginBottom: 16 }}>
              The official remediation report unlocks once you identify the correct root cause. Re-examine the clues and submit another hypothesis!
            </p>
          )}

          <h3 style={{ fontSize: 13.5, fontWeight: 700, color: '#ffffff', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FileSearch size={15} color="#a855f7" /> Key Clues for This Case
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {helpfulClues.map((clue) => (
              <div
                key={clue.id}
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: 'rgba(5, 11, 24, 0.72)',
                  border: '1px solid rgba(56, 189, 248, 0.18)',
                  fontSize: 12.5,
                  color: '#cbd5e1',
                }}
              >
                <strong style={{ color: '#22d3ee' }}>{clue.code} – {clue.title}:</strong> {clue.summary}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        {!isCorrect && (
          <button type="button" className="td-btn td-btn-primary" onClick={onRetry}>
            <RotateCcw size={15} /> Review Evidence &amp; Retry
          </button>
        )}
        {isCorrect && hasNextCase && (
          <button type="button" className="td-btn td-btn-primary" onClick={onNextCase}>
            Next Mystery Case <ArrowRight size={15} />
          </button>
        )}
        <button type="button" className="td-btn td-btn-secondary" onClick={onBackToCases}>
          All Mystery Cases
        </button>
      </div>
    </div>
  );
}
