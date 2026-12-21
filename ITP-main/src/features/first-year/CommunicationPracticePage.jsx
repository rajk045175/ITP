import React, { useState } from 'react';
import { MessageSquare, CheckCircle2, Sparkles, BookOpen, Send } from 'lucide-react';
import '../../styles/modulesCommon.css';

const GRAMMAR_DRILLS = [
  {
    id: 'g1',
    prompt: 'Choose the correct sentence for a project demo:',
    options: [
      'Each of the modules have been tested.',
      'Each of the modules has been tested.',
      'Each of the module have tested.',
      'Each modules has been tested.',
    ],
    answerIdx: 1,
    tip: '"Each" takes a singular verb ("has").',
  },
  {
    id: 'g2',
    prompt: 'Select the most professional email opening:',
    options: [
      'Hey bro, send me the internship form.',
      'Dear Placement Coordinator, I am writing to inquire about...',
      'Give me details of workshop asap.',
      'Hi, I want info now.',
    ],
    answerIdx: 1,
    tip: 'Professional correspondence uses a polite salutation and clear purpose statement.',
  },
  {
    id: 'g3',
    prompt: 'Pick the closest synonym for "ARTICULATE":',
    options: ['Hesitant', 'Eloquent', 'Vague', 'Silent'],
    answerIdx: 1,
    tip: '"Articulate" and "Eloquent" both mean expressing ideas clearly and fluently.',
  },
];

const SPEAKING_PROMPTS = [
  { id: 'sp1', title: '60-Second Self Introduction', prompt: 'Introduce yourself: Name, branch, programming interests, and one goal for your first year.' },
  { id: 'sp2', title: 'Favorite Technology Explanation', prompt: 'Explain why Python or C is a great starting language in 3–4 clear sentences.' },
  { id: 'sp3', title: 'Teamwork Reflection', prompt: 'Describe how you collaborate with classmates during a lab or mini project.' },
];

export default function CommunicationPracticePage({ student, onRecordCommunication, onNotify }) {
  const [tab, setTab] = useState('grammar');
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [responseText, setResponseText] = useState('');
  const [savedResponses, setSavedResponses] = useState([]);

  const commScore = student?.interviewStats?.communicationScore || 70;
  const activePrompt = SPEAKING_PROMPTS[activePromptIdx];

  function handleCheckGrammar() {
    if (Object.keys(answers).length < GRAMMAR_DRILLS.length) {
      onNotify?.('Please answer all grammar & vocabulary questions.');
      return;
    }
    const correct = GRAMMAR_DRILLS.filter((q) => answers[q.id] === q.answerIdx).length;
    const pct = Math.round((correct / GRAMMAR_DRILLS.length) * 100);
    setChecked(true);
    onRecordCommunication?.(student?.registerNumber, pct);
  }

  function handleSavePitch(e) {
    e.preventDefault();
    const words = responseText.trim().split(/\s+/).filter(Boolean).length;
    if (words < 12) {
      onNotify?.('Write at least 12 words to evaluate clarity and structure.');
      return;
    }
    const score = Math.min(95, 65 + Math.min(30, words));
    setSavedResponses((prev) => [
      { id: Date.now(), title: activePrompt.title, words, score, text: responseText.trim() },
      ...prev,
    ]);
    setResponseText('');
    onRecordCommunication?.(student?.registerNumber, score);
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><MessageSquare size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />English &amp; Communication Practice</h1>
          <p>Strengthen grammar, vocabulary, email etiquette, and clear self-introductions from Year 1.</p>
        </div>
        <div className="np-mod-hero-actions">
          <span className="np-pill green" style={{ background: '#dcfce7', color: '#15803d', fontWeight: 700 }}>
            Communication Score: {commScore}%
          </span>
        </div>
      </div>

      <div className="np-tabs">
        <button type="button" className={`np-tab ${tab === 'grammar' ? 'active' : ''}`} onClick={() => setTab('grammar')}>
          <BookOpen size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />Grammar &amp; Vocabulary
        </button>
        <button type="button" className={`np-tab ${tab === 'speaking' ? 'active' : ''}`} onClick={() => setTab('speaking')}>
          <Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />Self-Intro &amp; Writing Lab
        </button>
      </div>

      {tab === 'grammar' ? (
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Interactive Grammar &amp; Etiquette Drill</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {GRAMMAR_DRILLS.map((item, idx) => (
              <div key={item.id} style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 8 }}>
                  {idx + 1}. {item.prompt}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {item.options.map((opt, optIdx) => {
                    const selected = answers[item.id] === optIdx;
                    const right = checked && optIdx === item.answerIdx;
                    const wrong = checked && selected && optIdx !== item.answerIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={checked}
                        onClick={() => setAnswers((p) => ({ ...p, [item.id]: optIdx }))}
                        style={{
                          textAlign: 'left',
                          padding: '8px 12px',
                          borderRadius: 8,
                          fontSize: 13,
                          border: `1px solid ${right ? '#16a34a' : wrong ? '#dc2626' : selected ? '#2563eb' : 'var(--border-color)'}`,
                          background: right ? '#dcfce7' : wrong ? '#fee2e2' : selected ? '#eff6ff' : '#ffffff',
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {checked && <p style={{ fontSize: 12, color: '#0f766e', marginTop: 8 }}>Tip: {item.tip}</p>}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14 }}>
            {!checked ? (
              <button type="button" className="np-btn-primary" onClick={handleCheckGrammar}>
                Check Answers &amp; Update Score
              </button>
            ) : (
              <button
                type="button"
                className="np-btn-outline"
                onClick={() => {
                  setAnswers({});
                  setChecked(false);
                }}
              >
                Practice Again
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Structured Response &amp; Self-Introduction Builder</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {SPEAKING_PROMPTS.map((sp, i) => (
              <button
                key={sp.id}
                type="button"
                className={`np-tab ${activePromptIdx === i ? 'active' : ''}`}
                onClick={() => setActivePromptIdx(i)}
              >
                {sp.title}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 10 }}>{activePrompt.prompt}</p>
          <form onSubmit={handleSavePitch}>
            <textarea
              className="np-textarea"
              rows={4}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Write your clear, structured response here..."
            />
            <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="np-btn-primary">
                <Send size={14} /> Evaluate &amp; Save Response
              </button>
            </div>
          </form>

          {savedResponses.length > 0 && (
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {savedResponses.map((r) => (
                <div key={r.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ fontSize: 13 }}>{r.title}</strong>
                    <span className="np-pill green"><CheckCircle2 size={12} /> {r.score}% ({r.words} words)</span>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', margin: 0 }}>{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
