import React, { useState } from 'react';
import { Building2, Plus, Phone, Mail } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

export default function CompanyCrmPage({ userRole = 'student', onNotify }) {
  const canManage = ['admin', 'hr', 'coordinator', 'hod', 'faculty'].includes(userRole);
  const [companies, setCompanies] = useState(() => sriganthService.getCompanies());
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    industry: 'Software & SaaS',
    location: 'Chennai',
    relationship_status: 'Active Partner',
    mou_status: 'In Review',
    avg_package_lpa: 8.0,
    highest_package_lpa: 12.0,
    notes: '',
  });

  function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    sriganthService.createCompany(form);
    setCompanies(sriganthService.getCompanies());
    setShowAdd(false);
    setForm({ ...form, name: '', notes: '' });
    onNotify?.('Company added to Placement CRM.');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Building2 size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Company CRM</h1>
          <p>Recruiter relationships, MoU status, historical package benchmarks, and HR contacts.</p>
        </div>
        {canManage && (
          <div className="np-mod-hero-actions">
            <button type="button" className="np-hero-btn" onClick={() => setShowAdd((v) => !v)}>
              <Plus size={15} /> {showAdd ? 'Cancel' : 'Add Partner Company'}
            </button>
          </div>
        )}
      </div>

      {showAdd && (
        <form className="np-card" onSubmit={handleCreate}>
          <div className="np-form-grid">
            <div className="np-field"><label>Company Name</label><input className="np-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="np-field"><label>Industry</label><input className="np-input" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} /></div>
            <div className="np-field"><label>Location</label><input className="np-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            <div className="np-field"><label>Avg CTC (LPA)</label><input className="np-input" type="number" step="0.5" value={form.avg_package_lpa} onChange={(e) => setForm({ ...form, avg_package_lpa: Number(e.target.value) })} /></div>
          </div>
          <div className="np-field" style={{ marginTop: 10 }}><label>Notes</label><textarea className="np-textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="np-btn-primary">Save Company</button>
          </div>
        </form>
      )}

      <div className="np-two-col-grid">
        {companies.map((c) => (
          <article key={c.id} className="np-item-card">
            <div className="np-item-head">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div className="np-company-badge" style={{ background: '#0f766e' }}>
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <strong style={{ fontSize: 15, color: 'var(--text-primary)' }}>{c.name}</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.industry} • {c.location}</div>
                </div>
              </div>
              <span className="np-pill green">{c.relationship_status}</span>
            </div>
            <div className="np-meta-row">
              <span><strong>MoU:</strong> {c.mou_status || 'N/A'}</span>
              <span><strong>Avg CTC:</strong> {c.avg_package_lpa} LPA</span>
              <span><strong>Highest:</strong> {c.highest_package_lpa} LPA</span>
            </div>
            <div className="np-meta-row">
              <span><strong>Visits:</strong> {c.total_visits}</span>
              <span><strong>Offers Made:</strong> {c.total_offers_made}</span>
              <span><strong>Accepted:</strong> {c.total_offers_accepted}</span>
            </div>
            {c.notes && <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>{c.notes}</p>}
            {(c.contacts || []).map((ct) => (
              <div key={ct.id} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', padding: '8px 10px', borderRadius: 8, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                <strong>{ct.name}</strong> ({ct.designation}) — <Mail size={11} style={{ verticalAlign: 'middle' }} /> {ct.email} • <Phone size={11} style={{ verticalAlign: 'middle' }} /> {ct.phone}
              </div>
            ))}
          </article>
        ))}
      </div>
    </div>
  );
}
