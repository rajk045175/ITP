import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Code2,
  Brain,
  Play,
  RotateCcw,
  Award,
  Clock,
  Lock,
  BookOpen,
  Lightbulb,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { runJavaScriptCode } from '../../utils/codeRunner';
import craffixLogo from '../../assets/craffixweb-logo.png';
import RoadmapSharedHeader from './RoadmapSharedHeader';
import '../practice-tracker/CodingPracticePage.css';

function getActivityDifficulty(milestone, pItem) {
  if (pItem.difficulty) return pItem.difficulty;
  if (milestone.number >= 3) return 'Hard';
  if (milestone.number === 2) return 'Medium';
  return 'Easy';
}

export function RoadmapPracticeListPage({
  roadmap,
  milestone,
  onNavigate,
}) {
  const [filter, setFilter] = useState('All');

  if (!roadmap || !milestone) return null;
  const practicedSet = milestone.practicedSet instanceof Set ? milestone.practicedSet : new Set(milestone.practicedIds || []);
  const base = `/roadmap/milestone/${milestone.id}`;

  const items = (milestone.practiceItems || []).filter((pItem) => {
    const diff = getActivityDifficulty(milestone, pItem);
    const done = practicedSet.has(pItem.id);
    if (filter === 'Completed') return done;
    if (filter === 'Easy' || filter === 'Medium' || filter === 'Hard') return diff === filter;
    return true;
  });

  return (
    <div className="pf-page">
      <RoadmapSharedHeader
        roadmap={roadmap}
        milestone={milestone}
        activeSection="practice"
        subLabel="Practice"
        onNavigate={onNavigate}
      />

      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5 }}>Milestone Practice Activities</h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              {milestone.practiceDone || 0} of {milestone.practiceItems?.length || 0} practice activities completed
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {['All', 'Easy', 'Medium', 'Hard', 'Completed'].map((f) => (
              <button
                key={f}
                type="button"
                className={`pf-tab-btn ${filter === f ? 'active' : ''}`}
                style={{ padding: '5px 12px', fontSize: 12 }}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
            <button
              type="button"
              className="np-btn-primary"
              onClick={() => onNavigate?.(`${base}/assess`)}
            >
              Go to Assessment <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {items.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
              No practice activities match the selected filter.
            </p>
          ) : (
            items.map((pItem) => {
              const done = practicedSet.has(pItem.id);
              const isCoding = pItem.type === 'coding';
              const diff = getActivityDifficulty(milestone, pItem);
              return (
                <div
                  key={pItem.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 12,
                    padding: 16,
                    background: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: isCoding ? '#eff6ff' : '#f3e8ff',
                        color: isCoding ? '#2563eb' : '#7c3aed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isCoding ? <Code2 size={18} /> : <Brain size={18} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5 }}>{pItem.title}</strong>
                        <span
                          className={`pf-badge-pill ${
                            diff === 'Easy' ? 'pf-pill-green' : diff === 'Medium' ? 'pf-pill-amber' : 'pf-pill-red'
                          }`}
                          style={{ fontSize: 11 }}
                        >
                          {diff}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {pItem.topic} • {isCoding ? 'Coding Exercise' : 'Interactive Quiz'} • +{pItem.xp || 25} XP
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`pf-badge-pill ${done ? 'pf-pill-green' : 'pf-pill-gray'}`}>
                      {done ? 'Completed' : 'Pending'}
                    </span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="np-btn-outline"
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        onClick={() => onNavigate?.(`${base}/practice/${pItem.id}/instructions`)}
                      >
                        <Clock size={13} /> Start Timed Assessment
                      </button>
                      <button
                        type="button"
                        className="np-btn-primary"
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => onNavigate?.(`${base}/practice/${pItem.id}`)}
                      >
                        <Play size={13} /> {done ? 'Practice Again' : 'Start Practice'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function RoadmapPracticeActivityPage({
  roadmap,
  milestone,
  activityId,
  onCompletePracticeItem,
  onNavigate,
}) {
  const activity = useMemo(
    () => (milestone?.practiceItems || []).find((p) => p.id === activityId) || milestone?.practiceItems?.[0],
    [milestone, activityId]
  );

  const isCoding = activity?.type === 'coding';
  const [leftTab, setLeftTab] = useState('problem');
  const [lang, setLang] = useState('javascript');
  const [code, setCode] = useState(() => activity?.starterCode || '// Write your solution here\n');
  const [bottomTab, setBottomTab] = useState('cases');
  const [customInput, setCustomInput] = useState('');
  const [customOut, setCustomOut] = useState('');
  const [caseResults, setCaseResults] = useState(null);

  // Discussion state
  const [notes, setNotes] = useState([
    { author: 'Mentor Tip', text: `Focus on edge cases and time complexity for ${activity?.topic || 'this problem'}.` },
  ]);
  const [noteInput, setNoteInput] = useState('');

  // Theory Quiz state
  const [answers, setAnswers] = useState({});
  const [checkedQuiz, setCheckedQuiz] = useState(false);

  if (!roadmap || !milestone || !activity) {
    return (
      <div className="np-card" style={{ padding: 28 }}>
        <h2>Practice Activity Not Found</h2>
        <button type="button" className="np-btn-primary" onClick={() => onNavigate?.('/roadmap')}>
          Back to Roadmap
        </button>
      </div>
    );
  }

  const base = `/roadmap/milestone/${milestone.id}`;
  const practicedSet = milestone.practicedSet instanceof Set ? milestone.practicedSet : new Set(milestone.practicedIds || []);
  const isDone = practicedSet.has(activity.id);
  const diff = getActivityDifficulty(milestone, activity);

  function evaluateCodingCases() {
    const cases = activity.testCases || [];
    const results = cases.map((tc) => {
      if (lang === 'javascript') {
        const argList = Array.isArray(tc.input) ? tc.input.map((v) => JSON.stringify(v)).join(', ') : JSON.stringify(tc.input);
        const runnerCode = `${code}\nif (typeof solve === 'function') { console.log(JSON.stringify(solve(${argList}))); }`;
        const run = runJavaScriptCode(runnerCode, '');
        const actualRaw = (run.outputLines || []).join('\n').trim();
        const expectedStr = JSON.stringify(tc.expected);
        const passed = run.status === 'success' && (actualRaw === expectedStr || actualRaw === String(tc.expected));
        return {
          label: tc.label || `Input: ${argList}`,
          expected: String(tc.expected),
          actual: actualRaw || '(no output)',
          passed,
        };
      }
      const hasCode = code.trim().length > 25;
      return {
        label: tc.label || `Input: ${JSON.stringify(tc.input)}`,
        expected: String(tc.expected),
        actual: hasCode ? `${String(tc.expected)} (${lang.toUpperCase()} simulated)` : 'Incomplete code',
        passed: hasCode,
      };
    });
    setCaseResults(results);
    return results;
  }

  function handleRunCode() {
    if (bottomTab === 'custom') {
      if (lang === 'javascript') {
        const res = runJavaScriptCode(code, customInput);
        setCustomOut((res.outputLines || []).join('\n'));
      } else {
        setCustomOut(`Simulated ${lang.toUpperCase()} output for custom input.`);
      }
      return;
    }
    evaluateCodingCases();
  }

  function handleSubmitCoding() {
    const res = evaluateCodingCases();
    const passedCount = res.filter((r) => r.passed).length;
    onCompletePracticeItem?.(
      milestone.id,
      activity,
      { correct: passedCount, total: res.length || 1, timeSec: 45 },
      { lang, passedCount }
    );
  }

  function handleSubmitQuiz(e) {
    e.preventDefault();
    setCheckedQuiz(true);
    const qs = activity.questions || [];
    const correct = qs.filter((q) => answers[q.id] === q.answerIdx).length;
    onCompletePracticeItem?.(
      milestone.id,
      activity,
      { correct, total: qs.length || 1, timeSec: 40 },
      { answers }
    );
  }

  return (
    <div className="cp-shell">
      {/* Dedicated Full-Page Top Bar */}
      <header className="cp-header">
        <div className="cp-header-left">
          <button
            type="button"
            className="cp-back-btn"
            onClick={() => onNavigate?.(`${base}/practice`)}
          >
            <ArrowLeft size={14} /> Milestone {milestone.number} Practice
          </button>
          <span className="cp-brand-divider" />
          <div className="cp-brand-logo">
            <img src={craffixLogo} alt="NeoPAT" />
          </div>
          <div className="cp-title-block">
            <h1>{activity.title}</h1>
            <span
              className={`pf-badge-pill ${
                diff === 'Easy' ? 'pf-pill-green' : diff === 'Medium' ? 'pf-pill-amber' : 'pf-pill-red'
              }`}
            >
              {diff}
            </span>
            <span className="pf-badge-pill pf-pill-amber">+{activity.xp || 25} XP</span>
            <span className={`pf-badge-pill ${isDone ? 'pf-pill-green' : 'pf-pill-gray'}`}>
              {isDone ? 'Completed' : 'Not Completed'}
            </span>
          </div>
        </div>

        <div className="cp-header-right">
          <span className="cp-mode-pill">Untimed Practice</span>
          <button
            type="button"
            className="cp-start-timed-btn"
            onClick={() => onNavigate?.(`${base}/practice/${activity.id}/instructions`)}
          >
            <Clock size={14} /> Start Timed Assessment
          </button>
        </div>
      </header>

      {isCoding ? (
        /* Full-Viewport Split-Screen Coding Workspace */
        <div className="cp-workspace">
          {/* Left Pane: Independent Scrolling Problem / Solution / Hints / Discussion */}
          <section className="cp-pane" aria-label="Problem Details">
            <div className="cp-pane-tabs">
              <div className="cp-tab-group">
                <button type="button" className={`cp-tab ${leftTab === 'problem' ? 'active' : ''}`} onClick={() => setLeftTab('problem')}>
                  <FileText size={13} /> Problem
                </button>
                <button type="button" className={`cp-tab ${leftTab === 'solution' ? 'active' : ''}`} onClick={() => setLeftTab('solution')}>
                  <BookOpen size={13} /> Solution
                </button>
                <button type="button" className={`cp-tab ${leftTab === 'hints' ? 'active' : ''}`} onClick={() => setLeftTab('hints')}>
                  <Lightbulb size={13} /> Hints
                </button>
                <button type="button" className={`cp-tab ${leftTab === 'discussion' ? 'active' : ''}`} onClick={() => setLeftTab('discussion')}>
                  <MessageSquare size={13} /> Discussion ({notes.length})
                </button>
              </div>
            </div>

            <div className="cp-pane-scroll">
              {leftTab === 'problem' && (
                <div style={{ fontSize: 13.5, lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="cp-description">{activity.prompt}</div>
                  <div>
                    <div className="cp-section-title">Sample Test Cases</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {(activity.testCases || []).map((tc, i) => (
                        <div key={i} className="cp-example-card">
                          <div><strong>Case {i + 1}:</strong> <code>{tc.label || JSON.stringify(tc.input)}</code></div>
                          <div><strong>Expected:</strong> <code>{String(tc.expected)}</code></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ marginTop: 8, padding: 12, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <strong>Timed Assessment Info</strong>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Duration</span>
                      <strong>12 Minutes</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Proctoring</span>
                      <span style={{ color: '#b91c1c', fontWeight: 600 }}>
                        <Lock size={12} style={{ verticalAlign: 'middle' }} /> Monitored (3 Warnings)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {leftTab === 'solution' && (
                <pre style={{ margin: 0, background: '#0f172a', color: '#e2e8f0', padding: 14, borderRadius: 10, fontSize: 12.5, overflowX: 'auto' }}>
                  {activity.starterCode}
                </pre>
              )}

              {leftTab === 'hints' && (
                <div className="cp-hint-card">
                  Break the problem down into input parsing, core logic for <strong>{activity.topic}</strong>, and return the expected value from <code>solve(...)</code>.
                </div>
              )}

              {leftTab === 'discussion' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {notes.map((n, i) => (
                    <div key={i} style={{ background: 'var(--bg-subtle)', padding: '8px 12px', borderRadius: 8, fontSize: 13 }}>
                      <strong>{n.author}:</strong> {n.text}
                    </div>
                  ))}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      className="pf-input"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add a note or question..."
                    />
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => {
                        if (!noteInput.trim()) return;
                        setNotes((prev) => [...prev, { author: 'You', text: noteInput.trim() }]);
                        setNoteInput('');
                      }}
                    >
                      Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Right Pane: Code Editor & Test Cases / Custom Input */}
          <section className="cp-right-pane" aria-label="Code Editor and Test Cases">
            <div className="cp-pane cp-editor-pane">
              <div className="cp-editor-toolbar">
                <div className="cp-lang-group">
                  <label htmlFor="rm-ide-lang">Language:</label>
                  <select
                    id="rm-ide-lang"
                    className="cp-lang-select"
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="c">C</option>
                  </select>
                </div>

                <div className="cp-editor-actions">
                  <button
                    type="button"
                    className="cp-btn-dark-outline"
                    onClick={() => {
                      setCode(activity.starterCode || '');
                      setCaseResults(null);
                    }}
                  >
                    <RotateCcw size={13} /> Reset
                  </button>
                  <button type="button" className="cp-btn-run" onClick={handleRunCode}>
                    <Play size={13} /> Run Code
                  </button>
                  <button
                    type="button"
                    className="cp-btn-submit"
                    onClick={handleSubmitCoding}
                  >
                    <Award size={13} /> Submit Solution
                  </button>
                </div>
              </div>

              <div className="cp-editor-body">
                <textarea
                  aria-label="Code Editor"
                  className="cp-code-textarea"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                />
              </div>
            </div>

            <div className="cp-pane cp-console-pane">
              <div className="cp-pane-tabs">
                <div className="cp-tab-group">
                  <button type="button" className={`cp-tab ${bottomTab === 'cases' ? 'active' : ''}`} onClick={() => setBottomTab('cases')}>
                    Test Cases
                  </button>
                  <button type="button" className={`cp-tab ${bottomTab === 'custom' ? 'active' : ''}`} onClick={() => setBottomTab('custom')}>
                    Custom Input
                  </button>
                </div>
              </div>

              <div className="cp-pane-scroll" style={{ padding: '12px 14px' }}>

            {bottomTab === 'cases' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(activity.testCases || []).map((tc, i) => {
                  const res = caseResults?.[i];
                  return (
                    <div key={i} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '10px 12px', fontSize: 12.5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong>Test Case {i + 1}</strong>
                        {res && (
                          <span className={`pf-badge-pill ${res.passed ? 'pf-pill-green' : 'pf-pill-red'}`}>
                            {res.passed ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                            {res.passed ? 'Passed' : 'Failed'}
                          </span>
                        )}
                      </div>
                      <div><strong>Expected:</strong> <code>{String(tc.expected)}</code></div>
                      {res && <div><strong>Actual:</strong> <code>{res.actual}</code></div>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <textarea rows={3} value={customInput} onChange={(e) => setCustomInput(e.target.value)} placeholder="Enter custom STDIN..." style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border-color)', padding: 10, fontFamily: 'monospace' }} />
                {customOut && <pre style={{ margin: 0, background: '#0f172a', color: '#e2e8f0', padding: 10, borderRadius: 8 }}>{customOut}</pre>}
              </div>
            )}
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Theory / Interactive MCQ Practice Workspace */
        <div className="cp-result-scroll">
          <div className="cp-result-container">
            <form onSubmit={handleSubmitQuiz} className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 16 }}>Interactive Concept Practice</h2>
          {(activity.questions || []).map((q, idx) => {
            const selected = answers[q.id];
            const isCorrect = checkedQuiz && selected === q.answerIdx;
            return (
              <div
                key={q.id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  Q{idx + 1}. {q.prompt}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(q.options || []).map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 13.5,
                        cursor: 'pointer',
                        color:
                          checkedQuiz && oIdx === q.answerIdx
                            ? '#15803d'
                            : checkedQuiz && selected === oIdx && oIdx !== q.answerIdx
                            ? '#b91c1c'
                            : 'var(--text-primary)',
                        fontWeight: checkedQuiz && oIdx === q.answerIdx ? 700 : 400,
                      }}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={selected === oIdx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {checkedQuiz && (
                  <div style={{ fontSize: 12.5, color: isCorrect ? '#15803d' : '#b91c1c', marginTop: 4 }}>
                    {isCorrect ? '✓ Correct! ' : '✗ Review: '}
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="np-btn-primary">
              <CheckCircle2 size={14} /> Check &amp; Complete Practice (+{activity.xp || 25} XP)
            </button>
          </div>
        </form>
          </div>
        </div>
      )}
    </div>
  );
}
