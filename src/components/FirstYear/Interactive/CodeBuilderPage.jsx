import React, { useState, useEffect } from 'react';
import {
  Blocks,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  GripVertical,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import './InteractivePages.css';

const BLOCK_CATEGORIES = {
  sequence: { label: 'Sequence', color: '#2563eb', bg: '#eff6ff' },
  variable: { label: 'Variable', color: '#7c3aed', bg: '#f3e8ff' },
  condition: { label: 'Condition', color: '#d97706', bg: '#fef3c7' },
  loop: { label: 'Loop', color: '#0d9488', bg: '#ccfbf1' },
  output: { label: 'Output', color: '#16a34a', bg: '#dcfce7' },
};

const BUILDER_CHALLENGES = [
  {
    id: 'cb-1',
    title: 'Display a Welcome Message',
    description:
      'Arrange the blocks in sequence to initialize the portal name and print "Welcome to NeoPath!".',
    palette: [
      { id: 'b-start', category: 'sequence', text: 'START PROGRAM', code: '// Program Start' },
      { id: 'b-var', category: 'variable', text: 'SET name = "NeoPath"', code: 'const name = "NeoPath";' },
      { id: 'b-out', category: 'output', text: 'PRINT "Welcome to " + name + "!"', code: 'console.log("Welcome to " + name + "!");' },
      { id: 'b-end', category: 'sequence', text: 'END PROGRAM', code: '// Program End' },
    ],
    expectedOrder: ['b-start', 'b-var', 'b-out', 'b-end'],
    simulatedOutput: 'Welcome to NeoPath!',
    mistakeHints: {
      wrongOrder:
        'Variables must be declared before they are used in an Output block, and START/END wrap the sequence.',
      missing: 'Include all 4 blocks: START, SET variable, PRINT output, and END.',
    },
  },
  {
    id: 'cb-2',
    title: 'Calculate Sum of Two Numbers',
    description:
      'Arrange blocks to store a = 15, b = 27, compute sum = a + b, and display the result.',
    palette: [
      { id: 's-a', category: 'variable', text: 'SET a = 15', code: 'const a = 15;' },
      { id: 's-b', category: 'variable', text: 'SET b = 27', code: 'const b = 27;' },
      { id: 's-sum', category: 'variable', text: 'SET sum = a + b', code: 'const sum = a + b;' },
      { id: 's-out', category: 'output', text: 'PRINT "Sum = " + sum', code: 'console.log("Sum = " + sum);' },
    ],
    // Either a then b, or b then a, as long as both precede sum and sum precedes out
    validateOrder: (ids) => {
      if (ids.length !== 4) return { ok: false, msg: 'Use all 4 blocks in your workspace.' };
      const idxA = ids.indexOf('s-a');
      const idxB = ids.indexOf('s-b');
      const idxSum = ids.indexOf('s-sum');
      const idxOut = ids.indexOf('s-out');
      if (idxSum < idxA || idxSum < idxB) {
        return {
          ok: false,
          msg: 'Error: "SET sum = a + b" cannot run before both "a" and "b" are defined.',
        };
      }
      if (idxOut < idxSum) {
        return {
          ok: false,
          msg: 'Error: You tried to PRINT sum before calculating "sum = a + b".',
        };
      }
      return { ok: true };
    },
    simulatedOutput: 'Sum = 42',
  },
  {
    id: 'cb-3',
    title: 'Conditional Pass Check',
    description:
      'Set marks = 72, check IF marks >= 50, and print "Result: Pass".',
    palette: [
      { id: 'c-marks', category: 'variable', text: 'SET marks = 72', code: 'const marks = 72;' },
      { id: 'c-if', category: 'condition', text: 'IF (marks >= 50) THEN', code: 'if (marks >= 50) {' },
      { id: 'c-out', category: 'output', text: '  PRINT "Result: Pass"', code: '  console.log("Result: Pass");' },
      { id: 'c-endif', category: 'sequence', text: 'END IF', code: '}' },
    ],
    expectedOrder: ['c-marks', 'c-if', 'c-out', 'c-endif'],
    simulatedOutput: 'Result: Pass',
    mistakeHints: {
      wrongOrder:
        'First define marks, then open the IF condition, place PRINT inside it, and close with END IF.',
      missing: 'Make sure all 4 blocks are placed in the workspace.',
    },
  },
  {
    id: 'cb-4',
    title: 'Loop Sequence: Repeat 3 Times',
    description:
      'Use a Loop block to repeat printing "Step Complete" 3 times.',
    palette: [
      { id: 'l-init', category: 'variable', text: 'SET count = 3', code: 'const count = 3;' },
      { id: 'l-for', category: 'loop', text: 'REPEAT i = 1 TO count', code: 'for (let i = 1; i <= count; i++) {' },
      { id: 'l-out', category: 'output', text: '  PRINT "Step " + i', code: '  console.log("Step " + i);' },
      { id: 'l-end', category: 'sequence', text: 'END LOOP', code: '}' },
    ],
    expectedOrder: ['l-init', 'l-for', 'l-out', 'l-end'],
    simulatedOutput: 'Step 1\nStep 2\nStep 3',
    mistakeHints: {
      wrongOrder:
        'Initialize count before starting the REPEAT loop, put PRINT inside the loop body, and close with END LOOP.',
      missing: 'Include all 4 blocks to complete the loop structure.',
    },
  },
];

export default function CodeBuilderPage({ progress, onCompleteChallenge }) {
  const [selectedId, setSelectedId] = useState(BUILDER_CHALLENGES[0].id);
  const challenge =
    BUILDER_CHALLENGES.find((c) => c.id === selectedId) || BUILDER_CHALLENGES[0];

  const [workspaceBlocks, setWorkspaceBlocks] = useState([]);
  const [draggedPaletteItem, setDraggedPaletteItem] = useState(null);
  const [draggedWorkspaceIdx, setDraggedWorkspaceIdx] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    setWorkspaceBlocks([]);
    setResult(null);
  }, [challenge.id]);

  const completedIds = progress?.codeBuilderCompleted || [];

  function addBlockToWorkspace(block) {
    if (workspaceBlocks.some((b) => b.id === block.id)) return;
    setWorkspaceBlocks((prev) => [...prev, block]);
    setResult(null);
  }

  function removeBlock(idx) {
    setWorkspaceBlocks((prev) => prev.filter((_, i) => i !== idx));
    setResult(null);
  }

  function moveBlock(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= workspaceBlocks.length) return;
    setWorkspaceBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
    setResult(null);
  }

  function handleDropOnWorkspace(e) {
    e.preventDefault();
    if (draggedPaletteItem) {
      addBlockToWorkspace(draggedPaletteItem);
      setDraggedPaletteItem(null);
    }
  }

  function handleDropOnRow(e, targetIdx) {
    e.preventDefault();
    e.stopPropagation();
    if (draggedPaletteItem) {
      if (!workspaceBlocks.some((b) => b.id === draggedPaletteItem.id)) {
        setWorkspaceBlocks((prev) => {
          const next = [...prev];
          next.splice(targetIdx, 0, draggedPaletteItem);
          return next;
        });
      }
      setDraggedPaletteItem(null);
      return;
    }
    if (draggedWorkspaceIdx !== null && draggedWorkspaceIdx !== targetIdx) {
      setWorkspaceBlocks((prev) => {
        const next = [...prev];
        const [moved] = next.splice(draggedWorkspaceIdx, 1);
        next.splice(targetIdx, 0, moved);
        return next;
      });
      setDraggedWorkspaceIdx(null);
    }
  }

  function handleRunBlocks() {
    const ids = workspaceBlocks.map((b) => b.id);
    if (challenge.validateOrder) {
      const check = challenge.validateOrder(ids);
      if (check.ok) {
        setResult({
          ok: true,
          output: challenge.simulatedOutput,
          msg: 'Block sequence is valid! Program executed cleanly (+30 XP).',
        });
        onCompleteChallenge(challenge.id);
      } else {
        setResult({ ok: false, output: '', msg: check.msg });
      }
      return;
    }

    if (ids.length !== challenge.expectedOrder.length) {
      setResult({
        ok: false,
        output: '',
        msg: challenge.mistakeHints.missing,
      });
      return;
    }

    const exact = ids.every((id, i) => id === challenge.expectedOrder[i]);
    if (exact) {
      setResult({
        ok: true,
        output: challenge.simulatedOutput,
        msg: 'Perfect block sequence! Output verified (+30 XP).',
      });
      onCompleteChallenge(challenge.id);
    } else {
      setResult({
        ok: false,
        output: '',
        msg: challenge.mistakeHints.wrongOrder,
      });
    }
  }

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Blocks size={22} /> Drag-and-Drop Code Builder
          </h1>
          <p className="fy-hero-sub">
            Build working program logic by dragging or clicking Sequence, Variable, Condition, Loop, and Output blocks into the workspace.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {completedIds.length} / {BUILDER_CHALLENGES.length}
            </strong>
            <span>Builds Verified</span>
          </div>
        </div>
      </div>

      <div className="fy-tabs-row">
        {BUILDER_CHALLENGES.map((ch, idx) => {
          const done = completedIds.includes(ch.id);
          return (
            <button
              key={ch.id}
              type="button"
              className={`fy-tab-btn ${selectedId === ch.id ? 'active' : ''}`}
              onClick={() => setSelectedId(ch.id)}
            >
              <span>
                {idx + 1}. {ch.title}
              </span>
              {done && <CheckCircle2 size={14} />}
            </button>
          );
        })}
      </div>

      <div className="fy-card">
        <h2 className="fy-card-title">{challenge.title}</h2>
        <p className="fy-card-sub">{challenge.description}</p>
      </div>

      <div className="cb-builder-grid">
        {/* Palette */}
        <div className="fy-card">
          <h3 className="cb-panel-title">Block Palette (Drag or Click +)</h3>
          <div className="cb-palette-list">
            {challenge.palette.map((block) => {
              const cat = BLOCK_CATEGORIES[block.category];
              const used = workspaceBlocks.some((b) => b.id === block.id);
              return (
                <div
                  key={block.id}
                  draggable={!used}
                  onDragStart={() => setDraggedPaletteItem(block)}
                  className={`cb-block-chip ${used ? 'used' : ''}`}
                  style={{ borderLeftColor: cat.color }}
                >
                  <div className="cb-block-main">
                    <span
                      className="cb-cat-pill"
                      style={{ background: cat.bg, color: cat.color }}
                    >
                      {cat.label}
                    </span>
                    <code className="cb-block-text">{block.text}</code>
                  </div>
                  <button
                    type="button"
                    className="cb-add-btn"
                    disabled={used}
                    onClick={() => addBlockToWorkspace(block)}
                    title="Add block to workspace"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workspace */}
        <div
          className="fy-card cb-workspace-drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnWorkspace}
        >
          <div className="cb-workspace-head">
            <h3 className="cb-panel-title">Program Workspace</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => {
                  setWorkspaceBlocks([]);
                  setResult(null);
                }}
              >
                <RotateCcw size={14} /> Clear
              </button>
              <button
                type="button"
                className="fy-btn fy-btn-primary"
                disabled={workspaceBlocks.length === 0}
                onClick={handleRunBlocks}
              >
                <Play size={14} /> Run Blocks
              </button>
            </div>
          </div>

          {workspaceBlocks.length === 0 ? (
            <div className="cb-empty-drop">
              Drag blocks here or click <strong>+</strong> to assemble your program sequence.
            </div>
          ) : (
            <div className="cb-workspace-list">
              {workspaceBlocks.map((block, idx) => {
                const cat = BLOCK_CATEGORIES[block.category];
                return (
                  <div
                    key={block.id}
                    draggable
                    onDragStart={() => setDraggedWorkspaceIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropOnRow(e, idx)}
                    className="cb-workspace-row"
                    style={{ borderLeftColor: cat.color }}
                  >
                    <GripVertical size={15} className="cb-grip" />
                    <span className="cb-step-num">{idx + 1}</span>
                    <span
                      className="cb-cat-pill"
                      style={{ background: cat.bg, color: cat.color }}
                    >
                      {cat.label}
                    </span>
                    <code className="cb-block-text" style={{ flex: 1 }}>
                      {block.text}
                    </code>
                    <div className="cb-row-actions">
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move block up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, 1)}
                        disabled={idx === workspaceBlocks.length - 1}
                        aria-label="Move block down"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(idx)}
                        aria-label="Remove block"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Generated JS Preview */}
          {workspaceBlocks.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <span className="pf-section-label">Generated Code Preview</span>
              <pre className="fy-code-block">
                {workspaceBlocks.map((b) => b.code).join('\n')}
              </pre>
            </div>
          )}

          {result && (
            <div
              className={`fy-feedback-box ${result.ok ? 'success' : 'error'}`}
              style={{ marginTop: 14 }}
            >
              {result.ok ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              <strong>{result.msg}</strong>
              {result.output && (
                <pre className="cb-sim-out">{result.output}</pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
