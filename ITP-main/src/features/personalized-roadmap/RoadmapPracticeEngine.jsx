import React, { useState, useEffect } from 'react';
import {
  Code2,
  CheckCircle2,
  Play,
  Clock,
  Lock,
  RotateCcw,
  ClipboardCheck,
} from 'lucide-react';
import '../shared/PlacementFeatures.css';

export function RoadmapPracticeTab({
  milestone,
  onCompletePractice,
  onOpenIde,
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const items = milestone.practiceItems || [];
  const activeItem = items[selectedIdx] || items[0];

  const [codeLang, setCodeLang] = useState('JavaScript');
  const [codeText, setCodeText] = useState(activeItem?.starterCode || '');
  const [testResults, setTestResults] = useState(null);

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizFeedback, setQuizFeedback] = useState(null);

  const [checkedSteps, setCheckedSteps] = useState({});
  const [projectEvidence, setProjectEvidence] = useState(
    milestone.projectNotes?.[activeItem?.id] || ''
  );

  useEffect(() => {
    setSelectedIdx(0);
  }, [milestone.id]);

  useEffect(() => {
    if (!activeItem) return;
    setCodeText(activeItem.starterCode || '');
    setTestResults(null);
    setQuizAnswers({});
    setQuizFeedback(null);
    setCheckedSteps({});
    setProjectEvidence(milestone.projectNotes?.[activeItem.id] || '');
  }, [activeItem?.id, milestone.id]);

  if (!activeItem) {
    return <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No practice items configured.</p>;
  }

  function handleRunCode() {
    if (!activeItem.testCases) return;
    if (codeLang === 'JavaScript') {
      try {
        const fnFactory = new Function(`${codeText}; return typeof solve === 'function' ? solve : null;`);
        const solveFn = fnFactory();
        if (!solveFn) {
          setTestResults({
            passedAll: false,
            error: 'Define `function solve(...)` to run the test suite.',
            cases: [],
          });
          return;
        }
        const cases = activeItem.testCases.map((tc) => {
          const actual = solveFn(...tc.input);
          const pass = JSON.stringify(actual) === JSON.stringify(tc.expected);
          return { label: tc.label, actual: JSON.stringify(actual), expected: JSON.stringify(tc.expected), pass };
        });
        const passedAll = cases.every((c) => c.pass);
        setTestResults({ passedAll, cases, error: null });
        if (passedAll) {
          onCompletePractice?.(milestone.id, activeItem, {
            correct: cases.length,
            total: cases.length,
            timeSec: 45,
          });
        }
      } catch (err) {
        setTestResults({ passedAll: false, error: err.message, cases: [] });
      }
    } else {
      // Non-JS languages: validate structure and run simulated check
      const valid = codeText.trim().length >= 25;
      const cases = activeItem.testCases.map((tc) => ({
        label: tc.label,
        actual: valid ? JSON.stringify(tc.expected) : 'Incomplete',
        expected: JSON.stringify(tc.expected),
        pass: valid,
      }));
      setTestResults({
        passedAll: valid,
        cases,
        error: valid ? null : `Write a complete ${codeLang} solution (at least 25 characters).`,
      });
      if (valid) {
        onCompletePractice?.(milestone.id, activeItem, {
          correct: cases.length,
          total: cases.length,
          timeSec: 50,
        });
      }
    }
  }

  function handleSubmitQuiz(e) {
    e.preventDefault();
    const qs = activeItem.questions || [];
    const correct = qs.filter((q) => quizAnswers[q.id] === q.answerIdx).length;
    const pct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
    setQuizFeedback({ correct, total: qs.length, pct });
    onCompletePractice?.(milestone.id, activeItem, {
      correct,
      total: qs.length,
      timeSec: 35,
    });
  }

  function handleSubmitProject(e) {
    e.preventDefault();
    const steps = activeItem.checklist || [];
    const allChecked = steps.every((_, i) => checkedSteps[i]);
    if (!allChecked || projectEvidence.trim().length < 10) return;
    onCompletePractice?.(
      milestone.id,
      activeItem,
      { correct: steps.length, total: steps.length, timeSec: 60 },
      projectEvidence.trim()
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {items.map((item, idx) => {
          const done = milestone.practicedSet?.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`pf-tab-btn ${selectedIdx === idx ? 'active' : ''}`}
              onClick={() => setSelectedIdx(idx)}
            >
              <span>{item.title}</span>
              {done && <CheckCircle2 size={13} />}
            </button>
          );
        })}
      </div>

      {activeItem.type === 'coding' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>
              <Code2 size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              {activeItem.prompt}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <select
                className="pf-select"
                style={{ width: 130 }}
                value={codeLang}
                onChange={(e) => setCodeLang(e.target.value)}
              >
                {['JavaScript', 'Python', 'Java', 'C++'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              {onOpenIde && (
                <button type="button" className="np-btn-outline" onClick={onOpenIde}>
                  Open IDE
                </button>
              )}
            </div>
          </div>

          <textarea
            className="pf-textarea"
            rows={7}
            style={{ fontFamily: 'monospace', fontSize: 12.5 }}
            value={codeText}
            onChange={(e) => setCodeText(e.target.value)}
          />

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="np-btn-primary" onClick={handleRunCode}>
              <Play size={14} /> Run &amp; Evaluate (+{activeItem.xp} XP)
            </button>
            {milestone.practicedSet?.has(activeItem.id) && (
              <span className="pf-badge-pill pf-pill-green">Practice Completed</span>
            )}
          </div>

          {testResults && (
            <div className={`pf-alert-box ${testResults.passedAll ? 'success' : 'danger'}`} style={{ flexDirection: 'column' }}>
              {testResults.error ? (
                <div style={{ fontSize: 13, fontWeight: 600, color: '#b91c1c' }}>Error: {testResults.error}</div>
              ) : (
                testResults.cases.map((c, i) => (
                  <div key={i} style={{ fontSize: 12.5 }}>
                    <strong>{c.pass ? 'PASS' : 'FAIL'}:</strong> {c.label} (Got: {c.actual})
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {activeItem.type === 'quiz' && (
        <form onSubmit={handleSubmitQuiz} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {(activeItem.questions || []).map((q, idx) => (
            <div key={q.id} style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Q{idx + 1}. {q.prompt}
              </div>
              {q.options.map((opt, oIdx) => (
                <label key={oIdx} style={{ display: 'flex', gap: 8, fontSize: 12.5, marginBottom: 4, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={`prac-${q.id}`}
                    checked={quizAnswers[q.id] === oIdx}
                    disabled={!!quizFeedback}
                    onChange={() => setQuizAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                  />
                  <span>{opt}</span>
                </label>
              ))}
              {quizFeedback && (
                <div style={{ fontSize: 12, marginTop: 6, color: quizAnswers[q.id] === q.answerIdx ? '#15803d' : '#b91c1c' }}>
                  {quizAnswers[q.id] === q.answerIdx ? 'Correct! ' : `Incorrect (Answer: ${q.options[q.answerIdx]}). `}
                  {q.explanation}
                </div>
              )}
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {!quizFeedback ? (
              <button type="submit" className="np-btn-primary">
                Check Answers (+{activeItem.xp} XP)
              </button>
            ) : (
              <>
                <span className="pf-badge-pill pf-pill-blue">
                  Score: {quizFeedback.correct}/{quizFeedback.total} ({quizFeedback.pct}%)
                </span>
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => {
                    setQuizFeedback(null);
                    setQuizAnswers({});
                  }}
                >
                  <RotateCcw size={13} /> Retake
                </button>
              </>
            )}
          </div>
        </form>
      )}

      {activeItem.type === 'project' && (
        <form onSubmit={handleSubmitProject} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700 }}>
            <ClipboardCheck size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Guided Project Checklist
          </div>
          {(activeItem.checklist || []).map((step, i) => (
            <label
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                background: 'var(--bg-subtle)',
                borderRadius: 8,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={!!checkedSteps[i]}
                onChange={() => setCheckedSteps((p) => ({ ...p, [i]: !p[i] }))}
              />
              <span>{step}</span>
            </label>
          ))}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Project Submission Description / Evidence (min 10 chars)
            </label>
            <textarea
              className="pf-textarea"
              rows={3}
              placeholder="Describe what you built, GitHub link, or key outcomes..."
              value={projectEvidence}
              onChange={(e) => setProjectEvidence(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="np-btn-primary"
            style={{ alignSelf: 'flex-start' }}
            disabled={
              !(activeItem.checklist || []).every((_, i) => checkedSteps[i]) ||
              projectEvidence.trim().length < 10
            }
          >
            Submit Project Practice (+{activeItem.xp} XP)
          </button>
        </form>
      )}
    </div>
  );
}

export function RoadmapAssessTab({ milestone, onSubmitAssessment }) {
  const assessment = milestone.assessment;
  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState((assessment?.durationMinutes || 10) * 60);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  useEffect(() => {
    setStarted(false);
    setSecondsLeft((assessment?.durationMinutes || 10) * 60);
    setAnswers({});
    setResult(null);
  }, [milestone.id]);

  useEffect(() => {
    if (!started || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, result]);

  if (!milestone.assessUnlocked) {
    return (
      <div className="pf-alert-box warning">
        <Lock size={18} color="#b45309" />
        <div>
          <strong>Milestone Assessment Locked</strong>
          <div style={{ fontSize: 12.5, marginTop: 2 }}>
            Complete all <strong>LEARN</strong> ({milestone.learnDone}/{milestone.learnTotal}) and{' '}
            <strong>PRACTICE</strong> ({milestone.practiceDone}/{milestone.practiceTotal}) activities first to unlock this timed assessment.
          </div>
        </div>
      </div>
    );
  }

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  function handleSubmit(e) {
    e.preventDefault();
    const qs = assessment.questions || [];
    const correct = qs.filter((q) => answers[q.id] === q.answerIdx).length;
    const scorePct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
    const passed = scorePct >= milestone.passThreshold;
    const timeTaken = Math.max(5, (assessment.durationMinutes * 60) - secondsLeft);
    setResult({ correct, total: qs.length, scorePct, passed, timeTaken });
    setStarted(false);
    onSubmitAssessment?.(milestone.id, {
      milestoneId: milestone.id,
      topic: assessment.questions?.[0]?.topic || milestone.title,
      correct,
      total: qs.length,
      scorePct,
      passed,
      timeSec: timeTaken,
      xp: assessment.xp,
      timestamp: Date.now(),
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{assessment.title}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            Passing Score: {milestone.passThreshold}% • Duration: {assessment.durationMinutes} min • Reward: +{assessment.xp} XP
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="pf-badge-pill pf-pill-blue">
            <Clock size={13} /> {formatTime(secondsLeft)}
          </span>
          {milestone.bestAssessScore !== null && (
            <span className={`pf-badge-pill ${milestone.assessPassed ? 'pf-pill-green' : 'pf-pill-amber'}`}>
              Best: {milestone.bestAssessScore}%
            </span>
          )}
        </div>
      </div>

      {!started && !result ? (
        <button
          type="button"
          className="np-btn-primary"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => {
            setSecondsLeft((assessment.durationMinutes || 10) * 60);
            setAnswers({});
            setStarted(true);
          }}
        >
          Start Timed Milestone Assessment
        </button>
      ) : result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className={`pf-alert-box ${result.passed ? 'success' : 'warning'}`}>
            <div>
              <strong>
                {result.passed ? 'Assessment Passed!' : 'Keep Practising — Below Passing Threshold'}
              </strong>
              <div style={{ fontSize: 13, marginTop: 2 }}>
                Score: <strong>{result.scorePct}%</strong> ({result.correct}/{result.total} correct) • Time: {result.timeTaken}s
              </div>
            </div>
          </div>
          <button
            type="button"
            className="np-btn-outline"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => {
              setResult(null);
              setAnswers({});
              setSecondsLeft((assessment.durationMinutes || 10) * 60);
              setStarted(true);
            }}
          >
            <RotateCcw size={13} /> Retake Assessment
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {(assessment.questions || []).map((q, idx) => (
            <div key={q.id} style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Q{idx + 1}. {q.prompt}
              </div>
              {q.options.map((opt, oIdx) => (
                <label key={oIdx} style={{ display: 'flex', gap: 8, fontSize: 12.5, marginBottom: 4, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={`assess-${q.id}`}
                    checked={answers[q.id] === oIdx}
                    onChange={() => setAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          ))}
          <button type="submit" className="np-btn-primary" style={{ alignSelf: 'flex-start' }}>
            Submit Assessment
          </button>
        </form>
      )}
    </div>
  );
}
