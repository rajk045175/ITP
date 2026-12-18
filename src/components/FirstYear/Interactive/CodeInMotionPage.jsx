import React, { useState, useEffect } from 'react';
import {
  PlayCircle,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import './InteractivePages.css';

const VISUALIZER_SCENARIOS = [
  {
    id: 'cim-vars',
    title: 'Variables & Value Swap',
    category: 'Variables',
    lines: [
      'let a = 10;',
      'let b = 25;',
      'let temp = a;',
      'a = b;',
      'b = temp;',
      'console.log(a, b);',
    ],
    steps: [
      { line: 0, vars: { a: 10 }, output: [], explain: 'Variable "a" is initialized with 10.' },
      { line: 1, vars: { a: 10, b: 25 }, output: [], explain: 'Variable "b" is initialized with 25.' },
      { line: 2, vars: { a: 10, b: 25, temp: 10 }, output: [], explain: '"temp" saves a copy of "a" (10) so we do not lose it.' },
      { line: 3, vars: { a: 25, b: 25, temp: 10 }, output: [], explain: '"a" is overwritten with the value of "b" (25).' },
      { line: 4, vars: { a: 25, b: 10, temp: 10 }, output: [], explain: '"b" receives the original value of "a" from "temp" (10).' },
      { line: 5, vars: { a: 25, b: 10, temp: 10 }, output: ['25 10'], explain: 'Program prints the swapped values: 25 10.' },
    ],
  },
  {
    id: 'cim-cond',
    title: 'Conditional Branching',
    category: 'Conditions',
    lines: [
      'let score = 82;',
      'let grade = "";',
      'if (score >= 80) {',
      '  grade = "A";',
      '} else {',
      '  grade = "B";',
      '}',
      'console.log("Grade:", grade);',
    ],
    steps: [
      { line: 0, vars: { score: 82 }, output: [], explain: 'score is set to 82.' },
      { line: 1, vars: { score: 82, grade: '""' }, output: [], explain: 'grade is initialized as an empty string.' },
      { line: 2, vars: { score: 82, grade: '""' }, output: [], explain: 'Condition (82 >= 80) evaluates to TRUE.' },
      { line: 3, vars: { score: 82, grade: '"A"' }, output: [], explain: 'Inside if-branch: grade becomes "A". The else-branch is skipped.' },
      { line: 7, vars: { score: 82, grade: '"A"' }, output: ['Grade: A'], explain: 'Prints "Grade: A" to the console.' },
    ],
  },
  {
    id: 'cim-loop',
    title: 'For Loop Accumulation',
    category: 'Loops',
    lines: [
      'let sum = 0;',
      'for (let i = 1; i <= 3; i++) {',
      '  sum = sum + i;',
      '}',
      'console.log("Total:", sum);',
    ],
    steps: [
      { line: 0, vars: { sum: 0 }, output: [], explain: 'Accumulator "sum" starts at 0.' },
      { line: 1, vars: { sum: 0, i: 1 }, output: [], explain: 'Loop starts: i = 1. Condition (1 <= 3) is TRUE.' },
      { line: 2, vars: { sum: 1, i: 1 }, output: [], explain: 'sum becomes 0 + 1 = 1.' },
      { line: 1, vars: { sum: 1, i: 2 }, output: [], explain: 'i increments to 2. Condition (2 <= 3) is TRUE.' },
      { line: 2, vars: { sum: 3, i: 2 }, output: [], explain: 'sum becomes 1 + 2 = 3.' },
      { line: 1, vars: { sum: 3, i: 3 }, output: [], explain: 'i increments to 3. Condition (3 <= 3) is TRUE.' },
      { line: 2, vars: { sum: 6, i: 3 }, output: [], explain: 'sum becomes 3 + 3 = 6.' },
      { line: 1, vars: { sum: 6, i: 4 }, output: [], explain: 'i increments to 4. Condition (4 <= 3) is FALSE — loop exits.' },
      { line: 4, vars: { sum: 6 }, output: ['Total: 6'], explain: 'Prints final sum: Total: 6.' },
    ],
  },
  {
    id: 'cim-func',
    title: 'Function Call & Return',
    category: 'Functions',
    lines: [
      'function double(n) {',
      '  return n * 2;',
      '}',
      'let x = 7;',
      'let ans = double(x);',
      'console.log(ans);',
    ],
    steps: [
      { line: 0, vars: {}, output: [], explain: 'Function double(n) is registered in memory (not called yet).' },
      { line: 3, vars: { x: 7 }, output: [], explain: 'Execution starts at x = 7.' },
      { line: 4, vars: { x: 7 }, output: [], explain: 'Calling double(7): jumps into function body.' },
      { line: 1, vars: { x: 7, 'n (param)': 7 }, output: [], explain: 'Inside double(): computes 7 * 2 and returns 14.' },
      { line: 4, vars: { x: 7, ans: 14 }, output: [], explain: 'Returned value 14 is stored in ans.' },
      { line: 5, vars: { x: 7, ans: 14 }, output: ['14'], explain: 'Prints 14 to the console.' },
    ],
  },
  {
    id: 'cim-array',
    title: 'Array Indexing & Traversal',
    category: 'Arrays',
    lines: [
      'let nums = [4, 8, 12];',
      'let max = nums[0];',
      'for (let i = 1; i < nums.length; i++) {',
      '  if (nums[i] > max) max = nums[i];',
      '}',
      'console.log("Max:", max);',
    ],
    steps: [
      { line: 0, vars: { nums: '[4, 8, 12]' }, output: [], explain: 'Array nums created with 3 elements at indices 0, 1, 2.' },
      { line: 1, vars: { nums: '[4, 8, 12]', max: 4 }, output: [], explain: 'max starts as nums[0], which is 4.' },
      { line: 2, vars: { nums: '[4, 8, 12]', max: 4, i: 1 }, output: [], explain: 'Loop index i = 1 (< 3).' },
      { line: 3, vars: { nums: '[4, 8, 12]', max: 8, i: 1 }, output: [], explain: 'nums[1] is 8 > 4, so max updates to 8.' },
      { line: 2, vars: { nums: '[4, 8, 12]', max: 8, i: 2 }, output: [], explain: 'Loop index i = 2 (< 3).' },
      { line: 3, vars: { nums: '[4, 8, 12]', max: 12, i: 2 }, output: [], explain: 'nums[2] is 12 > 8, so max updates to 12.' },
      { line: 5, vars: { nums: '[4, 8, 12]', max: 12 }, output: ['Max: 12'], explain: 'Loop finishes and prints Max: 12.' },
    ],
  },
];

export default function CodeInMotionPage({ progress, onCompleteSnippet }) {
  const [selectedId, setSelectedId] = useState(VISUALIZER_SCENARIOS[0].id);
  const scenario =
    VISUALIZER_SCENARIOS.find((s) => s.id === selectedId) || VISUALIZER_SCENARIOS[0];

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const watchedIds = progress?.codeInMotionWatched || [];
  const currentStep = scenario.steps[stepIdx] || scenario.steps[0];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [scenario.id]);

  useEffect(() => {
    if (stepIdx === scenario.steps.length - 1) {
      onCompleteSnippet(scenario.id);
      setIsPlaying(false);
    }
  }, [stepIdx, scenario.id, scenario.steps.length]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= scenario.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1100);
    return () => clearInterval(timer);
  }, [isPlaying, scenario.steps.length]);

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <PlayCircle size={22} /> Code in Motion
          </h1>
          <p className="fy-hero-sub">
            Watch how programs execute line by line. Track variables, conditions, loops, functions, and arrays in real time.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {watchedIds.length} / {VISUALIZER_SCENARIOS.length}
            </strong>
            <span>Visualizations Completed</span>
          </div>
        </div>
      </div>

      <div className="fy-tabs-row">
        {VISUALIZER_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            className={`fy-tab-btn ${selectedId === sc.id ? 'active' : ''}`}
            onClick={() => setSelectedId(sc.id)}
          >
            <span>{sc.title}</span>
            {watchedIds.includes(sc.id) && <CheckCircle2 size={14} />}
          </button>
        ))}
      </div>

      <div className="cim-grid">
        <div className="fy-card">
          <div className="cim-controls">
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              disabled={stepIdx === 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
            >
              <SkipBack size={14} /> Prev
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              disabled={stepIdx >= scenario.steps.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.min(scenario.steps.length - 1, s + 1));
              }}
            >
              Next <SkipForward size={14} />
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
            >
              <RotateCcw size={14} /> Restart
            </button>
            <span className="fy-badge fy-badge-blue" style={{ marginLeft: 'auto' }}>
              Step {stepIdx + 1} / {scenario.steps.length}
            </span>
          </div>

          <div className="cim-code-lines" role="region" aria-label="Execution lines">
            {scenario.lines.map((line, idx) => (
              <div
                key={idx}
                className={`cim-line ${currentStep.line === idx ? 'active' : ''}`}
              >
                <span className="cim-ln">{idx + 1}</span>
                <code>{line}</code>
              </div>
            ))}
          </div>
        </div>

        <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="pf-section-label">Step Explanation</span>
            <div className="fy-feedback-box info">{currentStep.explain}</div>
          </div>

          <div>
            <span className="pf-section-label">Memory / Variables State</span>
            <div className="cim-vars-table">
              {Object.keys(currentStep.vars).length === 0 ? (
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  No variables initialized yet.
                </span>
              ) : (
                Object.entries(currentStep.vars).map(([k, v]) => (
                  <div key={k} className="cim-var-pill">
                    <strong>{k}</strong> = {String(v)}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <span className="pf-section-label">Console Output</span>
            <pre className="pf-console-lines" style={{ borderRadius: 8 }}>
              {currentStep.output.length > 0
                ? currentStep.output.join('\n')
                : '(waiting for print/log statement...)'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
