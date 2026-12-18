import React, { useState } from 'react';
import { Eye, CheckCircle2, AlertCircle, Play, RotateCcw } from 'lucide-react';
import { executeCode } from '../../../utils/codeRunner';
import './InteractivePages.css';

const PREDICT_QUESTIONS = [
  {
    id: 'pred-1',
    title: 'Variable Reassignment',
    category: 'Variable Tracking',
    language: 'python',
    code: `x = 5\ny = 3\nx = x + y\nprint(x * 2)`,
    options: ['10', '13', '16', '8'],
    correctIdx: 2,
    explanation: 'x starts at 5, then becomes 5 + 3 = 8. Finally, print(8 * 2) outputs 16.',
  },
  {
    id: 'pred-2',
    title: 'Conditional Modulo Check',
    category: 'Conditions',
    language: 'javascript',
    code: `let n = 15;\nif (n % 3 === 0 && n % 5 === 0) {\n  console.log("FizzBuzz");\n} else {\n  console.log("Number");\n}`,
    options: ['Number', 'FizzBuzz', '15', 'Error'],
    correctIdx: 1,
    explanation: '15 is divisible by both 3 and 5, so both conditions are true and it prints "FizzBuzz".',
  },
  {
    id: 'pred-3',
    title: 'For Loop Sum',
    category: 'Loop Execution',
    language: 'python',
    code: `total = 1\nfor i in range(1, 4):\n    total = total * i\nprint(total)`,
    options: ['3', '6', '10', '24'],
    correctIdx: 1,
    explanation: 'range(1, 4) yields 1, 2, 3. So total becomes 1 * 1 * 2 * 3 = 6.',
  },
  {
    id: 'pred-4',
    title: 'Array Index Access',
    category: 'Arrays',
    language: 'javascript',
    code: `const arr = [10, 20, 30, 40];\nconsole.log(arr[1] + arr[3]);`,
    options: ['40', '50', '60', '70'],
    correctIdx: 2,
    explanation: 'arr[1] is 20 and arr[3] is 40. Their sum is 60.',
  },
  {
    id: 'pred-5',
    title: 'C Increment Output',
    category: 'Variable Tracking',
    language: 'c',
    code: `#include <stdio.h>\nint main() {\n    int a = 4;\n    a += 6;\n    printf("%d\\n", a / 2);\n    return 0;\n}`,
    options: ['2', '5', '10', '4'],
    correctIdx: 1,
    explanation: 'a becomes 4 + 6 = 10, and 10 / 2 equals 5.',
  },
];

export default function PredictOutputPage({ progress, onRecordPrediction }) {
  const [selectedId, setSelectedId] = useState(PREDICT_QUESTIONS[0].id);
  const question =
    PREDICT_QUESTIONS.find((q) => q.id === selectedId) || PREDICT_QUESTIONS[0];

  const [choice, setChoice] = useState(null);
  const [actualOutput, setActualOutput] = useState(null);

  const answeredMap = progress?.predictAnswered || {};
  const saved = answeredMap[question.id];

  const correctCount = Object.values(answeredMap).filter((a) => a.isCorrect).length;

  function handleSubmit() {
    if (choice === null) return;
    const isCorrect = choice === question.correctIdx;
    const runRes = executeCode(question.language, question.code);
    setActualOutput(runRes.outputLines.join('\n'));
    onRecordPrediction(question.id, choice, isCorrect);
  }

  function handleSelectQuestion(id) {
    setSelectedId(id);
    setChoice(null);
    setActualOutput(null);
  }

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Eye size={22} /> Predict Before You Run
          </h1>
          <p className="fy-hero-sub">
            Sharpen your mental compiler! Read each snippet carefully, predict the exact output, and then run it to verify.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {correctCount} / {PREDICT_QUESTIONS.length}
            </strong>
            <span>Accurate Predictions</span>
          </div>
        </div>
      </div>

      <div className="fy-tabs-row">
        {PREDICT_QUESTIONS.map((q, idx) => {
          const rec = answeredMap[q.id];
          return (
            <button
              key={q.id}
              type="button"
              className={`fy-tab-btn ${selectedId === q.id ? 'active' : ''}`}
              onClick={() => handleSelectQuestion(q.id)}
            >
              <span>
                #{idx + 1} {q.title}
              </span>
              {rec?.isCorrect && <CheckCircle2 size={14} />}
            </button>
          );
        })}
      </div>

      <div className="fy-grid-2">
        <div className="fy-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="fy-badge fy-badge-blue">{question.category}</span>
            <span className="fy-badge fy-badge-purple">
              {question.language.toUpperCase()}
            </span>
          </div>
          <h2 className="fy-card-title" style={{ marginBottom: 10 }}>
            {question.title}
          </h2>
          <pre className="fy-code-block">{question.code}</pre>
        </div>

        <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 className="fy-card-title">What will this program output?</h3>
          <div className="adv-options-list">
            {question.options.map((opt, idx) => {
              const activeChoice = saved ? saved.selectedIdx : choice;
              const isSelected = activeChoice === idx;
              const isCorrect = saved && idx === question.correctIdx;
              const isWrong = saved && isSelected && idx !== question.correctIdx;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(saved)}
                  className={`pf-quiz-opt ${isSelected ? 'selected' : ''} ${
                    isCorrect ? 'correct' : ''
                  } ${isWrong ? 'wrong' : ''}`}
                  onClick={() => setChoice(idx)}
                >
                  <code>{opt}</code>
                </button>
              );
            })}
          </div>

          {!saved ? (
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              disabled={choice === null}
              onClick={handleSubmit}
            >
              <Play size={14} /> Lock Prediction &amp; Run
            </button>
          ) : (
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              onClick={() => {
                setChoice(null);
                setActualOutput(null);
                onRecordPrediction(question.id, null, false, true);
              }}
            >
              <RotateCcw size={14} /> Try Again
            </button>
          )}

          {saved && (
            <div className={`fy-feedback-box ${saved.isCorrect ? 'success' : 'error'}`}>
              {saved.isCorrect ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              <strong>
                {saved.isCorrect
                  ? 'Correct Prediction! (+20 XP)'
                  : `Actual Output: ${question.options[question.correctIdx]}`}
              </strong>
              <p style={{ margin: '6px 0 0' }}>{question.explanation}</p>
              {actualOutput && (
                <pre className="cb-sim-out">Executed Output: {actualOutput}</pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
