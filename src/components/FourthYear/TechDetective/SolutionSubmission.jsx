import React, { useState } from 'react';
import {
  ArrowLeft,
  Send,
  ShieldCheck,
  FileText,
  Wrench,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function SolutionSubmission({
  caseItem,
  investigatedClueIds = [],
  initialOptionIndex = null,
  initialExplanation = '',
  initialSolution = '',
  onBackToBoard,
  onSubmitSolution,
}) {
  const [selectedOption, setSelectedOption] = useState(
    initialOptionIndex !== null && initialOptionIndex !== undefined
      ? initialOptionIndex
      : null
  );
  const [explanation, setExplanation] = useState(initialExplanation || '');
  const [recommendedSolution, setRecommendedSolution] = useState(initialSolution || '');
  const [errorMsg, setErrorMsg] = useState('');

  if (!caseItem) return null;

  const investigatedSet = new Set(investigatedClueIds);

  function handleSubmit(e) {
    e.preventDefault();
    if (selectedOption === null) {
      setErrorMsg('Please select a root cause option before submitting.');
      return;
    }
    if (explanation.trim().length < 15) {
      setErrorMsg('Please write a brief explanation of your findings (at least 15 characters).');
      return;
    }
    if (recommendedSolution.trim().length < 10) {
      setErrorMsg('Please provide a recommended solution (at least 10 characters).');
      return;
    }
    setErrorMsg('');
    onSubmitSolution({
      selectedOptionIndex: selectedOption,
      explanation: explanation.trim(),
      recommendedSolution: recommendedSolution.trim(),
    });
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="td-btn td-btn-secondary" onClick={onBackToBoard}>
          <ArrowLeft size={15} /> Back to Evidence Board
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="td-badge td-badge-blue">{caseItem.caseNumber}</span>
          <span className="td-badge td-badge-cyan">
            {investigatedClueIds.length} / {caseItem.clues.length} Clues Examined
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(260px, 1fr)', gap: 18, alignItems: 'start' }}>
        {/* Main Submission Form */}
        <form className="td-card" onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <span className="td-badge td-badge-purple" style={{ marginBottom: 8 }}>
              FINAL INVESTIGATION SUBMISSION
            </span>
            <h1 className="td-welcome-title" style={{ fontSize: 22, margin: '4px 0 6px' }}>
              Submit Your Findings — {caseItem.title}
            </h1>
            <p style={{ fontSize: 13.5, color: '#94a3b8', margin: 0 }}>
              Identify the root cause, explain how the evidence supports it, and propose a fix.
            </p>
          </div>

          {/* 1. Root Cause Multiple Choice */}
          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 14,
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: 10,
              }}
            >
              <ShieldCheck size={16} color="#22d3ee" /> 1. Root Cause Identification: {caseItem.question}
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {caseItem.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`td-option-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedOption(idx)}
                  >
                    <span
                      className={`td-badge ${isSelected ? 'td-badge-cyan' : 'td-badge-blue'}`}
                      style={{ minWidth: 26, justifyContent: 'center', marginTop: 2 }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Text-based Explanation */}
          <div style={{ marginBottom: 18 }}>
            <label
              htmlFor="td-explanation-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 14,
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: 8,
              }}
            >
              <FileText size={16} color="#93c5fd" /> 2. Evidence Analysis &amp; Explanation
            </label>
            <textarea
              id="td-explanation-input"
              className="td-textarea"
              rows={4}
              style={{ width: '100%', resize: 'vertical' }}
              placeholder="Explain which clues proved your root cause and rule out other possibilities..."
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </div>

          {/* 3. Recommended Solution */}
          <div style={{ marginBottom: 20 }}>
            <label
              htmlFor="td-solution-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 14,
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: 8,
              }}
            >
              <Wrench size={16} color="#10b981" /> 3. Recommended Solution &amp; Prevention
            </label>
            <textarea
              id="td-solution-input"
              className="td-textarea"
              rows={3}
              style={{ width: '100%', resize: 'vertical' }}
              placeholder="Describe the immediate fix and long-term preventive measure..."
              value={recommendedSolution}
              onChange={(e) => setRecommendedSolution(e.target.value)}
            />
          </div>

          {errorMsg && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 9,
                background: 'rgba(244, 63, 94, 0.16)',
                border: '1px solid rgba(244, 63, 94, 0.4)',
                color: '#fda4af',
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              <AlertCircle size={16} /> {errorMsg}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="td-btn td-btn-secondary" onClick={onBackToBoard}>
              Review Evidence
            </button>
            <button type="submit" className="td-btn td-btn-primary">
              <Send size={15} /> Submit Investigation
            </button>
          </div>
        </form>

        {/* Evidence Checklist Sidebar */}
        <aside className="td-card">
          <h2 className="td-section-title" style={{ fontSize: 15, marginBottom: 10 }}>
            Evidence Checklist
          </h2>
          <p style={{ fontSize: 12.5, color: '#94a3b8', marginBottom: 14 }}>
            Clues examined during this investigation:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {caseItem.clues.map((clue) => {
              const done = investigatedSet.has(clue.id);
              return (
                <div
                  key={clue.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    background: done ? 'rgba(16, 185, 129, 0.1)' : 'rgba(5, 11, 24, 0.7)',
                    border: `1px solid ${done ? 'rgba(16, 185, 129, 0.35)' : 'rgba(56, 189, 248, 0.16)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: '#22d3ee', fontWeight: 700 }}>{clue.code}</div>
                    <div style={{ fontSize: 12.5, color: '#e2e8f0', fontWeight: 600 }}>{clue.title}</div>
                  </div>
                  {done ? (
                    <CheckCircle2 size={16} color="#10b981" />
                  ) : (
                    <span style={{ fontSize: 11, color: '#64748b' }}>Unread</span>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
