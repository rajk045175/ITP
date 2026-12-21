import React, { useMemo } from 'react';
import { ShieldCheck, Building2, Users, Award, Calendar, ArrowRight, Bell } from 'lucide-react';
import { sriganthService } from '../../services/sriganthService';
import { calculateReadinessScore, evaluateCompanyEligibility } from '../../services/placementCentralService';
import '../../styles/modulesCommon.css';

export default function PlacementCellDashboardPage({
  student,
  centralStudent,
  allStudents = [],
  companies = [],
  drivesCatalog = [],
  onNavigate,
}) {
  const adminData = useMemo(() => sriganthService.getAdminData(), []);
  const liveDrives = useMemo(() => sriganthService.getDrives(), []);
  const readiness = useMemo(() => calculateReadinessScore(centralStudent), [centralStudent]);

  const batchStats = useMemo(() => {
    const finalYearStudents = allStudents.filter((s) => Number(s.academicYear) === 4);
    const pool = finalYearStudents.length > 0 ? finalYearStudents : allStudents;
    const avgScore =
      pool.length > 0
        ? Math.round(
            pool.reduce((sum, s) => sum + (calculateReadinessScore(s)?.overall || 0), 0) / pool.length
          )
        : 0;
    const eligibleCount = companies.filter(
      (c) => evaluateCompanyEligibility(centralStudent, c)?.status === 'Eligible'
    ).length;
    return {
      totalFinalYear: pool.length,
      avgReadiness: avgScore,
      eligibleCount,
      totalDrives: drivesCatalog.length,
    };
  }, [allStudents, companies, centralStudent, drivesCatalog.length]);

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><ShieldCheck size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Placement Cell Dashboard</h1>
          <p>Central Training &amp; Placement Cell announcements, batch readiness benchmarks, campus policy rules, and drive schedules.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn secondary" onClick={() => onNavigate?.('/notifications')}>
            <Bell size={15} /> Weekly Digest
          </button>
          <button type="button" className="np-hero-btn" onClick={() => onNavigate?.('/live-drives')}>
            Live Drives <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><Building2 size={18} /></span>
          <div><strong className="np-kpi-val">{batchStats.totalDrives}</strong><span className="np-kpi-label">Campus Drives Active</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><Award size={18} /></span>
          <div><strong className="np-kpi-val">{batchStats.eligibleCount} / {companies.length}</strong><span className="np-kpi-label">Your Eligible Companies</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple"><Users size={18} /></span>
          <div><strong className="np-kpi-val">{readiness?.overall || 0} vs {batchStats.avgReadiness}</strong><span className="np-kpi-label">Your Score vs Batch Avg</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber"><Calendar size={18} /></span>
          <div><strong className="np-kpi-val">{liveDrives.filter((d) => d.status === 'Live').length}</strong><span className="np-kpi-label">Drives Live Today</span></div>
        </div>
      </div>

      <div className="np-two-col-grid">
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Placement Cell Policies &amp; Guidelines</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(adminData?.settings || []).map((rule) => (
              <div key={rule.key} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13 }}>{rule.key}</strong>
                  <span className="np-pill blue">{rule.value}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>{rule.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Upcoming Campus Drive Schedule</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {drivesCatalog.map((d) => (
              <div key={d.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <strong style={{ fontSize: 13.5 }}>{d.company} — {d.role}</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.driveDate} • {d.ctc} • {d.eligibility}</div>
                </div>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate?.(`/drives/${d.id}`)}>
                  View
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
