import React, { useState } from 'react';
import { Share2, Plus, ExternalLink, CheckCircle2 } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

export default function AlumniReferralsPage({ user, userRole = 'student', onNotify }) {
  const canPost = ['alumni', 'faculty', 'admin', 'hr', 'coordinator'].includes(userRole);
  const [referrals, setReferrals] = useState(() => sriganthService.getReferrals());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company_name: '',
    role_title: '',
    description: '',
    eligibility: 'CGPA >= 7.0, No active arrears',
    contact_info: user?.email || '',
    apply_link: '',
    deadline: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  });

  const studentName = user?.name || 'MURUGAN';

  function handleCreate(e) {
    e.preventDefault();
    if (!form.company_name.trim() || !form.role_title.trim()) return;
    sriganthService.createReferral({
      ...form,
      author_name: user?.name || 'Alumni Mentor',
      author_role: userRole,
    });
    setReferrals(sriganthService.getReferrals());
    setShowForm(false);
    setForm({ ...form, company_name: '', role_title: '', description: '', apply_link: '' });
    onNotify?.('Alumni referral opportunity published.');
  }

  function handleApply(id) {
    const updated = sriganthService.applyReferral(id, studentName);
    setReferrals([...updated]);
    onNotify?.('Referral interest submitted!');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Share2 size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Alumni Referrals</h1>
          <p>Exclusive job and internship referrals shared by SRIT alumni and placement partners.</p>
        </div>
        {canPost && (
          <div className="np-mod-hero-actions">
            <button type="button" className="np-hero-btn" onClick={() => setShowForm((v) => !v)}>
              <Plus size={15} /> {showForm ? 'Cancel' : 'Post Referral'}
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <form className="np-card" onSubmit={handleCreate}>
          <div className="np-form-grid">
            <div className="np-field">
              <label>Company Name</label>
              <input className="np-input" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} required />
            </div>
            <div className="np-field">
              <label>Role Title</label>
              <input className="np-input" value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })} required />
            </div>
            <div className="np-field">
              <label>Eligibility</label>
              <input className="np-input" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
            </div>
            <div className="np-field">
              <label>Deadline</label>
              <input className="np-input" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
          </div>
          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Description</label>
            <textarea className="np-textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="np-btn-primary">Publish Referral</button>
          </div>
        </form>
      )}

      <div className="np-two-col-grid">
        {referrals.map((r) => {
          const applied = (r.interests || []).some((i) => i.student_name === studentName);
          return (
            <article key={r.id} className="np-item-card">
              <div className="np-item-head">
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div className="np-company-badge" style={{ background: '#2563eb' }}>
                    {r.company_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <strong style={{ fontSize: 15, color: 'var(--text-primary)' }}>{r.company_name}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.role_title} • Shared by {r.author_name}</div>
                  </div>
                </div>
                <span className="np-pill blue">Deadline: {r.deadline}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>{r.description}</p>
              <div className="np-meta-row">
                <span><strong>Eligibility:</strong> {r.eligibility}</span>
                <span><strong>Contact:</strong> {r.contact_info}</span>
                <span><strong>Applicants:</strong> {(r.interests || []).length}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                <button
                  type="button"
                  className={applied ? 'np-btn-outline' : 'np-btn-primary'}
                  disabled={applied}
                  onClick={() => handleApply(r.id)}
                >
                  {applied ? <><CheckCircle2 size={14} /> Applied for Referral</> : 'Request Referral'}
                </button>
                {r.apply_link && (
                  <a href={r.apply_link} target="_blank" rel="noreferrer" className="np-btn-outline">
                    <ExternalLink size={14} /> Careers Link
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
