import React, { useState } from 'react';
import {
  Bookmark,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Play,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { evaluateCodingSubmission } from '../../../utils/companyExamStorage';
import { runJavaScriptCode, runPythonCode } from '../../../utils/codeRunner';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function QuestionRenderer({
  question,
  questionIndex,
  totalQuestions,
  answer,
  isMarkedForReview,
  onChangeAnswer,
  onToggleReview,
  onClearResponse,
  onPrevious,
  onNext,
}) {
  const [testRunResult, setTestRunResult] = useState(null);
  const [codingTab, setCodingTab] = useState('cases'); // 'cases' | 'custom'
  const [customInput, setCustomInput] = useState('');
  const [customOutput, setCustomOutput] = useState(null);

  if (!question) return null;

  const isMulti = question.type === 'multi-select';
  const isCoding = question.type === 'coding';
  const isInterview = question.type === 'interview';
  const selectedArray = Array.isArray(answer) ? answer : [];

  const codingLang = answer?.language || question.supportedLanguages?.[0] || 'javascript';
  const codingCode =
    answer?.code !== undefined
      ? answer.code
      : question.starterCode?.[codingLang] || '';

  function handleMultiToggle(optIdx) {
    const exists = selectedArray.includes(optIdx);
    const next = exists
      ? selectedArray.filter((i) => i !== optIdx)
      : [...selectedArray, optIdx];
    onChangeAnswer(next);
  }

  function handleLanguageChange(nextLang) {
    const starter = question.starterCode?.[nextLang] || '';
    onChangeAnswer({
      language: nextLang,
      code: starter,
    });
    setTestRunResult(null);
  }

  function handleCodeChange(nextCode) {
    onChangeAnswer({
      language: codingLang,
      code: nextCode,
    });
  }

  function handleRunSampleTests() {
    if (codingTab === 'custom') {
      if (codingLang === 'javascript') {
        const res = runJavaScriptCode(codingCode, customInput);
        setCustomOutput({
          status: res.status,
          text: (res.outputLines || []).join('\n'),
          elapsedMs: res.elapsedMs,
        });
      } else if (codingLang === 'python') {
        const res = runPythonCode(codingCode, customInput);
        setCustomOutput({
          status: res.status,
          text: (res.outputLines || []).join('\n'),
          elapsedMs: res.elapsedMs,
        });
      } else {
        setCustomOutput({
          status: 'success',
          text: `Simulated ${codingLang.toUpperCase()} execution completed for custom input.`,
          elapsedMs: '1.20',
        });
      }
      return;
    }

    const evalRes = evaluateCodingSubmission(question, {
      language: codingLang,
      code: codingCode,
    });
    setTestRunResult(evalRes);
  }

  function handleResetCoding() {
    onChangeAnswer({
      language: codingLang,
      code: question.starterCode?.[codingLang] || '',
    });
    setTestRunResult(null);
    setCustomOutput(null);
  }

  return (
    <section className="ce-question-panel" aria-label="Question Workspace">
      <div className="ce-question-scroll">
        <div className="ce-question-meta">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <strong style={{ fontSize: 15 }}>
              Question {questionIndex + 1} of {totalQuestions}
            </strong>
            <span className="pf-badge-pill pf-pill-gray">
              {question.marks || 1} Mark{(question.marks || 1) > 1 ? 's' : ''}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="pf-badge-pill pf-pill-purple">
              {question.category || question.topic}
            </span>
            {question.difficulty && (
              <span
                className={`pf-badge-pill ${
                  question.difficulty === 'Easy'
                    ? 'pf-pill-green'
                    : question.difficulty === 'Medium'
                    ? 'pf-pill-amber'
                    : 'pf-pill-red'
                }`}
              >
                {question.difficulty}
              </span>
            )}
            {isMulti && (
              <span className="pf-badge-pill pf-pill-blue">Multiple Select</span>
            )}
          </div>
        </div>

        <div className="ce-question-stem">{question.question}</div>

        {question.codeSnippet && (
          <pre className="ce-code-block">
            <code>{question.codeSnippet}</code>
          </pre>
        )}

        {/* Objective Options (MCQ / Code Output / Multi-Select) */}
        {!isCoding && !isInterview && Array.isArray(question.options) && (
          <div className="ce-options-list">
            {question.options.map((opt, idx) => {
              const selected = isMulti
                ? selectedArray.includes(idx)
                : answer === idx;

              return (
                <label
                  key={idx}
                  className={`ce-option-row ${selected ? 'selected' : ''}`}
                >
                  <input
                    type={isMulti ? 'checkbox' : 'radio'}
                    name={`q-${question.id}`}
                    checked={selected}
                    onChange={() =>
                      isMulti ? handleMultiToggle(idx) : onChangeAnswer(idx)
                    }
                    style={{ accentColor: '#2563eb', width: 16, height: 16 }}
                  />
                  <span style={{ fontWeight: 700, minWidth: 20 }}>
                    {OPTION_LETTERS[idx]}.
                  </span>
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>
        )}

        {/* Interview Structured Answer */}
        {isInterview && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {question.tip && (
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: 8,
                  padding: '10px 12px',
                  fontSize: 12.5,
                  color: '#1e3a8a',
                }}
              >
                <strong>Evaluation Tip:</strong> {question.tip}
              </div>
            )}
            <textarea
              rows={7}
              value={typeof answer === 'string' ? answer : ''}
              onChange={(e) => onChangeAnswer(e.target.value)}
              placeholder="Write your structured response here (include key concepts, examples, or STAR method)..."
              style={{
                width: '100%',
                borderRadius: 10,
                border: '1.5px solid var(--border-color)',
                padding: 14,
                fontSize: 14,
                lineHeight: 1.5,
                fontFamily: 'inherit',
                resize: 'vertical',
                userSelect: 'text',
              }}
            />
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Word count:{' '}
              <strong>
                {typeof answer === 'string' && answer.trim()
                  ? answer.trim().split(/\s+/).length
                  : 0}
              </strong>{' '}
              words (autosaved locally)
            </div>
          </div>
        )}

        {/* Coding Question Editor & Sample Test Cases */}
        {isCoding && (
          <div className="ce-coding-box">
            {Array.isArray(question.examples) && question.examples.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <strong style={{ fontSize: 12.5 }}>Examples:</strong>
                {question.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid var(--border-light)',
                      borderRadius: 8,
                      padding: '8px 10px',
                      fontSize: 12,
                    }}
                  >
                    <div><strong>Input:</strong> <code>{ex.input}</code></div>
                    <div><strong>Output:</strong> <code>{ex.output}</code></div>
                    {ex.explanation && (
                      <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>{ex.explanation}</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {question.constraints && (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                <strong>Constraints:</strong> {question.constraints}
              </div>
            )}

            <div className="ce-coding-toolbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label htmlFor="ce-lang-select" style={{ fontSize: 13, fontWeight: 600 }}>
                  Language:
                </label>
                <select
                  id="ce-lang-select"
                  className="pf-select"
                  value={codingLang}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  style={{ width: 'auto', minWidth: 140 }}
                >
                  {(question.supportedLanguages || ['javascript', 'python', 'java', 'cpp', 'c']).map(
                    (lang) => (
                      <option key={lang} value={lang}>
                        {lang.toUpperCase()}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={handleResetCoding}
                >
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={handleRunSampleTests}
                >
                  <Play size={14} /> {codingTab === 'custom' ? 'Run Custom Input' : 'Run Sample Test Cases'}
                </button>
              </div>
            </div>

            <textarea
              className="ce-code-textarea"
              value={codingCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              aria-label="Code editor"
            />

            <div>
              <div className="pf-tabs" style={{ margin: '0 0 10px' }}>
                <button
                  type="button"
                  className={`pf-tab-btn ${codingTab === 'cases' ? 'active' : ''}`}
                  onClick={() => setCodingTab('cases')}
                >
                  Sample Test Cases
                  {testRunResult && (
                    <span
                      className={`pf-badge-pill ${testRunResult.isCorrect ? 'pf-pill-green' : 'pf-pill-red'}`}
                      style={{ marginLeft: 6, fontSize: 11, padding: '1px 6px' }}
                    >
                      {testRunResult.passed}/{testRunResult.total}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  className={`pf-tab-btn ${codingTab === 'custom' ? 'active' : ''}`}
                  onClick={() => setCodingTab('custom')}
                >
                  Custom Input
                </button>
              </div>

              {codingTab === 'cases' ? (
                <div className="ce-testcase-list">
                  {(question.sampleTestCases || []).map((tc, i) => {
                    const res = testRunResult?.results?.[i];
                    return (
                      <div key={i} className="ce-testcase-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <strong>Case {i + 1}</strong>
                          {res && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontWeight: 700,
                                color: res.passed ? '#15803d' : '#b91c1c',
                              }}
                            >
                              {res.passed ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                              {res.passed ? 'Passed' : 'Failed'}
                              {res.elapsedMs ? ` (${res.elapsedMs} ms)` : ''}
                            </span>
                          )}
                        </div>
                        <div>
                          <strong>Input:</strong> <code>{tc.input}</code>
                        </div>
                        <div>
                          <strong>Expected:</strong> <code>{tc.expectedOutput}</code>
                        </div>
                        {res && (
                          <div>
                            <strong>Your Output:</strong> <code>{res.actualOutput}</code>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <textarea
                    rows={3}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder={question.sampleTestCases?.[0]?.input || 'Enter custom STDIN...'}
                    style={{
                      width: '100%',
                      borderRadius: 8,
                      border: '1px solid var(--border-color)',
                      padding: 10,
                      fontFamily: 'monospace',
                      fontSize: 12.5,
                      userSelect: 'text',
                    }}
                  />
                  {customOutput && (
                    <pre
                      style={{
                        margin: 0,
                        background: '#0f172a',
                        color: customOutput.status === 'error' ? '#fecaca' : '#e2e8f0',
                        padding: 10,
                        borderRadius: 8,
                        fontSize: 12.5,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {customOutput.text}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Action Bar */}
      <div className="ce-question-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              color: isMarkedForReview ? '#6d28d9' : 'var(--text-secondary)',
            }}
          >
            <input
              type="checkbox"
              checked={isMarkedForReview}
              onChange={onToggleReview}
              style={{ accentColor: '#7c3aed', width: 15, height: 15 }}
            />
            <Bookmark size={14} />
            <span>Mark for Review</span>
          </label>

          <button
            type="button"
            className="np-btn-outline"
            onClick={() => {
              setTestRunResult(null);
              onClearResponse();
            }}
          >
            <RotateCcw size={13} /> Clear Response
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="np-btn-outline"
            disabled={questionIndex === 0}
            onClick={onPrevious}
            style={{ opacity: questionIndex === 0 ? 0.5 : 1 }}
          >
            <ArrowLeft size={14} /> Previous
          </button>
          <button
            type="button"
            className="np-btn-primary"
            disabled={questionIndex >= totalQuestions - 1}
            onClick={onNext}
            style={{ opacity: questionIndex >= totalQuestions - 1 ? 0.5 : 1 }}
          >
            Next <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
