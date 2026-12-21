import React, { useState, useEffect } from 'react';
import { Brain, CheckCircle2, AlertCircle } from 'lucide-react';

const LOGIC_PUZZLES = [
  {
    id: 'lb-1',
    category: 'Number Series',
    difficulty: 'Easy',
    title: 'Square Progression',
    prompt: 'Find the missing number in the series: 1, 4, 9, 16, ?, 36',
    options: ['20', '24', '25', '28'],
    correctIdx: 2,
    explanation: 'These are consecutive perfect squares: 1², 2², 3², 4², 5² (= 25), 6².',
  },
  {
    id: 'lb-2',
    category: 'Pattern Recognition',
    difficulty: 'Easy',
    title: 'Alternating Step Pattern',
    prompt: 'What comes next: 5, 10, 8, 16, 14, 28, ...?',
    options: ['26', '30', '56', '24'],
    correctIdx: 0,
    explanation: 'The pattern alternates: × 2, then - 2. After 28, subtract 2 → 26.',
  },
  {
    id: 'lb-3',
    category: 'Sequence Arrangement',
    difficulty: 'Medium',
    title: 'Algorithmic Order: Binary Search Prep',
    prompt: 'Which sequence correctly prepares and searches a sorted list for a target?',
    options: [
      'Check middle → Sort list → Repeat',
      'Sort list → Compare middle → Narrow half → Repeat',
      'Delete half → Sort list → Return first',
      'Check random index → Sort list',
    ],
    correctIdx: 1,
    explanation: 'Binary search requires a sorted list first, then repeatedly compares and halves the range.',
  },
  {
    id: 'lb-4',
    category: 'Mathematical Reasoning',
    difficulty: 'Medium',
    title: 'Handshake Problem',
    prompt: 'If 5 students in a lab team each shake hands with every other student once, how many handshakes occur?',
    options: ['5', '10', '15', '20'],
    correctIdx: 1,
    explanation: 'Using n(n - 1) / 2 = 5 × 4 / 2 = 10 handshakes.',
  },
  {
    id: 'lb-5',
    category: 'Programming Logic',
    difficulty: 'Hard',
    title: 'Boolean Truth Evaluation',
    prompt: 'If A = true, B = false, and C = true, what is (!A || B) || (A && C)?',
    options: ['true', 'false', 'null', 'Cannot be determined'],
    correctIdx: 0,
    explanation: '(!A || B) is false, (A && C) is true, and false || true evaluates to true.',
  },
  {
    id: 'lb-6',
    category: 'Logical Puzzle',
    difficulty: 'Hard',
    title: 'Loop Trace Reasoning',
    prompt: 'A counter starts at 1 and doubles every hour. After how many hours does it first exceed 50?',
    options: ['5 hours', '6 hours', '7 hours', '8 hours'],
    correctIdx: 1,
    explanation: '1 → 2 (1h) → 4 (2h) → 8 (3h) → 16 (4h) → 32 (5h) → 64 (6h).',
  },
];

export default function LogicBuilderPage({ solvedPuzzles = [], onSolvePuzzle }) {
  const [difficulty, setDifficulty] = useState('All');
  const filtered =
    difficulty === 'All'
      ? LOGIC_PUZZLES
      : LOGIC_PUZZLES.filter((p) => p.difficulty === difficulty);

  const [selectedId, setSelectedId] = useState(LOGIC_PUZZLES[0].id);
  const puzzle = filtered.find((p) => p.id === selectedId) || filtered[0] || LOGIC_PUZZLES[0];

  const [choice, setChoice] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setChoice(null);
    setFeedback(null);
  }, [puzzle.id]);

  function handleCheck() {
    if (choice === null) return;
    if (choice === puzzle.correctIdx) {
      setFeedback({ ok: true, text: `Correct! ${puzzle.explanation} (+25 XP)` });
      onSolvePuzzle(puzzle.id);
    } else {
      setFeedback({
        ok: false,
        text: 'Not quite. Look closely at the rule or relationship and try again.',
      });
    }
  }

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Brain size={22} /> Logic Builder
          </h1>
          <p className="fy-hero-sub">
            Strengthen your analytical and computational thinking with number series, patterns, sequence logic, and boolean puzzles.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {solvedPuzzles.length} / {LOGIC_PUZZLES.length}
            </strong>
            <span>Puzzles Solved</span>
          </div>
        </div>
      </div>

      <div className="fy-tabs-row">
        {['All', 'Easy', 'Medium', 'Hard'].map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`fy-tab-btn ${difficulty === lvl ? 'active' : ''}`}
            onClick={() => setDifficulty(lvl)}
          >
            {lvl}
          </button>
        ))}
      </div>

      <div className="pf-workspace-grid">
        <aside className="fy-card pf-topic-sidebar">
          <h3 className="pf-sidebar-heading">Logic Exercises</h3>
          <div className="pf-topic-list">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`pf-topic-item ${item.id === puzzle.id ? 'active' : ''}`}
                onClick={() => setSelectedId(item.id)}
              >
                <span className="pf-topic-num">{idx + 1}</span>
                <span className="pf-topic-name">{item.title}</span>
                {solvedPuzzles.includes(item.id) && (
                  <CheckCircle2 size={15} className="pf-done-icon" />
                )}
              </button>
            ))}
          </div>
        </aside>

        <section className="fy-card pf-lesson-pane">
          <div className="pf-lesson-head">
            <div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="fy-badge fy-badge-blue">{puzzle.category}</span>
                <span className="fy-badge fy-badge-amber">{puzzle.difficulty}</span>
              </div>
              <h2 className="pf-lesson-title">{puzzle.title}</h2>
            </div>
            {solvedPuzzles.includes(puzzle.id) && (
              <span className="fy-badge fy-badge-green">
                <CheckCircle2 size={13} /> Solved
              </span>
            )}
          </div>

          <p className="adv-prompt">{puzzle.prompt}</p>

          <div className="adv-options-list">
            {puzzle.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                className={`adv-option-btn ${choice === idx ? 'selected' : ''}`}
                onClick={() => setChoice(idx)}
              >
                {opt}
              </button>
            ))}
          </div>

          <div>
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              disabled={choice === null}
              onClick={handleCheck}
            >
              Submit Answer
            </button>
          </div>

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
