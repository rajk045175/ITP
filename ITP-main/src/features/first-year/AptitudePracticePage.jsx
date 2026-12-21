import React, { useState } from 'react';
import { Brain, CheckCircle2, RotateCcw, Award, Clock, Sparkles } from 'lucide-react';
import { PRACTICE_APTITUDE_TESTS } from '../../data/placementSystemData';
import '../../styles/modulesCommon.css';

const EXTRA_APTITUDE_SETS = [
  ...PRACTICE_APTITUDE_TESTS,
  {
    id: 'apt-number-systems',
    category: 'Number Systems & Percentages',
    durationMinutes: 10,
    questions: [
      { id: 'an-1', q: 'What is 15% of 400 + 25% of 240?', options: ['110', '120', '130', '140'], answerIdx: 1 },
      { id: 'an-2', q: 'Find the remainder when 2^10 is divided by 7.', options: ['1', '2', '4', '6'], answerIdx: 1 },
      { id: 'an-3', q: 'If the price of a laptop rises by 25%, by what % must consumption drop to keep cost unchanged?', options: ['20%', '25%', '15%', '18%'], answerIdx: 0 },
      { id: 'an-4', q: 'HCF of 36, 54, and 90 is:', options: ['9', '12', '18', '27'], answerIdx: 2 },
    ],
  },
];

export default function AptitudePracticePage({ student, onRecordAptitudeTest, onNotify }) {
  const [selectedSetId, setSelectedSetId] = useState(EXTRA_APTITUDE_SETS[0].id);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const activeSet = EXTRA_APTITUDE_SETS.find((s) => s.id === selectedSetId) || EXTRA_APTITUDE_SETS[0];
  const aptStats = student?.aptitudeStats || { testsTaken: 0, avgScore: 0, quant: 70, logical: 70, verbal: 70, history: [] };

  function handleSelectSet(id) {
    setSelectedSetId(id);
    setAnswers({});
    setSubmitted(false);
  }

  function handleSubmitQuiz() {
    if (Object.keys(answers).length < activeSet.questions.length) {
      onNotify?.('Please answer all questions before submitting.');
      return;
    }
    const correct = activeSet.questions.filter((q) => answers[q.id] === q.answerIdx).length;
    const pct = Math.round((correct / activeSet.questions.length) * 100);
    setSubmitted(true);
    onRecordAptitudeTest?.(student?.registerNumber, activeSet.category, pct);
  }

  const scoreCount = activeSet.questions.filter((q) => answers[q.id] === q.answerIdx).length;
  const scorePct = Math.round((scoreCount / activeSet.questions.length) * 100);

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Brain size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Aptitude Practice</h1>
          <p>Build quantitative, logical reasoning, and verbal problem-solving fluency step by step.</p>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><Award size={18} /></span>
          <div><strong className="np-kpi-val">{aptStats.avgScore}%</strong><span className="np-kpi-label">Average Score</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><CheckCircle2 size={18} /></span>
          <div><strong className="np-kpi-val">{aptStats.testsTaken}</strong><span className="np-kpi-label">Quizzes Completed</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple"><Sparkles size={18} /></span>
          <div><strong className="np-kpi-val">{aptStats.quant}% / {aptStats.logical}%</strong><span className="np-kpi-label">Quant / Logical</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber"><Clock size={18} /></span>
          <div><strong className="np-kpi-val">{aptStats.verbal}%</strong><span className="np-kpi-label">Verbal Accuracy</span></div>
        </div>
      </div>

      <div className="np-tabs">
        {EXTRA_APTITUDE_SETS.map((set) => (
          <button
            key={set.id}
            type="button"
            className={`np-tab ${selectedSetId === set.id ? 'active' : ''}`}
            onClick={() => handleSelectSet(set.id)}
          >
            {set.category}
          </button>
        ))}
      </div>

      <section className="np-card">
        <div className="np-card-header">
          <h2 className="np-card-title">{activeSet.category} Practice Set ({activeSet.questions.length} Questions)</h2>
          <span className="np-pill blue">+{35} XP on completion</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {activeSet.questions.map((q, idx) => (
            <div key={q.id} style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>
                Q{idx + 1}. {q.q}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 8 }}>
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  const isCorrect = submitted && optIdx === q.answerIdx;
                  const isWrongChosen = submitted && chosen && optIdx !== q.answerIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      style={{
                        textAlign: 'left',
                        padding: '9px 12px',
                        borderRadius: 8,
                        fontSize: 13,
                        border: `1px solid ${isCorrect ? '#16a34a' : isWrongChosen ? '#dc2626' : chosen ? '#2563eb' : 'var(--border-color)'}`,
                        background: isCorrect ? '#dcfce7' : isWrongChosen ? '#fee2e2' : chosen ? '#eff6ff' : '#ffffff',
                        fontWeight: chosen || isCorrect ? 600 : 400,
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          {submitted ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className={`np-pill ${scorePct >= 60 ? 'green' : 'amber'}`}>
                Scored {scoreCount}/{activeSet.questions.length} ({scorePct}%)
              </span>
              <button type="button" className="np-btn-outline" onClick={() => handleSelectSet(selectedSetId)}>
                <RotateCcw size={14} /> Retake Quiz
              </button>
            </div>
          ) : (
            <button type="button" className="np-btn-primary" onClick={handleSubmitQuiz}>
              Submit &amp; Claim XP
            </button>
          )}
        </div>
      </section>

      {aptStats.history?.length > 0 && (
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Recent Aptitude Attempts</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {aptStats.history.slice(0, 5).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--bg-subtle)', borderRadius: 8, fontSize: 13 }}>
                <span><strong>{h.topic}</strong> • {h.date}</span>
                <span className="np-pill blue">{h.score}%</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
