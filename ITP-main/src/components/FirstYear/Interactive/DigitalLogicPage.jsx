import React, { useState } from 'react';
import { Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import './InteractivePages.css';

export default function DigitalLogicPage({ progress, onCompleteChallenge }) {
  // Interactive 8-bit Binary <-> Decimal Converter
  const [bits, setBits] = useState([0, 0, 0, 0, 1, 0, 1, 0]); // 10
  const [decimalInput, setDecimalInput] = useState('10');

  // Logic Gates state
  const [inputA, setInputA] = useState(1);
  const [inputB, setInputB] = useState(0);

  // Interactive Circuit Challenges
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challengeFeedback, setChallengeFeedback] = useState(null);

  const decimalValue = bits.reduce(
    (sum, bit, idx) => sum + bit * Math.pow(2, 7 - idx),
    0
  );
  const binaryString = bits.join('');

  function toggleBit(idx) {
    setBits((prev) => {
      const next = [...prev];
      next[idx] = next[idx] === 1 ? 0 : 1;
      const val = next.reduce((s, b, i) => s + b * Math.pow(2, 7 - i), 0);
      setDecimalInput(String(val));
      return next;
    });
  }

  function handleDecimalChange(val) {
    setDecimalInput(val);
    const num = Number(val);
    if (!Number.isNaN(num) && num >= 0 && num <= 255) {
      const bin = Math.floor(num).toString(2).padStart(8, '0');
      setBits(bin.split('').map(Number));
    }
  }

  const andOut = inputA & inputB;
  const orOut = inputA | inputB;
  const notAOut = inputA === 1 ? 0 : 1;
  // Half Adder: Sum = A XOR B, Carry = A AND B
  const halfAdderSum = inputA ^ inputB;
  const halfAdderCarry = inputA & inputB;

  const completed = progress?.digitalLogicCompleted || [];

  function verifyLabTask(taskId, isValid, successMsg, failMsg) {
    if (isValid) {
      setChallengeFeedback({ ok: true, text: successMsg });
      onCompleteChallenge(taskId);
    } else {
      setChallengeFeedback({ ok: false, text: failMsg });
    }
  }

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Cpu size={22} /> Digital Logic Playground
          </h1>
          <p className="fy-hero-sub">
            Explore how computers think in binary! Toggle bits, convert between decimal and binary, and simulate AND, OR, NOT gates and circuits live.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>{completed.length} / 3</strong>
            <span>Lab Tasks Cleared</span>
          </div>
        </div>
      </div>

      {/* Binary <-> Decimal Converter */}
      <div className="fy-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <h2 className="fy-card-title">8-Bit Binary &amp; Decimal Converter</h2>
            <p className="fy-card-sub">
              Click any bit below to toggle between 0 and 1, or type a decimal number (0–255).
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label htmlFor="dl-dec-input" style={{ fontSize: 13, fontWeight: 600 }}>
              Decimal:
            </label>
            <input
              id="dl-dec-input"
              type="number"
              min={0}
              max={255}
              value={decimalInput}
              onChange={(e) => handleDecimalChange(e.target.value)}
              style={{
                width: 90,
                padding: '7px 10px',
                borderRadius: 8,
                border: '1px solid var(--border-color)',
                fontWeight: 700,
                fontSize: 15,
              }}
            />
          </div>
        </div>

        <div className="dl-bits-row">
          {bits.map((bit, idx) => {
            const weight = Math.pow(2, 7 - idx);
            return (
              <button
                key={idx}
                type="button"
                className={`dl-bit-btn ${bit === 1 ? 'on' : ''}`}
                onClick={() => toggleBit(idx)}
              >
                <span className="dl-bit-val">{bit}</span>
                <span className="dl-bit-weight">{weight}</span>
              </button>
            );
          })}
        </div>

        <div className="fy-feedback-box info">
          <strong>Binary:</strong> <code>{binaryString}</code> &nbsp;|&nbsp;{' '}
          <strong>Decimal:</strong> <code>{decimalValue}</code> &nbsp;|&nbsp;{' '}
          <strong>Hex:</strong> <code>0x{decimalValue.toString(16).toUpperCase().padStart(2, '0')}</code>
        </div>
      </div>

      {/* Logic Gates Simulator */}
      <div className="fy-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div>
            <h2 className="fy-card-title">Interactive Logic Gates &amp; Half-Adder Circuit</h2>
            <p className="fy-card-sub">
              Toggle Inputs A and B to observe AND, OR, NOT, and Half-Adder circuit outputs immediately.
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

        <div className="fy-grid-2">
          <div className="dl-gate-box">
            <div>
              <strong>AND Gate (A · B)</strong>
              <p className="fy-card-sub">Outputs 1 only when BOTH A and B are 1.</p>
            </div>
            <span className={`dl-led ${andOut ? 'on' : ''}`}>{andOut}</span>
          </div>

          <div className="dl-gate-box">
            <div>
              <strong>OR Gate (A + B)</strong>
              <p className="fy-card-sub">Outputs 1 if AT LEAST ONE input is 1.</p>
            </div>
            <span className={`dl-led ${orOut ? 'on' : ''}`}>{orOut}</span>
          </div>

          <div className="dl-gate-box">
            <div>
              <strong>NOT Gate (¬A)</strong>
              <p className="fy-card-sub">Inverts Input A (0 → 1, 1 → 0).</p>
            </div>
            <span className={`dl-led ${notAOut ? 'on' : ''}`}>{notAOut}</span>
          </div>

          <div className="dl-gate-box">
            <div>
              <strong>Half-Adder Circuit (A + B)</strong>
              <p className="fy-card-sub">
                Sum (A XOR B) = <strong>{halfAdderSum}</strong>, Carry (A AND B) ={' '}
                <strong>{halfAdderCarry}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className={`dl-led ${halfAdderSum ? 'on' : ''}`} title="Sum">
                {halfAdderSum}
              </span>
              <span className={`dl-led ${halfAdderCarry ? 'on' : ''}`} title="Carry">
                {halfAdderCarry}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Verification Tasks */}
      <div className="fy-card">
        <h2 className="fy-card-title">Hands-On Verification Tasks</h2>
        <div className="fy-grid-3" style={{ marginTop: 12 }}>
          <div className="pf-quiz-card">
            <p className="pf-quiz-q">1. Set the 8-bit Converter to Decimal 42</p>
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={() =>
                verifyLabTask(
                  'dl-task-1',
                  decimalValue === 42,
                  'Task 1 passed! 42 in binary is 00101010 (+25 XP).',
                  `Current decimal is ${decimalValue}. Adjust bits to reach 42.`
                )
              }
            >
              {completed.includes('dl-task-1') ? 'Verified ✓' : 'Verify Converter'}
            </button>
          </div>

          <div className="pf-quiz-card">
            <p className="pf-quiz-q">2. Make Half-Adder Carry = 1</p>
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={() =>
                verifyLabTask(
                  'dl-task-2',
                  halfAdderCarry === 1,
                  'Task 2 passed! Carry is 1 only when A = 1 and B = 1 (+25 XP).',
                  'Set Input A and Input B so the Carry LED turns green (1).'
                )
              }
            >
              {completed.includes('dl-task-2') ? 'Verified ✓' : 'Verify Circuit'}
            </button>
          </div>

          <div className="pf-quiz-card">
            <p className="pf-quiz-q">3. Convert Binary 11111111 to Decimal</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={challengeAnswer}
                onChange={(e) => setChallengeAnswer(e.target.value)}
                placeholder="e.g. 128"
                style={{
                  width: 90,
                  padding: '6px 10px',
                  borderRadius: 7,
                  border: '1px solid var(--border-color)',
                }}
              />
              <button
                type="button"
                className="fy-btn fy-btn-primary"
                onClick={() =>
                  verifyLabTask(
                    'dl-task-3',
                    challengeAnswer.trim() === '255',
                    'Task 3 passed! 11111111 = 255 (+25 XP).',
                    'Try summing all 8 bit weights: 128+64+32+16+8+4+2+1.'
                  )
                }
              >
                Check
              </button>
            </div>
          </div>
        </div>

        {challengeFeedback && (
          <div
            className={`fy-feedback-box ${challengeFeedback.ok ? 'success' : 'error'}`}
            style={{ marginTop: 12 }}
          >
            {challengeFeedback.ok ? (
              <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            ) : (
              <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            )}
            {challengeFeedback.text}
          </div>
        )}
      </div>
    </div>
  );
}
