import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  Lightbulb,
  BookOpen,
  FileText,
  Loader2,
  Terminal,
} from 'lucide-react';
import craffixLogo from '../../assets/craffixweb-logo.png';
import { CODING_PROBLEM_DETAILS } from '../../data/practiceTestsData';
import { evaluateCodingSubmission } from '../../utils/companyExamStorage';
import { runJavaScriptCode, runPythonCode } from '../../utils/codeRunner';
import '../shared/PlacementFeatures.css';
import './CodingPracticePage.css';

const LANGUAGES = ['javascript', 'python', 'java', 'cpp'];
const ASSESSMENT_DURATIONS = [
  { label: '15 min', minutes: 15 },
  { label: '25 min', minutes: 25 },
  { label: '45 min', minutes: 45 },
  { label: '1 min (Sprint)', minutes: 1 },
];

export default function CodingPracticePage({
  problemId,
  onBack,
  onStartTimedTest,
  onSubmitSolution,
  onNotify,
}) {
  const problem = useMemo(
    () => CODING_PROBLEM_DETAILS[problemId] || CODING_PROBLEM_DETAILS['cp-1'],
    [problemId]
  );

  const defaultMinutes =
    problem.difficulty === 'Hard' ? 45 : problem.difficulty === 'Medium' ? 25 : 15;

  const [leftTab, setLeftTab] = useState('problem'); // 'problem' | 'solution' | 'hints'
  const [lang, setLang] = useState('javascript');
  const [code, setCode] = useState(() => problem.starterCode?.javascript || '');
  const [bottomTab, setBottomTab] = useState('cases'); // 'cases' | 'custom'
  const [customInput, setCustomInput] = useState(problem.sampleTestCases?.[0]?.input || '');
  const [customResult, setCustomResult] = useState(null);
  const [testResults, setTestResults] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runError, setRunError] = useState('');
  const [selectedMinutes, setSelectedMinutes] = useState(defaultMinutes);

  const gutterRef = useRef(null);

  useEffect(() => {
    setLeftTab('problem');
    setLang('javascript');
    setCode(problem.starterCode?.javascript || '');
    setBottomTab('cases');
    setCustomInput(problem.sampleTestCases?.[0]?.input || '');
    setCustomResult(null);
    setTestResults(null);
    setSubmitted(false);
    setRunError('');
    setSelectedMinutes(
      problem.difficulty === 'Hard' ? 45 : problem.difficulty === 'Medium' ? 25 : 15
    );
  }, [problem]);

  function handleLanguageChange(nextLang) {
    setLang(nextLang);
    setCode(problem.starterCode?.[nextLang] || '');
    setTestResults(null);
    setCustomResult(null);
    setRunError('');
  }

  function handleReset() {
    setCode(problem.starterCode?.[lang] || '');
    setTestResults(null);
    setCustomResult(null);
    setSubmitted(false);
    setRunError('');
  }

  function handleRunCode() {
    if (!code.trim()) {
      setRunError('Editor is empty. Write your solution before running.');
      return;
    }

    setRunError('');
    setIsRunning(true);

    setTimeout(() => {
      try {
        if (bottomTab === 'custom') {
          if (lang === 'javascript') {
            const res = runJavaScriptCode(code, customInput);
            setCustomResult({
              status: res.status,
              output: (res.outputLines || []).join('\n'),
              elapsedMs: res.elapsedMs,
            });
          } else if (lang === 'python') {
            const res = runPythonCode(code, customInput);
            setCustomResult({
              status: res.status,
              output: (res.outputLines || []).join('\n'),
              elapsedMs: res.elapsedMs,
            });
          } else {
            setCustomResult({
              status: 'success',
              output: `Simulated ${lang.toUpperCase()} execution completed for custom input.`,
              elapsedMs: '1.20',
            });
          }
        } else {
          const evalRes = evaluateCodingSubmission(problem, { language: lang, code });
          setTestResults(evalRes);
        }
      } catch (err) {
        setRunError(err?.message || 'Execution failed unexpectedly.');
      } finally {
        setIsRunning(false);
      }
    }, 100);
  }

  function handleSubmit() {
    if (!code.trim()) {
      setRunError('Editor is empty. Write your solution before submitting.');
      return;
    }

    setRunError('');
    setIsSubmitting(true);
    setBottomTab('cases');

    setTimeout(() => {
      try {
        const evalRes = evaluateCodingSubmission(problem, { language: lang, code });
        setTestResults(evalRes);
        setSubmitted(true);
        if (evalRes.isCorrect) {
          onSubmitSolution?.(problem, lang);
          onNotify?.(`Accepted! +${problem.xp} XP awarded for ${problem.title}.`);
        } else {
          onNotify?.(`Passed ${evalRes.passed}/${evalRes.total} test cases. Review failed cases.`);
        }
      } catch (err) {
        setRunError(err?.message || 'Submission failed.');
      } finally {
        setIsSubmitting(false);
      }
    }, 120);
  }

  function handleEditorKeyDown(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const next = code.substring(0, start) + '  ' + code.substring(end);
      setCode(next);
      requestAnimationFrame(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      });
    }
  }

  function handleEditorScroll(e) {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.target.scrollTop;
    }
  }

  const lineCount = Math.max(1, code.split('\n').length);

  return (
    <div className="cp-shell">
      <header className="cp-header">
        <div className="cp-header-left">
          <button type="button" className="cp-back-btn" onClick={onBack}>
            <ArrowLeft size={14} /> Practice &amp; Track
          </button>

          <span className="cp-brand-divider" />

          <div className="cp-brand-logo">
            <img src={craffixLogo} alt="NeoPAT" />
          </div>

          <div className="cp-title-block">
            <h1>{problem.title}</h1>
            <span
              className={`pf-badge-pill ${
                problem.difficulty === 'Easy'
                  ? 'pf-pill-green'
                  : problem.difficulty === 'Medium'
                  ? 'pf-pill-amber'
                  : 'pf-pill-red'
              }`}
            >
              {problem.difficulty}
            </span>
            <span className="pf-badge-pill pf-pill-blue">{problem.topic}</span>
            <span className="pf-badge-pill pf-pill-purple">+{problem.xp} XP</span>
          </div>
        </div>

        <div className="cp-header-right">
          <span className="cp-mode-pill">Untimed Practice</span>
          <select
            aria-label="Assessment Duration"
            className="cp-duration-select"
            value={selectedMinutes}
            onChange={(e) => setSelectedMinutes(Number(e.target.value))}
          >
            {ASSESSMENT_DURATIONS.map((p) => (
              <option key={p.minutes} value={p.minutes}>
                {p.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="cp-start-timed-btn"
            onClick={() => onStartTimedTest?.(`pt-problem-${problem.id}-${selectedMinutes}m`)}
          >
            <Clock size={14} /> Start Assessment
          </button>
        </div>
      </header>

      <div className="cp-workspace">
        <section className="cp-pane" aria-label="Problem Description">
          <div className="cp-pane-tabs">
            <div className="cp-tab-group">
              <button
                type="button"
                className={`cp-tab ${leftTab === 'problem' ? 'active' : ''}`}
                onClick={() => setLeftTab('problem')}
              >
                <FileText size={14} /> Problem
              </button>
              <button
                type="button"
                className={`cp-tab ${leftTab === 'solution' ? 'active' : ''}`}
                onClick={() => setLeftTab('solution')}
              >
                <BookOpen size={14} /> Solution
              </button>
              <button
                type="button"
                className={`cp-tab ${leftTab === 'hints' ? 'active' : ''}`}
                onClick={() => setLeftTab('hints')}
              >
                <Lightbulb size={14} /> Hints ({problem.hints?.length || 0})
              </button>
            </div>
          </div>

          <div className="cp-pane-scroll">
            {leftTab === 'problem' && (
              <div>
                <div className="cp-description">{problem.description}</div>

                <div className="cp-section-title">Examples</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {problem.examples.map((ex, i) => (
                    <div key={i} className="cp-example-card">
                      <div>
                        <strong>Example {i + 1}</strong>
                      </div>
                      <div>
                        <strong>Input:</strong> <code>{ex.input}</code>
                      </div>
                      <div>
                        <strong>Output:</strong> <code>{ex.output}</code>
                      </div>
                      {ex.explanation && (
                        <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                          <strong>Explanation:</strong> {ex.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="cp-section-title">Constraints</div>
                <ul className="cp-constraint-list">
                  {problem.constraints.map((c, i) => (
                    <li key={i}>
                      <code>{c}</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {leftTab === 'solution' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="cp-solution-box">
                  <strong style={{ display: 'block', marginBottom: 6 }}>Optimal Approach</strong>
                  {problem.solutionExplanation}
                </div>
              </div>
            )}

            {leftTab === 'hints' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {problem.hints.map((h, i) => (
                  <div key={i} className="cp-hint-card">
                    <strong>Hint {i + 1}:</strong> {h}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="cp-right-pane" aria-label="Code Editor and Execution">
          <div className="cp-pane cp-editor-pane">
            <div className="cp-editor-toolbar">
              <div className="cp-lang-group">
                <label htmlFor="cp-ide-lang">Language:</label>
                <select
                  id="cp-ide-lang"
                  className="cp-lang-select"
                  value={lang}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="cp-editor-actions">
                <button
                  type="button"
                  className="cp-btn-dark-outline"
                  onClick={handleReset}
                  disabled={isRunning || isSubmitting}
                >
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  type="button"
                  className="cp-btn-run"
                  onClick={handleRunCode}
                  disabled={isRunning || isSubmitting}
                >
                  {isRunning ? <Loader2 size={13} /> : <Play size={13} />}
                  {isRunning ? 'Running...' : 'Run Code'}
                </button>
                <button
                  type="button"
                  className="cp-btn-submit"
                  onClick={handleSubmit}
                  disabled={isRunning || isSubmitting}
                >
                  {isSubmitting ? <Loader2 size={13} /> : <Award size={13} />}
                  {isSubmitting ? 'Submitting...' : 'Submit Solution'}
                </button>
              </div>
            </div>

            <div className="cp-editor-body">
              <div ref={gutterRef} className="cp-line-gutter" aria-hidden="true">
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                aria-label="Code Editor"
                className="cp-code-textarea"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
              />
            </div>
          </div>

          <div className="cp-pane cp-console-pane">
            <div className="cp-pane-tabs">
              <div className="cp-tab-group">
                <button
                  type="button"
                  className={`cp-tab ${bottomTab === 'cases' ? 'active' : ''}`}
                  onClick={() => setBottomTab('cases')}
                >
                  <Terminal size={13} /> Test Cases
                  {testResults && (
                    <span
                      className={`pf-badge-pill ${
                        testResults.isCorrect ? 'pf-pill-green' : 'pf-pill-red'
                      }`}
                      style={{ padding: '1px 7px', fontSize: 11 }}
                    >
                      {testResults.passed}/{testResults.total}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  className={`cp-tab ${bottomTab === 'custom' ? 'active' : ''}`}
                  onClick={() => setBottomTab('custom')}
                >
                  Custom Input
                </button>
              </div>
            </div>

            <div className="cp-pane-scroll" style={{ padding: '12px 14px' }}>
              {isRunning && (
                <div className="cp-status-banner loading">
                  <span>
                    Executing code against {bottomTab === 'custom' ? 'custom input' : 'test cases'}...
                  </span>
                </div>
              )}

              {runError && (
                <div className="cp-status-banner error">
                  <span>{runError}</span>
                </div>
              )}

              {submitted && testResults && !isRunning && (
                <div className={`cp-status-banner ${testResults.isCorrect ? 'success' : 'error'}`}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {testResults.isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    {testResults.isCorrect
                      ? `Accepted! All ${testResults.total}/${testResults.total} test cases passed. +${problem.xp} XP awarded.`
                      : `Wrong Answer — Passed ${testResults.passed}/${testResults.total} test cases.`}
                  </span>
                </div>
              )}

              {bottomTab === 'cases' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {problem.sampleTestCases.map((tc, i) => {
                    const res = testResults?.results?.[i];
                    return (
                      <div
                        key={i}
                        className={`cp-tc-card ${
                          res ? (res.passed ? 'passed' : 'failed') : ''
                        }`}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>Test Case {i + 1}</strong>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {res?.elapsedMs && (
                              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                {res.elapsedMs} ms
                              </span>
                            )}
                            {res && (
                              <span
                                className={`pf-badge-pill ${
                                  res.passed ? 'pf-pill-green' : 'pf-pill-red'
                                }`}
                                style={{ fontSize: 11 }}
                              >
                                {res.passed ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                {res.passed ? 'Passed' : 'Failed'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="cp-tc-grid">
                          <div>
                            <strong>Input:</strong>
                            <div className="cp-tc-io">{tc.input}</div>
                          </div>
                          <div>
                            <strong>Expected Output:</strong>
                            <div className="cp-tc-io">{tc.expectedOutput}</div>
                          </div>
                          {res && (
                            <div>
                              <strong>Actual Output:</strong>
                              <div className="cp-tc-io">{res.actualOutput}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <textarea
                    rows={3}
                    className="cp-custom-input"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter custom STDIN..."
                  />
                  {customResult && (
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 11.5,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        <strong>
                          {customResult.status === 'error' ? 'Runtime / Syntax Error' : 'Output'}
                        </strong>
                        <span>{customResult.elapsedMs} ms</span>
                      </div>
                      <pre
                        className={`cp-custom-output ${
                          customResult.status === 'error' ? 'error' : ''
                        }`}
                      >
                        {customResult.output}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
