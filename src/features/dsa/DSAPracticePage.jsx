import React, { useState, useMemo } from 'react';
import { Code2, CheckCircle2, Play, Sparkles, Terminal, Layers } from 'lucide-react';
import { PRACTICE_CODING_PROBLEMS } from '../../data/placementSystemData';
import '../../styles/modulesCommon.css';

const DSA_TOPICS = [
  { id: 'all', label: 'All Topics' },
  { id: 'Arrays & Hashing', label: 'Arrays & Hashing' },
  { id: 'Strings', label: 'Strings' },
  { id: 'Stacks', label: 'Stacks & Queues' },
  { id: 'Trees & BFS', label: 'Trees & BFS' },
  { id: 'Graphs & DFS', label: 'Graphs & DFS' },
];

export default function DSAPracticePage({
  student,
  onOpenCodingProblem,
  onRecordCodingSolve,
  onNavigate,
}) {
  const [topicFilter, setTopicFilter] = useState('all');
  const [diffFilter, setDiffFilter] = useState('All');
  const [selectedLang, setSelectedLang] = useState('Java');

  const cs = student?.codingStats || {
    attempted: 0,
    solved: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    accuracy: 78,
    solvedProblemIds: [],
  };
  const solvedIds = Array.isArray(cs.solvedProblemIds) ? cs.solvedProblemIds : [];

  const filtered = useMemo(() => {
    return PRACTICE_CODING_PROBLEMS.filter((p) => {
      if (topicFilter !== 'all' && !p.topic.toLowerCase().includes(topicFilter.toLowerCase().split(' ')[0])) {
        return false;
      }
      if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
      return true;
    });
  }, [topicFilter, diffFilter]);

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Code2 size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />DSA Practice Arena</h1>
          <p>Master Data Structures &amp; Algorithms across Arrays, Stacks, Trees, Graphs, and Dynamic Programming.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn secondary" onClick={() => onNavigate?.('/codex-lab')}>
            <Sparkles size={15} /> CodeX Lab
          </button>
          <button type="button" className="np-hero-btn" onClick={() => onNavigate?.('/ide')}>
            <Terminal size={15} /> Open IDE
          </button>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><Code2 size={18} /></span>
          <div><strong className="np-kpi-val">{cs.solved || 0}</strong><span className="np-kpi-label">Total Problems Solved</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><CheckCircle2 size={18} /></span>
          <div><strong className="np-kpi-val">{cs.easy || 0} / {cs.medium || 0} / {cs.hard || 0}</strong><span className="np-kpi-label">Easy / Med / Hard</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple"><Layers size={18} /></span>
          <div><strong className="np-kpi-val">{cs.accuracy || 0}%</strong><span className="np-kpi-label">Coding Accuracy</span></div>
        </div>
      </div>

      <section className="np-card">
        <div className="np-card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <h2 className="np-card-title">Topic-Wise DSA Problem Set</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select className="np-select" value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)}>
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <select className="np-select" value={selectedLang} onChange={(e) => setSelectedLang(e.target.value)}>
              <option value="Java">Java</option>
              <option value="Python">Python</option>
              <option value="C++">C++</option>
              <option value="JavaScript">JavaScript</option>
            </select>
          </div>
        </div>

        <div className="np-tabs" style={{ marginBottom: 14 }}>
          {DSA_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`np-tab ${topicFilter === t.id ? 'active' : ''}`}
              onClick={() => setTopicFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 12 }}>
          {filtered.map((prob) => {
            const isSolved = solvedIds.includes(prob.id);
            return (
              <div
                key={prob.id}
                style={{
                  padding: 15,
                  borderRadius: 12,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 14 }}>{prob.title}</strong>
                    <span className={`np-pill ${prob.difficulty === 'Easy' ? 'green' : prob.difficulty === 'Medium' ? 'amber' : 'red'}`}>
                      {prob.difficulty}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    Topic: {prob.topic} • +{prob.xp} XP
                  </div>
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', margin: '8px 0 6px' }}>{prob.prompt}</p>
                  <div style={{ fontSize: 11.5, background: '#ffffff', padding: '6px 9px', borderRadius: 6, border: '1px solid var(--border-light)' }}>
                    <code>Input: {prob.sampleInput} → Output: {prob.sampleOutput}</code>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="np-btn-primary"
                    onClick={() => onOpenCodingProblem?.(prob.id)}
                  >
                    <Play size={13} /> Solve in Editor
                  </button>
                  <button
                    type="button"
                    className="np-btn-outline"
                    onClick={() => onRecordCodingSolve?.(student?.registerNumber, prob, selectedLang)}
                  >
                    {isSolved ? 'Solved ✓' : 'Mark Solved'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
