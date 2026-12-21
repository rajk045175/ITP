import React, { useState, useMemo } from 'react';
import { Layers, CheckCircle2, Briefcase, Clock, ArrowRight } from 'lucide-react';
import { analyzeDriveEligibility } from '../../utils/driveEligibility';
import '../../styles/modulesCommon.css';

const PIPELINE_STAGES = ['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Offer'];

export default function PlacementApplicationsPage({
  student,
  portfolio,
  drivesCatalog = [],
  onApplyDrive,
  onNavigate,
}) {
  const [filter, setFilter] = useState('all');

  const portfolioApps = portfolio?.placementApplications || [];

  const unifiedApps = useMemo(() => {
    const driveMap = new Map();
    drivesCatalog.forEach((d) => {
      const existingApp = portfolioApps.find(
        (a) => a.drive_id === d.id || a.company_name === d.company
      );
      const elig = analyzeDriveEligibility(d, student);
      if (d.registered || existingApp) {
        driveMap.set(d.id, {
          id: d.id,
          company: d.company,
          role: d.role,
          ctc: d.ctc,
          driveDate: d.driveDate,
          status: existingApp?.status || 'Applied',
          eligible: elig.isEligible,
          applied: true,
        });
      }
    });
    return Array.from(driveMap.values());
  }, [drivesCatalog, portfolioApps, student]);

  const openDrives = useMemo(() => {
    return drivesCatalog
      .filter((d) => !unifiedApps.some((a) => a.id === d.id))
      .map((d) => ({
        drive: d,
        elig: analyzeDriveEligibility(d, student),
      }));
  }, [drivesCatalog, unifiedApps, student]);

  const displayedApps = useMemo(() => {
    if (filter === 'all') return unifiedApps;
    return unifiedApps.filter((a) => a.status.toLowerCase() === filter);
  }, [unifiedApps, filter]);

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><Layers size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Placement Application Tracker</h1>
          <p>Monitor every campus drive application from initial submission through shortlists, rounds, and final offers.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn" onClick={() => onNavigate?.('/drives')}>
            <Briefcase size={15} /> All Campus Drives
          </button>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><Layers size={18} /></span>
          <div><strong className="np-kpi-val">{unifiedApps.length}</strong><span className="np-kpi-label">Active Applications</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><CheckCircle2 size={18} /></span>
          <div><strong className="np-kpi-val">{unifiedApps.filter((a) => a.status === 'Shortlisted' || a.status === 'Offer').length}</strong><span className="np-kpi-label">Shortlisted / Offers</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber"><Clock size={18} /></span>
          <div><strong className="np-kpi-val">{openDrives.filter((o) => o.elig.isEligible).length}</strong><span className="np-kpi-label">Eligible Open Drives</span></div>
        </div>
      </div>

      <div className="np-tabs">
        {['all', 'applied', 'shortlisted', 'interview', 'offer'].map((st) => (
          <button key={st} type="button" className={`np-tab ${filter === st ? 'active' : ''}`} onClick={() => setFilter(st)}>
            {st.charAt(0).toUpperCase() + st.slice(1)}
          </button>
        ))}
      </div>

      <section className="np-card">
        <div className="np-card-header">
          <h2 className="np-card-title">My Submitted Applications ({displayedApps.length})</h2>
        </div>
        {displayedApps.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            No applications match this filter yet. Apply to an eligible open drive below!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {displayedApps.map((app) => {
              const stageIdx = Math.max(0, PIPELINE_STAGES.findIndex((s) => s.toLowerCase() === app.status.toLowerCase()));
              return (
                <div key={app.id} style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <strong style={{ fontSize: 14.5 }}>{app.company} — {app.role}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{app.ctc} • Drive Date: {app.driveDate}</div>
                    </div>
                    <span className={`np-pill ${app.status === 'Shortlisted' || app.status === 'Offer' ? 'green' : 'blue'}`}>
                      {app.status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                    {PIPELINE_STAGES.map((st, idx) => (
                      <span
                        key={st}
                        style={{
                          fontSize: 11,
                          padding: '3px 9px',
                          borderRadius: 999,
                          fontWeight: 600,
                          background: idx <= stageIdx ? '#dbeafe' : '#e2e8f0',
                          color: idx <= stageIdx ? '#1d4ed8' : '#64748b',
                        }}
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="np-card">
        <div className="np-card-header">
          <h2 className="np-card-title">Open Campus Drives Available to Apply</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12 }}>
          {openDrives.map(({ drive, elig }) => (
            <div key={drive.id} style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <strong style={{ fontSize: 14 }}>{drive.company}</strong>
                <span className={`np-pill ${elig.isEligible ? 'green' : 'amber'}`}>
                  {elig.isEligible ? 'Eligible' : 'Not Eligible'}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{drive.role} • {drive.ctc}</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Min CGPA: {elig.requiredCgpaLabel} • {drive.driveDate}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="np-btn-primary"
                  disabled={!elig.isEligible}
                  onClick={() => onApplyDrive?.(drive.id)}
                >
                  Apply Now
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate?.(`/drives/${drive.id}`)}>
                  Details <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
