import React, { useState, useEffect } from 'react';
import { Bug, CheckCircle2, AlertCircle, Play, RotateCcw } from 'lucide-react';
import { executeCode } from '../../utils/codeRunner';

const BUG_CHALLENGES = [
  // Beginner (Year 1)
  {
    id: 'bug-1',
    difficulty: 'Beginner',
    category: 'Syntax Error',
    language: 'python',
    title: 'Missing Colon in Python If',
    buggyLineOptions: ['Line 1: score = 85', 'Line 2: if score >= 50', 'Line 3: print("Pass")'],
    correctLineIdx: 1,
    buggyCode: `score = 85\nif score >= 50\n    print("Pass")`,
    expectedOutput: 'Pass',
    explanation: 'Python if, elif, else, for, and while statements must end with a colon (:).',
  },
  {
    id: 'bug-2',
    difficulty: 'Beginner',
    category: 'Incorrect Variable',
    language: 'javascript',
    title: 'Misspelled Variable Name',
    buggyLineOptions: [
      'Line 1: const studentName = "Ananya";',
      'Line 2: console.log(studntName);',
    ],
    correctLineIdx: 1,
    buggyCode: `const studentName = "Ananya";\nconsole.log(studntName);`,
    expectedOutput: 'Ananya',
    explanation: 'studntName is undefined because of a typo; the declared variable is studentName.',
  },
  {
    id: 'bug-3',
    difficulty: 'Beginner',
    category: 'Condition Error',
    language: 'c',
    title: 'Assignment (=) Instead of Comparison (==)',
    buggyLineOptions: [
      'Line 3: int x = 5;',
      'Line 4: if (x = 10)',
      'Line 5: printf("Ten");',
    ],
    correctLineIdx: 1,
    buggyCode: `#include <stdio.h>\nint main() {\n    int x = 5;\n    if (x == 10) {\n        printf("Ten\\n");\n    } else {\n        printf("Not Ten\\n");\n    }\n    return 0;\n}`.replace('if (x == 10)', 'if (x = 10)'),
    expectedOutput: 'Not Ten',
    explanation: 'x = 10 assigns 10 to x (which is truthy). Use x == 10 to compare equality.',
  },
  {
    id: 'bug-4',
    difficulty: 'Beginner',
    category: 'Loop Error',
    language: 'javascript',
    title: 'Off-By-One Loop Sum (1 to 5)',
    buggyLineOptions: [
      'Line 1: let sum = 0;',
      'Line 2: for (let i = 1; i < 5; i++)',
      'Line 5: console.log(sum);',
    ],
    correctLineIdx: 1,
    buggyCode: `let sum = 0;\nfor (let i = 1; i < 5; i++) {\n  sum += i;\n}\nconsole.log(sum);`,
    expectedOutput: '15',
    explanation: 'i < 5 stops at 4 (sum = 10). Changing it to i <= 5 includes 5 to produce 15.',
  },
  {
    id: 'bug-5',
    difficulty: 'Beginner',
    category: 'Logical Error',
    language: 'python',
    title: 'Wrong Average Formula',
    buggyLineOptions: [
      'Line 1: a = 10',
      'Line 2: b = 20',
      'Line 3: avg = a + b / 2',
    ],
    correctLineIdx: 2,
    buggyCode: `a = 10\nb = 20\navg = a + b / 2\nprint(avg)`,
    expectedOutput: '15',
    explanation: 'Division has higher precedence than addition, so a + b / 2 computes 10 + 10 = 20. Use (a + b) / 2.',
  },
  // Intermediate / Advanced (Year 2-4)
  {
    id: 'bug-6',
    difficulty: 'Intermediate',
    category: 'Array Bounds',
    language: 'javascript',
    title: 'Array Last Element Access',
    buggyLineOptions: [
      'Line 1: const arr = [10, 20, 30];',
      'Line 2: console.log(arr[arr.length]);',
    ],
    correctLineIdx: 1,
    buggyCode: `const arr = [10, 20, 30];\nconsole.log(arr[arr.length]);`,
    expectedOutput: '30',
    explanation: 'Arrays are 0-indexed, so the last element is at arr.length - 1, not arr.length.',
  },
  {
    id: 'bug-7',
    difficulty: 'Advanced',
    category: 'Closure / Mutation',
    language: 'javascript',
    title: 'Returning Mutated Accumulator',
    buggyLineOptions: [
      'Line 1: function sumEven(nums) {',
      'Line 3: if (n % 2 === 1) total += n;',
      'Line 6: console.log(sumEven([2, 3, 4]));',
    ],
    correctLineIdx: 1,
    buggyCode: `function sumEven(nums) {\n  let total = 0;\n  for (const n of nums) {\n    if (n % 2 === 1) total += n;\n  }\n  return total;\n}\nconsole.log(sumEven([2, 3, 4]));`,
    expectedOutput: '6',
    explanation: 'n % 2 === 1 summed odd numbers instead of even numbers (n % 2 === 0).',
  },
];

export default function BugHunterPage({
  academicYear = 1,
  solvedBugs = [],
  onSolveBug,
}) {
  const defaultDiff =
    academicYear === 1 ? 'Beginner' : academicYear === 2 ? 'Intermediate' : 'All';
  const [diffFilter, setDiffFilter] = useState(defaultDiff);

  const visibleBugs =
    diffFilter === 'All'
      ? BUG_CHALLENGES
      : BUG_CHALLENGES.filter((b) => b.difficulty === diffFilter);

  const [selectedId, setSelectedId] = useState(visibleBugs[0]?.id || BUG_CHALLENGES[0].id);
  const bug =
    visibleBugs.find((b) => b.id === selectedId) || visibleBugs[0] || BUG_CHALLENGES[0];

  const [identifiedLine, setIdentifiedLine] = useState(null);
  const [codeDraft, setCodeDraft] = useState(bug.buggyCode);
  const [runResult, setRunResult] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setIdentifiedLine(null);
    setCodeDraft(bug.buggyCode);
    setRunResult(null);
    setFeedback(null);
  }, [bug.id]);

  function handleValidateFix() {
    if (identifiedLine === null) {
      setFeedback({
        ok: false,
        text: 'Step 1: Select which line contains the bug before validating your fix.',
      });
      return;
    }
    if (identifiedLine !== bug.correctLineIdx) {
      setFeedback({
        ok: false,
        text: 'Check Step 1 again — that line is not where the main bug lives.',
      });
      return;
    }

    const res = executeCode(bug.language, codeDraft);
    setRunResult(res);
    const out = res.outputLines.join('\n').trim();

    if (res.status === 'success' && out === bug.expectedOutput) {
      setFeedback({
        ok: true,
        text: `Bug squashed! Output "${out}" verified. ${bug.explanation} (+35 XP)`,
      });
      onSolveBug?.(bug.id);
    } else {
      setFeedback({
        ok: false,
        text:
          res.status === 'error'
            ? 'Your code still has an error. Check the console output below.'
            : `Expected output "${bug.expectedOutput}", but got "${out}".`,
      });
    }
  }

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Bug size={22} /> Bug Hunter — Shared Debugging Arena
          </h1>
          <p className="fy-hero-sub">
            Identify the faulty line, fix the bug in the editor, and execute to verify the corrected output. Difficulty scales with your academic year ({academicYear === 1 ? 'Beginner' : `Year ${academicYear}`}).
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {solvedBugs.length} / {BUG_CHALLENGES.length}
            </strong>
            <span>Bugs Fixed</span>
          </div>
        </div>
      </div>

      <div className="fy-tabs-row">
        {['Beginner', 'Intermediate', 'Advanced', 'All'].map((d) => (
          <button
            key={d}
            type="button"
            className={`fy-tab-btn ${diffFilter === d ? 'active' : ''}`}
            onClick={() => {
              setDiffFilter(d);
              const nextList =
                d === 'All' ? BUG_CHALLENGES : BUG_CHALLENGES.filter((b) => b.difficulty === d);
              if (nextList[0]) setSelectedId(nextList[0].id);
            }}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="pf-workspace-grid">
        <aside className="fy-card pf-topic-sidebar">
          <h3 className="pf-sidebar-heading">Debugging Challenges</h3>
          <div className="pf-topic-list">
            {visibleBugs.map((item, idx) => {
              const solved = solvedBugs.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pf-topic-item ${item.id === bug.id ? 'active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="pf-topic-num">{idx + 1}</span>
                  <span className="pf-topic-name">{item.title}</span>
                  {solved && <CheckCircle2 size={15} className="pf-done-icon" />}
                </button>
              );
            })}
          </div>
        </aside>

        <section className="fy-card pf-lesson-pane">
          <div className="pf-lesson-head">
            <div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="fy-badge fy-badge-red">{bug.category}</span>
                <span className="fy-badge fy-badge-blue">{bug.difficulty}</span>
                <span className="fy-badge fy-badge-purple">{bug.language.toUpperCase()}</span>
              </div>
              <h2 className="pf-lesson-title">{bug.title}</h2>
            </div>
            {solvedBugs.includes(bug.id) && (
              <span className="fy-badge fy-badge-green">
                <CheckCircle2 size={13} /> Fixed
              </span>
            )}
          </div>

          <div>
            <span className="pf-section-label">Step 1: Identify the Incorrect Line</span>
            <div className="adv-options-list">
              {bug.buggyLineOptions.map((lineText, idx) => (
                <button
                  key={lineText}
                  type="button"
                  className={`adv-option-btn ${identifiedLine === idx ? 'selected' : ''}`}
                  onClick={() => setIdentifiedLine(idx)}
                >
                  <code>{lineText}</code>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="pf-section-label">
              Step 2: Fix the Code (Expected Output: {bug.expectedOutput})
            </span>
            <textarea
              className="pf-code-editor"
              rows={7}
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              spellCheck={false}
            />
            <div className="pf-editor-actions">
              <button
                type="button"
                className="fy-btn fy-btn-primary"
                onClick={handleValidateFix}
              >
                <Play size={14} /> Run &amp; Verify Fix
              </button>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => {
                  setCodeDraft(bug.buggyCode);
                  setRunResult(null);
                  setFeedback(null);
                }}
              >
                <RotateCcw size={14} /> Reset Buggy Code
              </button>
            </div>
          </div>

          {runResult && (
            <div className="pf-console-box">
              <div className="pf-console-title">Execution Output</div>
              <pre className="pf-console-lines">{runResult.outputLines.join('\n')}</pre>
            </div>
          )}

          {feedback && (
            <div className={`fy-feedback-box ${feedback.ok ? 'success' : 'error'}`}>
              {feedback.ok ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              {feedback.text}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
