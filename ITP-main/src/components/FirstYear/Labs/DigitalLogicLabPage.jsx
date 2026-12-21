import React, { useState } from 'react';
import { Cpu, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import DigitalLogicPage from '../Interactive/DigitalLogicPage';

const GATES_CATALOG = [
  {
    id: 'AND',
    name: 'AND Gate (A · B)',
    desc: 'Outputs 1 only when BOTH A and B are 1.',
    eval: (a, b) => a & b,
  },
  {
    id: 'OR',
    name: 'OR Gate (A + B)',
    desc: 'Outputs 1 when AT LEAST ONE of A or B is 1.',
    eval: (a, b) => a | b,
  },
  {
    id: 'NOT',
    name: 'NOT Gate (¬A)',
    desc: 'Inverts Input A (0 → 1, 1 → 0). Input B is ignored.',
    unary: true,
    eval: (a) => (a === 1 ? 0 : 1),
  },
  {
    id: 'NAND',
    name: 'NAND Gate ¬(A · B)',
    desc: 'Outputs 0 only when BOTH A and B are 1 (inverted AND).',
    eval: (a, b) => ((a & b) === 1 ? 0 : 1),
  },
  {
    id: 'NOR',
    name: 'NOR Gate ¬(A + B)',
    desc: 'Outputs 1 only when BOTH A and B are 0 (inverted OR).',
    eval: (a, b) => ((a | b) === 1 ? 0 : 1),
  },
  {
    id: 'XOR',
    name: 'XOR Gate (A ⊕ B)',
    desc: 'Outputs 1 when A and B are DIFFERENT.',
    eval: (a, b) => a ^ b,
  },
  {
    id: 'XNOR',
    name: 'XNOR Gate ¬(A ⊕ B)',
    desc: 'Outputs 1 when A and B are EQUAL.',
    eval: (a, b) => ((a ^ b) === 1 ? 0 : 1),
  },
];

function LogicGateSimulatorSection({ progress, onCompleteChallenge }) {
  const [inputA, setInputA] = useState(1);
  const [inputB, setInputB] = useState(0);
  const [selectedGateId, setSelectedGateId] = useState('AND');
  const [simFeedback, setSimFeedback] = useState(null);

  const selectedGate =
    GATES_CATALOG.find((g) => g.id === selectedGateId) || GATES_CATALOG[0];

  const truthRows = selectedGate.unary
    ? [
        { a: 0, b: '-', out: selectedGate.eval(0, 0) },
        { a: 1, b: '-', out: selectedGate.eval(1, 0) },
      ]
    : [
        { a: 0, b: 0, out: selectedGate.eval(0, 0) },
        { a: 0, b: 1, out: selectedGate.eval(0, 1) },
        { a: 1, b: 0, out: selectedGate.eval(1, 0) },
        { a: 1, b: 1, out: selectedGate.eval(1, 1) },
      ];

  const halfAdderSum = inputA ^ inputB;
  const halfAdderCarry = inputA & inputB;
  const alarmTriggered = (inputA | inputB) & (inputA ^ inputB); // e.g., sensor mismatch alert

  const completed = progress?.digitalLogicCompleted || [];

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Zap size={22} /> Logic Gate Simulator
          </h1>
          <p className="fy-hero-sub">
            Toggle Inputs A and B to test AND, OR, NOT, NAND, NOR, XOR, and XNOR gates, inspect live truth tables, and simulate basic digital circuits.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className={`fy-btn ${inputA ? 'fy-btn-primary' : 'fy-btn-secondary'}`}
            onClick={() => setInputA((a) => (a ? 0 : 1))}
          >
            Input A = {inputA}
          </button>
          <button
            type="button"
            className={`fy-btn ${inputB ? 'fy-btn-primary' : 'fy-btn-secondary'}`}
            onClick={() => setInputB((b) => (b ? 0 : 1))}
          >
            Input B = {inputB}
          </button>
        </div>
      </div>

      {/* All 7 Gates Live Grid */}
      <div className="fy-grid-3">
        {GATES_CATALOG.map((gate) => {
          const out = gate.eval(inputA, inputB);
          const isSelected = gate.id === selectedGateId;
          return (
            <div
              key={gate.id}
              className="dl-gate-box"
              style={{
                cursor: 'pointer',
                borderColor: isSelected ? 'var(--primary-blue)' : undefined,
                background: isSelected ? 'var(--primary-blue-soft)' : undefined,
              }}
              onClick={() => setSelectedGateId(gate.id)}
            >
              <div style={{ flex: 1 }}>
                <strong>{gate.name}</strong>
                <p className="fy-card-sub">{gate.desc}</p>
              </div>
              <span className={`dl-led ${out ? 'on' : ''}`}>{out}</span>
            </div>
          );
        })}
      </div>

      {/* Interactive Truth Table + Basic Circuit Simulations */}
      <div className="fy-grid-2">
        <div className="fy-card">
          <h2 className="fy-card-title">
            Interactive Truth Table — {selectedGate.name}
          </h2>
          <p className="fy-card-sub" style={{ marginBottom: 12 }}>
            Click any gate card above to inspect its truth table. The highlighted row matches your current inputs (A={inputA}, B={inputB}).
          </p>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 13.5,
              textAlign: 'center',
            }}
          >
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: 8 }}>Input A</th>
                <th style={{ padding: 8 }}>Input B</th>
                <th style={{ padding: 8 }}>Output ({selectedGate.id})</th>
              </tr>
            </thead>
            <tbody>
              {truthRows.map((row, idx) => {
                const isActive =
                  row.a === inputA && (selectedGate.unary || row.b === inputB);
                return (
                  <tr
                    key={idx}
                    style={{
                      background: isActive ? '#dbeafe' : 'transparent',
                      fontWeight: isActive ? 700 : 400,
                      borderBottom: '1px solid var(--border-light)',
                    }}
                  >
                    <td style={{ padding: 8 }}>{row.a}</td>
                    <td style={{ padding: 8 }}>{row.b}</td>
                    <td style={{ padding: 8, color: row.out ? '#16a34a' : '#475569' }}>
                      {row.out}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="fy-card-title">Basic Digital Circuit Simulations</h2>
          <div className="dl-gate-box">
            <div>
              <strong>Half-Adder Circuit (A + B)</strong>
              <p className="fy-card-sub">
                Sum (A XOR B) = <strong>{halfAdderSum}</strong> | Carry (A AND B) ={' '}
                <strong>{halfAdderCarry}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className={`dl-led ${halfAdderSum ? 'on' : ''}`}>{halfAdderSum}</span>
              <span className={`dl-led ${halfAdderCarry ? 'on' : ''}`}>{halfAdderCarry}</span>
            </div>
          </div>

          <div className="dl-gate-box">
            <div>
              <strong>Sensor Mismatch Alert Circuit</strong>
              <p className="fy-card-sub">
                (A OR B) AND (A XOR B) — Triggers when exactly one sensor is active.
              </p>
            </div>
            <span className={`dl-led ${alarmTriggered ? 'on' : ''}`}>{alarmTriggered}</span>
          </div>

          <button
            type="button"
            className="fy-btn fy-btn-primary"
            onClick={() => {
              if (selectedGateId === 'XOR' && selectedGate.eval(inputA, inputB) === 1) {
                setSimFeedback({
                  ok: true,
                  text: 'Verified! XOR outputs 1 when A and B differ (+25 XP).',
                });
                onCompleteChallenge('dl-gate-xor');
              } else {
                setSimFeedback({
                  ok: false,
                  text: 'Challenge: Select the XOR gate and set A and B to different values so Output = 1.',
                });
              }
            }}
          >
            {completed.includes('dl-gate-xor')
              ? 'XOR Circuit Challenge Verified ✓'
              : 'Verify XOR Gate Challenge'}
          </button>

          {simFeedback && (
            <div className={`fy-feedback-box ${simFeedback.ok ? 'success' : 'error'}`}>
              {simFeedback.ok ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              {simFeedback.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DigitalLogicLabPage({ progress, onCompleteChallenge }) {
  const [activeTab, setActiveTab] = useState('playground');

  return (
    <div className="fy-page">
      <div className="fy-card" style={{ padding: '12px 16px' }}>
        <div className="fy-tabs-row" role="tablist" aria-label="Digital Logic Lab Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'playground'}
            className={`fy-tab-btn ${activeTab === 'playground' ? 'active' : ''}`}
            onClick={() => setActiveTab('playground')}
          >
            <Cpu size={15} /> Digital Logic Playground
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'gates'}
            className={`fy-tab-btn ${activeTab === 'gates' ? 'active' : ''}`}
            onClick={() => setActiveTab('gates')}
          >
            <Zap size={15} /> Logic Gate Simulator
          </button>
        </div>
      </div>

      {activeTab === 'playground' ? (
        <DigitalLogicPage
          progress={progress}
          onCompleteChallenge={onCompleteChallenge}
        />
      ) : (
        <LogicGateSimulatorSection
          progress={progress}
          onCompleteChallenge={onCompleteChallenge}
        />
      )}
    </div>
  );
}
