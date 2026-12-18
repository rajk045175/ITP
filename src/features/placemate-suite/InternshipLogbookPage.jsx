import React, { useState, useMemo } from 'react';
import { BookOpen, Plus, CheckCircle2, XCircle, Clock, MessageSquare } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

const STATUS_PILL = { Approved: 'green', Pending: 'amber', 'Needs Revision': 'red' };

export default function InternshipLogbookPage({ user, userRole = 'student', onNotify }) {
  const isReviewer = ['faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'admin'].includes(userRole);
  const [entries, setEntries] = useState(() => sriganthService.getLogbookEntries());
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [reviewComment, setReviewComment] = useState({});
  const [form, setForm] = useState({
    company: 'Zoho Corporation',
    entry_date: new Date().toISOString().slice(0, 10),
    period_type: 'Weekly',
    tasks_done: '',
    skills_used: 'React, JavaScript, SQL',
    hours_worked: 35,
    learnings: '',
    attachment_name: '',
  });

  const filtered = useMemo(() => {
    return entries.filter((e) => (filterStatus === 'All' ? true : e.status === filterStatus));
  }, [entries, filterStatus]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.tasks_done.trim()) return;
    sriganthService.addLogbookEntry({
      ...form,
      student_name: user?.name || 'MURUGAN',
      roll_number: user?.registerNumber || '19112022',
    });
    setEntries(sriganthService.getLogbookEntries());
    setShowForm(false);
    setForm({ ...form, tasks_done: '', learnings: '', attachment_name: '' });
    onNotify?.('Internship logbook entry submitted for mentor review.');
  }

  function handleReview(id, status) {
    const updated = sriganthService.reviewLogbookEntry(id, status, reviewComment[id] || '', user?.name);
    setEntries([...updated]);
    setReviewComment((p) => ({ ...p, [id]: '' }));
    onNotify?.(`Logbook entry marked as ${status}.`);
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><BookOpen size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Internship Logbook</h1>
          <p>Log weekly internship milestones, hours worked, skills applied, and receive mentor feedback.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn" onClick={() => setShowForm((v) => !v)}>
            <Plus size={15} /> {showForm ? 'Close Form' : 'New Log Entry'}
          </button>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><BookOpen size={18} /></span>
          <div><strong className="np-kpi-val">{entries.length}</strong><span className="np-kpi-label">Total Logs</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><CheckCircle2 size={18} /></span>
          <div><strong className="np-kpi-val">{entries.filter((e) => e.status === 'Approved').length}</strong><span className="np-kpi-label">Approved</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber"><Clock size={18} /></span>
          <div><strong className="np-kpi-val">{entries.filter((e) => e.status === 'Pending').length}</strong><span className="np-kpi-label">Pending Review</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple"><Clock size={18} /></span>
          <div><strong className="np-kpi-val">{entries.reduce((s, e) => s + (Number(e.hours_worked) || 0), 0)} hrs</strong><span className="np-kpi-label">Logged Hours</span></div>
        </div>
      </div>

      {showForm && (
        <form className="np-card" onSubmit={handleSubmit}>
          <div className="np-card-header">
            <h2 className="np-card-title">Submit Weekly / Daily Log</h2>
          </div>
          <div className="np-form-grid">
            <div className="np-field">
              <label>Company / Organization</label>
              <input className="np-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
            </div>
            <div className="np-field">
              <label>Entry Date</label>
              <input className="np-input" type="date" value={form.entry_date} onChange={(e) => setForm({ ...form, entry_date: e.target.value })} required />
            </div>
            <div className="np-field">
              <label>Period Type</label>
              <select className="np-select" value={form.period_type} onChange={(e) => setForm({ ...form, period_type: e.target.value })}>
                <option>Weekly</option>
                <option>Daily</option>
                <option>Milestone</option>
              </select>
            </div>
            <div className="np-field">
              <label>Hours Worked</label>
              <input className="np-input" type="number" min="1" max="80" value={form.hours_worked} onChange={(e) => setForm({ ...form, hours_worked: Number(e.target.value) })} />
            </div>
          </div>
          <div className="np-field" style={{ marginTop: 12 }}>
            <label>Tasks Completed</label>
            <textarea className="np-textarea" rows={2} value={form.tasks_done} onChange={(e) => setForm({ ...form, tasks_done: e.target.value })} required placeholder="Describe tasks implemented or bugs fixed..." />
          </div>
          <div className="np-form-grid" style={{ marginTop: 12 }}>
            <div className="np-field">
              <label>Skills Used (comma-separated)</label>
              <input className="np-input" value={form.skills_used} onChange={(e) => setForm({ ...form, skills_used: e.target.value })} />
            </div>
            <div className="np-field">
              <label>Attachment Name (optional)</label>
              <input className="np-input" value={form.attachment_name} onChange={(e) => setForm({ ...form, attachment_name: e.target.value })} placeholder="Week6_Report.pdf" />
            </div>
          </div>
          <div className="np-field" style={{ marginTop: 12 }}>
            <label>Key Learnings</label>
            <textarea className="np-textarea" rows={2} value={form.learnings} onChange={(e) => setForm({ ...form, learnings: e.target.value })} placeholder="Key engineering takeaways..." />
          </div>
          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="submit" className="np-btn-primary">Submit Log Entry</button>
          </div>
        </form>
      )}

      <div className="dashboard-tabs-row">
        {['All', 'Pending', 'Approved', 'Needs Revision'].map((st) => (
          <button key={st} type="button" className={`dashboard-tab-btn ${filterStatus === st ? 'active' : ''}`} onClick={() => setFilterStatus(st)}>
            {st}
          </button>
        ))}
      </div>

      <div className="np-two-col-grid">
        {filtered.map((entry) => (
          <article key={entry.id} className="np-item-card">
            <div className="np-item-head">
              <div>
                <strong style={{ fontSize: 15, color: 'var(--text-primary)' }}>{entry.company} — {entry.period_type}</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {entry.student_name} ({entry.roll_number}) • {entry.entry_date} • {entry.hours_worked} hrs
                </div>
              </div>
              <span className={`np-pill ${STATUS_PILL[entry.status] || 'slate'}`}>{entry.status}</span>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}><strong>Tasks:</strong> {entry.tasks_done}</p>
            {entry.learnings && <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}><strong>Learnings:</strong> {entry.learnings}</p>}
            <div className="np-chip-list">
              {(entry.skills_used || []).map((sk) => <span key={sk} className="np-chip">{sk}</span>)}
            </div>
            {(entry.comments || []).length > 0 && (
              <div className="np-alert-info">
                <strong style={{ fontSize: 12 }}><MessageSquare size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Mentor Feedback:</strong>
                {entry.comments.map((c) => (
                  <div key={c.id} style={{ fontSize: 12.5, marginTop: 4 }}>
                    <strong>{c.author_name}:</strong> {c.comment}
                  </div>
                ))}
              </div>
            )}
            {isReviewer && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 'auto', paddingTop: 6 }}>
                <input
                  className="np-input"
                  style={{ flex: 1 }}
                  placeholder="Add mentor review note..."
                  value={reviewComment[entry.id] || ''}
                  onChange={(e) => setReviewComment((p) => ({ ...p, [entry.id]: e.target.value }))}
                />
                <button type="button" className="np-btn-primary" onClick={() => handleReview(entry.id, 'Approved')}>
                  <CheckCircle2 size={14} /> Approve
                </button>
                <button type="button" className="np-btn-outline" onClick={() => handleReview(entry.id, 'Needs Revision')}>
                  <XCircle size={14} /> Revise
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
