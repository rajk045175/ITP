import React, { useState } from 'react';
import { Shield, Save, Activity } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

export default function AdminGovernancePage({ onNotify }) {
  const [data, setData] = useState(() => sriganthService.getAdminData());
  const [drafts, setDrafts] = useState({});

  function handleSave(key) {
    const val = drafts[key];
    if (val === undefined) return;
    const updated = sriganthService.updateSetting(key, val);
    setData({ ...updated });
    onNotify?.(`Updated setting: ${key}`);
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Shield size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Placement Policy &amp; Audit Governance</h1>
          <p>Configure campus placement eligibility rules, dream-offer policies, and inspect audit logs.</p>
        </div>
      </div>

      <div className="np-two-col-grid">
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">System Policy Settings</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.settings.map((s) => (
              <div key={s.key} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{s.key}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.description}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="np-input"
                    style={{ flex: 1 }}
                    value={drafts[s.key] ?? s.value}
                    onChange={(e) => setDrafts((p) => ({ ...p, [s.key]: e.target.value }))}
                  />
                  <button type="button" className="np-btn-primary" onClick={() => handleSave(s.key)}>
                    <Save size={13} /> Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title"><Activity size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />Recent Audit Trail</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.auditLogs.map((log) => (
              <div key={log.id} style={{ padding: 12, borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{log.action}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{log.entity_type} • {new Date(log.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
