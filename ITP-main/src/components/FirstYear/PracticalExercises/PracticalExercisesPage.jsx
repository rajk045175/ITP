import React, { useState, useEffect } from 'react';
import {
  Wrench,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Clock,
  Target,
  ArrowLeft,
  ArrowRight,
  Code2,
} from 'lucide-react';
import { executeCode } from '../../../utils/codeRunner';

const PRACTICAL_EXERCISES = [
  {
    id: 'prac-calc',
    title: 'Simple Calculator',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Beginner',
    estimatedTime: '15 mins',
    description:
      'Build a multi-operation arithmetic program supporting addition, subtraction, multiplication, and safe division.',
    objectives: [
      'Implement conditional branching for arithmetic operators in C',
      'Guard against division by zero',
      'Return and log computed results accurately',
    ],
    example: `#include <stdio.h>\n\nint main() {\n    int a = 5, b = 3;\n    printf("%d\\n", a + b);\n    return 0;\n}`,
    instructions:
      'Complete the C program to multiply 12 by 4 and print 48.',
    starterCode: `#include <stdio.h>\n\nint main() {\n    int a = 12, b = 4;\n    printf("%d\\n", a + b);\n    return 0;\n}`,
    expectedOutput: '48',
  },
  {
    id: 'prac-table',
    title: 'Multiplication Table Generator',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Beginner',
    estimatedTime: '15 mins',
    description:
      'Use a C loop to generate consecutive multiples of a given base number.',
    objectives: [
      'Use a for loop for controlled iteration',
      'Multiply the loop index by the base value',
    ],
    example: `#include <stdio.h>\n\nint main() {\n    for (int i = 1; i <= 3; i++) {\n        printf("%d\\n", 2 * i);\n    }\n    return 0;\n}`,
    instructions:
      'Fix the loop body so it prints the first 3 multiples of 5 on separate lines: 5, 10, 15.',
    starterCode: `#include <stdio.h>\n\nint main() {\n    int n = 5;\n    for (int i = 1; i <= 3; i++) {\n        printf("%d\\n", n + i);\n    }\n    return 0;\n}`,
    expectedOutput: '5\n10\n15',
  },
  {
    id: 'prac-numcheck',
    title: 'Number Sign Checker (+ / - / 0)',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Beginner',
    estimatedTime: '15 mins',
    description:
      'Classify an integer as Positive, Negative, or Zero using if / else if / else.',
    objectives: [
      'Chain conditional branches in C',
      'Print the exact classification string',
    ],
    example: `if (x > 0) printf("Positive\\n");`,
    instructions:
      'Update the second branch so num = -7 prints "Negative".',
    starterCode: `#include <stdio.h>\nint main() {\n    int num = -7;\n    if (num > 0) {\n        printf("Positive\\n");\n    } else if (num < 0) {\n        printf("Zero\\n");\n    } else {\n        printf("Zero\\n");\n    }\n    return 0;\n}`,
    expectedOutput: 'Negative',
  },
  {
    id: 'prac-evenodd',
    title: 'Even or Odd Classifier',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Beginner',
    estimatedTime: '15 mins',
    description:
      'Use the modulo operator (%) in C to determine whether an integer is even or odd.',
    objectives: [
      'Apply remainder logic (n % 2 == 0)',
      'Output results with printf',
    ],
    example: `if (4 % 2 == 0) printf("Even\\n");`,
    instructions:
      'Fix the else branch so n = 29 prints "Odd".',
    starterCode: `#include <stdio.h>\n\nint main() {\n    int n = 29;\n    if (n % 2 == 0) {\n        printf("Even\\n");\n    } else {\n        printf("Even\\n");\n    }\n    return 0;\n}`,
    expectedOutput: 'Odd',
  },
  {
    id: 'prac-marks',
    title: 'Student Marks & Average Calculator',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    description:
      'Iterate over an array of subject marks to compute total and average score.',
    objectives: [
      'Accumulate array values in a loop',
      'Compute arithmetic mean accurately',
    ],
    example: `int scores[] = {70, 80};\nprintf("%d\\n", (scores[0] + scores[1]) / 2);`,
    instructions:
      'Calculate the average of marks [80, 90, 85] and print 85.',
    starterCode: `#include <stdio.h>\n\nint main() {\n    int marks[] = {80, 90, 85};\n    int total = 0;\n    for (int i = 0; i < 3; i++) {\n        total = total + marks[i];\n    }\n    printf("%d\\n", 0);\n    return 0;\n}`,
    expectedOutput: '85',
  },
  {
    id: 'prac-form',
    title: 'Basic Email Character Validation',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Intermediate',
    estimatedTime: '20 mins',
    description:
      'Validate a student email string using C character checks.',
    objectives: [
      'Inspect string characters with a loop',
      'Print clear validation status strings',
    ],
    example: `char email[] = "a@b.com";\nprintf("%c\\n", email[1]);`,
    instructions:
      'Fix the C program so "student@srit.edu" prints "Valid" when it contains "@".',
    starterCode: `#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char email[] = "student@srit.edu";\n    int hasAt = 0;\n    for (int i = 0; i < strlen(email); i++) {\n        if (email[i] == '@') hasAt = 1;\n    }\n    printf("%s\\n", hasAt ? "Invalid" : "Invalid");\n    return 0;\n}`,
    expectedOutput: 'Valid',
  },
  {
    id: 'prac-layout',
    title: 'Array Card Data Display',
    language: 'C',
    runnerLang: 'c',
    difficulty: 'Beginner',
    estimatedTime: '20 mins',
    description:
      'Use a C array to display two structured card values.',
    objectives: [
      'Store card text in an array',
      'Print each card using a loop',
    ],
    example: `char cards[][10] = {"Card 1", "Card 2"};\nprintf("%s\\n", cards[0]);`,
    instructions:
      'Print both "Card 1" and "Card 2" from a C array.',
    starterCode: `#include <stdio.h>\n\nint main() {\n    char cards[][10] = {"Card 1", "Card 2"};\n    printf("%s\\n", cards[0]);\n    return 0;\n}`,
    expectedOutput: 'Card 1\nCard 2',
  },
];

export default function PracticalExercisesPage({
  solvedExercises = [],
  onSolveExercise,
}) {
  const [activeExerciseId, setActiveExerciseId] = useState(null);
  const activeExercise = PRACTICAL_EXERCISES.find((e) => e.id === activeExerciseId);

  const [codeDraft, setCodeDraft] = useState('');
  const [runResult, setRunResult] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (activeExercise) {
      setCodeDraft(activeExercise.starterCode);
      setRunResult(null);
      setFeedback(null);
    }
  }, [activeExercise?.id]);

  const completedCount = solvedExercises.length;
  const pct = Math.round((completedCount / PRACTICAL_EXERCISES.length) * 100);

  function handleRunAndValidate() {
    if (!activeExercise) return;
    const res = executeCode(activeExercise.runnerLang, codeDraft);
    setRunResult(res);
    const out = res.outputLines.join('\n').trim();
    if (res.status === 'success' && out === activeExercise.expectedOutput) {
      setFeedback({
        ok: true,
        text: `All checks passed! Output "${out}" verified (+35 XP).`,
      });
      onSolveExercise(activeExercise.id);
    } else {
      setFeedback({
        ok: false,
        text:
          res.status === 'error'
            ? 'Fix the error shown in output.'
            : `Expected "${activeExercise.expectedOutput}", got "${out}".`,
      });
    }
  }

  // Course-Style Exercise Workspace View
  if (activeExercise) {
    const isSolved = solvedExercises.includes(activeExercise.id);
    return (
      <div className="fy-page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="fy-btn fy-btn-secondary"
            onClick={() => setActiveExerciseId(null)}
          >
            <ArrowLeft size={14} /> Back to Practical Exercises
          </button>
          {isSolved && (
            <span className="fy-badge fy-badge-green">
              <CheckCircle2 size={13} /> Exercise Completed
            </span>
          )}
        </div>

        <div className="fy-grid-2">
          <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="fy-badge fy-badge-blue">{activeExercise.language}</span>
              <span className="fy-badge fy-badge-amber">{activeExercise.difficulty}</span>
              <span className="fy-badge fy-badge-purple">
                <Clock size={11} /> {activeExercise.estimatedTime}
              </span>
            </div>
            <h2 className="pf-lesson-title" style={{ margin: 0 }}>
              {activeExercise.title}
            </h2>
            <p className="pf-explanation">{activeExercise.description}</p>

            <div>
              <span className="pf-section-label">Learning Objectives</span>
              <ul className="ps-list">
                {activeExercise.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </div>

            <div>
              <span className="pf-section-label">Reference Example</span>
              <pre className="fy-code-block">{activeExercise.example}</pre>
            </div>

            <div className="fy-feedback-box info">
              <strong>Task Instructions:</strong> {activeExercise.instructions}
            </div>
          </div>

          <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="pf-section-label">Coding Workspace</span>
            <textarea
              className="pf-code-editor"
              rows={11}
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              spellCheck={false}
            />
            <div className="pf-editor-actions" style={{ marginTop: 0 }}>
              <button
                type="button"
                className="fy-btn fy-btn-primary"
                onClick={handleRunAndValidate}
              >
                <Play size={14} /> Run &amp; Validate
              </button>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => {
                  setCodeDraft(activeExercise.starterCode);
                  setRunResult(null);
                  setFeedback(null);
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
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
          </div>
        </div>
      </div>
    );
  }

  // Structured Course-Style Exercises List View
  return (
    <div className="fy-page">
      <div className="fy-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div>
          <h2 className="fy-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wrench size={18} color="#2563eb" /> Practical Programming Exercises
          </h2>
          <p className="fy-card-sub">
            Structured hands-on coding labs with objectives, examples, live execution, and automated output checks.
          </p>
        </div>
        <div style={{ minWidth: 220, flex: '0 1 280px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
            <span>Course Progress</span>
            <span>{completedCount} / {PRACTICAL_EXERCISES.length} ({pct}%)</span>
          </div>
          <div className="fy-progress-bar">
            <div className="fy-progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {PRACTICAL_EXERCISES.map((ex, idx) => {
          const isSolved = solvedExercises.includes(ex.id);
          return (
            <article
              key={ex.id}
              className="fy-card"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <span className="fy-badge fy-badge-blue">
                    <Code2 size={12} /> {ex.language}
                  </span>
                  <span className="fy-badge fy-badge-amber">{ex.difficulty}</span>
                  <span className="fy-badge fy-badge-purple">
                    <Clock size={11} /> {ex.estimatedTime}
                  </span>
                  {isSolved ? (
                    <span className="fy-badge fy-badge-green">
                      <CheckCircle2 size={12} /> Completed
                    </span>
                  ) : (
                    <span className="fy-badge" style={{ background: '#f1f5f9', color: '#475569' }}>
                      Not Started
                    </span>
                  )}
                </div>

                <h3 className="fy-card-title" style={{ margin: 0 }}>
                  {idx + 1}. {ex.title}
                </h3>
                <p className="fy-card-sub">{ex.description}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                  {ex.objectives.map((obj) => (
                    <span key={obj} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Target size={12} color="#2563eb" /> {obj}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`fy-btn ${isSolved ? 'fy-btn-secondary' : 'fy-btn-primary'}`}
                onClick={() => setActiveExerciseId(ex.id)}
              >
                <span>{isSolved ? 'Review Exercise' : 'Start Exercise'}</span>
                <ArrowRight size={14} />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
