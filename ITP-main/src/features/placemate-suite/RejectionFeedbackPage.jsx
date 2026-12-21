import React, { useState } from 'react';
import { ClipboardX, Plus, Sparkles, MessageSquare } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

export default function RejectionFeedbackPage({ user, userRole = 'student', onNotify }) {
  const canFeedback = ['faculty', 'admin', 'hr', 'coordinator', 'mentor', 'tutor'].includes(userRole);
  const [items, setItems] = useState(() => sriganthService.getRejections());
  const [showAdd, setShowAdd] = useState(false);
  const [feedbackDraft, setFeedbackDraft] = useState({});
  const [form, setForm] = useState({
    company_name: '',
    role_title: 'Software Engineer',
    round_failed: 'Technical Round 2',
    rejection_date: new Date().toISOString().slice(0, 10),
    self_reflection: '',
    skill_gaps: 'Dynamic Programming, SQL Joins',
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.company_name.trim()) return;
    sriganthService.addRejection({ ...form, student_name: user?.name || 'MURUGAN' });
    setItems(sriganthService.getRejections());
    setShowAdd(false);
    setForm({ ...form, company_name: '', self_reflection: '' });
    onNotify?.('Rejection reflection logged with AI improvement suggestions.');
  }

  function handleSaveFeedback(id) {
    const txt = (feedbackDraft[id] || '').trim();
    if (!txt) return;
    setItems([...sriganthService.addRejectionFeedback(id, txt)]);
    setFeedbackDraft((p) => ({ ...p, [id]: '' }));
    onNotify?.('Placement officer feedback saved.');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><ClipboardX size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Rejection Feedback &amp; Recovery</h1>
          <p>Log interview outcomes, identify recurring skill gaps, and receive targeted officer &amp; AI recovery plans.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={15} /> {showAdd ? 'Cancel' : 'Log Rejection Reflection'}
          </button>
        </div>
      </div>

      {showAdd && (
        <form className="np-card" onSubmit={handleSubmit}>
          <div className="np-form-grid">
            <div className="np-field"><label>Company</label><input className="np-input" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} required /></div>
            <div className="np-field"><label>Role</label><input className="np-input" value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })} /></div>
            <div className="np-field"><label>Round Faced</label><input className="np-input" value={form.round_failed} onChange={(e) => setForm({ ...form, round_failed: e.target.value })} /></div>
            <div className="np-field"><label>Skill Gaps (comma-separated)</label><input className="np-input" value={form.skill_gaps} onChange={(e) => setForm({ ...form, skill_gaps: e.target.value })} /></div>
          </div>
          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Self Reflection</label>
            <textarea className="np-textarea" rows={2} value={form.self_reflection} onChange={(e) => setForm({ ...form, self_reflection: e.target.value })} required placeholder="What went well and what blocked you?" />
          </div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="np-btn-primary">Save Reflection</button>
          </div>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((r) => (
          <section key={r.id} className="np-card">
            <div className="np-card-header">
              <div>
                <h2 className="np-card-title">{r.company_name} — {r.role_title}</h2>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.student_name} • {r.round_failed} • {r.rejection_date}</span>
              </div>
              <span className="np-pill amber">Recovery Plan</span>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--text-secondary)' }}><strong>Self Reflection:</strong> {r.self_reflection}</p>
            <div className="np-chip-list" style={{ marginBottom: 10 }}>
              {(r.skill_gaps || []).map((g) => <span key={g} className="np-chip">{g}</span>)}
            </div>
            {r.ai_suggestions && (
              <div className="np-alert-info" style={{ marginBottom: 8 }}>
                <Sparkles size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} /><strong>AI Recovery Suggestion:</strong> {r.ai_suggestions}
              </div>
            )}
            {r.officer_feedback && (
              <div style={{ background: 'var(--easy-green-soft)', border: '1px solid #bbf7d0', color: '#14532d', borderRadius: 8, padding: 10, fontSize: 13 }}>
                <MessageSquare size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} /><strong>Officer / Mentor Feedback:</strong> {r.officer_feedback}
              </div>
            )}
            {canFeedback && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <input
                  className="np-input"
                  style={{ flex: 1 }}
                  placeholder="Provide constructive placement officer feedback..."
                  value={feedbackDraft[r.id] || ''}
                  onChange={(e) => setFeedbackDraft((p) => ({ ...p, [r.id]: e.target.value }))}
                />
                <button type="button" className="np-btn-primary" onClick={() => handleSaveFeedback(r.id)}>Save Feedback</button>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
