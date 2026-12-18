import React, { useState } from 'react';
import { Radio, Megaphone, CheckCircle2, ArrowRight, Building2, Calendar, MapPin, Users } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import '../../styles/modulesCommon.css';

const ROUND_PILL = { Completed: 'green', 'In Progress': 'amber', Upcoming: 'slate' };

export default function LiveDriveTrackerPage({ user, userRole = 'student', onNotify }) {
  const canManage = ['faculty', 'admin', 'hr', 'coordinator', 'hod'].includes(userRole);
  const [drives, setDrives] = useState(() => sriganthService.getDrives());
  const [announcementText, setAnnouncementText] = useState({});
  const studentName = user?.name || 'MURUGAN';

  const liveCount = drives.filter((d) => d.status === 'Live').length;
  const totalCandidates = drives.reduce((sum, d) => sum + (d.candidates?.length || 0), 0);

  function handleRegister(driveId) {
    const updated = sriganthService.registerForDrive(driveId, {
      student_name: studentName,
      roll_number: user?.registerNumber || '19112022',
      department: user?.department || 'CSE',
      cgpa: 8.4,
    });
    setDrives([...updated]);
    onNotify?.('Registered for live drive tracking!');
  }

  function handleAdvanceRound(driveId, roundId) {
    setDrives([...sriganthService.advanceRound(driveId, roundId)]);
    onNotify?.('Round status updated.');
  }

  function handleAnnounce(driveId) {
    const msg = (announcementText[driveId] || '').trim();
    if (!msg) return;
    setDrives([...sriganthService.postDriveAnnouncement(driveId, msg)]);
    setAnnouncementText((p) => ({ ...p, [driveId]: '' }));
    onNotify?.('Live drive announcement posted.');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Radio size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Live Drive Tracker</h1>
          <p>Real-time campus drive rounds, candidate shortlists, and live placement cell announcements.</p>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><Building2 size={18} /></span>
          <div><strong className="np-kpi-val">{drives.length}</strong><span className="np-kpi-label">Active Drives</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><Radio size={18} /></span>
          <div><strong className="np-kpi-val">{liveCount}</strong><span className="np-kpi-label">Live Today</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple"><Users size={18} /></span>
          <div><strong className="np-kpi-val">{totalCandidates}</strong><span className="np-kpi-label">Tracked Candidates</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber"><Megaphone size={18} /></span>
          <div><strong className="np-kpi-val">{drives.reduce((s, d) => s + (d.announcements?.length || 0), 0)}</strong><span className="np-kpi-label">Announcements</span></div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {drives.map((d) => {
          const isRegistered = (d.candidates || []).some((c) => c.student_name === studentName);
          return (
            <section key={d.id} className="np-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <div className="np-company-badge" style={{ background: d.status === 'Live' ? '#2563eb' : '#0f766e' }}>
                    {d.company_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="np-card-title">{d.title} — {d.company_name}</h2>
                    <div className="np-meta-row" style={{ marginTop: 4 }}>
                      <span>{d.role_title} • {d.ctc_lpa} LPA</span>
                      <span>Min CGPA {d.eligibility_cgpa}</span>
                      <span><Calendar size={12} /> {d.drive_date}</span>
                      <span><MapPin size={12} /> {d.venue}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`np-pill ${d.status === 'Live' ? 'green' : 'blue'}`}>{d.status}</span>
                  {!canManage && (
                    <button
                      type="button"
                      className={isRegistered ? 'np-btn-outline' : 'np-btn-primary'}
                      disabled={isRegistered}
                      onClick={() => handleRegister(d.id)}
                    >
                      {isRegistered ? <><CheckCircle2 size={14} /> Registered</> : 'Register for Drive'}
                    </button>
                  )}
                </div>
              </div>

              <div className="np-two-col-grid">
                <div className="np-item-card">
                  <strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>Interview Rounds</strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(d.rounds || []).map((r) => (
                      <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 8, background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', gap: 8 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>Round {r.round_number}: {r.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.round_type}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <span className={`np-pill ${ROUND_PILL[r.status] || 'slate'}`}>{r.status}</span>
                          {canManage && r.status !== 'Completed' && (
                            <button type="button" className="np-btn-outline" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => handleAdvanceRound(d.id, r.id)}>
                              Advance <ArrowRight size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="np-item-card">
                  <strong style={{ fontSize: 13, color: 'var(--text-primary)' }}><Megaphone size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />Live Announcements</strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(d.announcements || []).map((a) => (
                      <div key={a.id} className="np-alert-info">
                        {a.message}
                      </div>
                    ))}
                  </div>
                  {canManage && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <input
                        className="np-input"
                        style={{ flex: 1 }}
                        placeholder="Broadcast live announcement..."
                        value={announcementText[d.id] || ''}
                        onChange={(e) => setAnnouncementText((p) => ({ ...p, [d.id]: e.target.value }))}
                      />
                      <button type="button" className="np-btn-primary" onClick={() => handleAnnounce(d.id)}>Post</button>
                    </div>
                  )}
                </div>
              </div>

              {(d.candidates || []).length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <strong style={{ fontSize: 13, color: 'var(--text-primary)', display: 'block', marginBottom: 8 }}>
                    Tracked Candidates ({d.candidates.length})
                  </strong>
                  <div className="np-chip-list">
                    {d.candidates.map((c) => (
                      <span key={c.id} className="np-chip">
                        {c.student_name} ({c.roll_number}) — {c.current_round_name} [{c.status}]
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
