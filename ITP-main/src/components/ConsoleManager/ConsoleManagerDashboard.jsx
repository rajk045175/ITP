import React, { useState, useEffect, useCallback } from 'react';
import {
  Sliders,
  Power,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Layers,
  Activity,
  Wrench,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import '../SuperAdmin/ItpAdminConsoles.css';

const TARGET_ROLES = [
  { slug: 'student', label: 'Students' },
  { slug: 'faculty', label: 'Faculty / Staff' },
  { slug: 'admin', label: 'Admins' },
  { slug: 'alumni', label: 'Alumni' },
];

const ACADEMIC_YEARS = [
  { year: 1, label: '1st Year' },
  { year: 2, label: '2nd Year' },
  { year: 3, label: '3rd Year' },
  { year: 4, label: '4th Year' },
];

export default function ConsoleManagerDashboard({ onNotify, onRefreshGlobal }) {
  const [activeTab, setActiveTab] = useState('center');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [features, setFeatures] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [maintEnabled, setMaintEnabled] = useState(false);
  const [maintMessage, setMaintMessage] = useState('');

  // Access configuration modal
  const [accessModal, setAccessModal] = useState(null); // feature object
  const [selectedRoles, setSelectedRoles] = useState(['student', 'faculty', 'admin', 'alumni']);
  const [selectedYears, setSelectedYears] = useState([1, 2, 3, 4]);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, fts] = await Promise.all([
        api.getConsoleOverview(),
        api.getConsoleFeatures(),
      ]);
      setOverview(ov);
      setFeatures(fts || []);
      setMaintEnabled(Boolean(ov?.maintenanceMode?.enabled));
      setMaintMessage(ov?.maintenanceMode?.message || 'ITP is undergoing scheduled maintenance. Please check back shortly.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to load Console Manager.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const categories = ['All', ...Array.from(new Set(features.map((f) => f.category)))];
  const filteredFeatures = features.filter((f) => {
    const matchCat = categoryFilter === 'All' || f.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchQ = !q || f.name.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  function requestToggleFeature(feature) {
    const nextState = !feature.isEnabled;
    if (!nextState) {
      setConfirmDialog({
        title: `Disable "${feature.name}"?`,
        message: `Disabling ${feature.name} will immediately restrict access across the frontend and backend API for all non-privileged users. Existing data will be preserved.`,
        onConfirm: async () => {
          setConfirmDialog(null);
          await executeToggleFeature(feature, false);
        },
      });
    } else {
      executeToggleFeature(feature, true);
    }
  }

  async function executeToggleFeature(feature, nextEnabled) {
    try {
      await api.toggleConsoleFeature(feature.moduleKey, { isEnabled: nextEnabled });
      onNotify?.(`${feature.name} ${nextEnabled ? 'enabled' : 'disabled'}.`, 'success');
      await loadAll();
      onRefreshGlobal?.();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  function openAccessModal(feature) {
    const rules = feature.accessRules || [];
    if (rules.length === 0) {
      setSelectedRoles(TARGET_ROLES.map((r) => r.slug));
      setSelectedYears(ACADEMIC_YEARS.map((y) => y.year));
    } else {
      const enabledRoles = new Set(rules.filter((r) => r.isEnabled && r.roleSlug !== 'all').map((r) => r.roleSlug));
      const enabledYears = new Set(rules.filter((r) => r.isEnabled && r.academicYear > 0).map((r) => r.academicYear));
      setSelectedRoles(enabledRoles.size > 0 ? Array.from(enabledRoles) : []);
      setSelectedYears(enabledYears.size > 0 ? Array.from(enabledYears) : []);
    }
    setAccessModal(feature);
  }

  async function handleSaveAccessRules(e) {
    e.preventDefault();
    if (!accessModal) return;
    const rules = [];
    for (const r of TARGET_ROLES) {
      const roleAllowed = selectedRoles.includes(r.slug);
      if (r.slug === 'student') {
        for (const y of ACADEMIC_YEARS) {
          rules.push({
            roleSlug: 'student',
            academicYear: y.year,
            isEnabled: roleAllowed && selectedYears.includes(y.year),
          });
        }
      } else {
        rules.push({
          roleSlug: r.slug,
          academicYear: 0,
          isEnabled: roleAllowed,
        });
      }
    }

    try {
      await api.updateConsoleFeatureAccess(accessModal.moduleKey, rules);
      onNotify?.(`Updated role & academic-year availability for ${accessModal.name}.`, 'success');
      setAccessModal(null);
      await loadAll();
      onRefreshGlobal?.();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  function handleRestoreAll() {
    setConfirmDialog({
      title: 'Restore All Platform Modules?',
      message: 'This will re-enable all disabled or suspended modules across ITP without deleting any user data.',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await api.restoreAllConsoleFeatures();
          onNotify?.('All platform modules restored.', 'success');
          await loadAll();
          onRefreshGlobal?.();
        } catch (err) {
          onNotify?.(err.message, 'error');
        }
      },
    });
  }

  async function handleSaveMaintenance(nextEnabled) {
    try {
      await api.updateMaintenanceMode(nextEnabled, maintMessage);
      setMaintEnabled(nextEnabled);
      onNotify?.(`Platform maintenance mode ${nextEnabled ? 'enabled' : 'disabled'}.`, 'success');
      await loadAll();
      onRefreshGlobal?.();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  const counts = overview?.counts || {};

  function summarizeRoles(feature) {
    const rules = feature.accessRules || [];
    if (rules.length === 0) return 'All Roles';
    const enabled = Array.from(new Set(rules.filter((r) => r.isEnabled).map((r) => r.roleSlug)));
    if (enabled.length === 0) return 'Restricted';
    return enabled.join(', ');
  }

  function summarizeYears(feature) {
    const rules = (feature.accessRules || []).filter((r) => r.roleSlug === 'student' && r.academicYear > 0);
    if (rules.length === 0) return 'All Years (1-4)';
    const yrs = rules.filter((r) => r.isEnabled).map((r) => `${r.academicYear}Y`);
    return yrs.length === 0 ? 'None' : yrs.join(', ');
  }

  return (
    <div className="itp-console-page">
      <div className="itp-console-hero console-theme">
        <div>
          <div className="itp-hero-badge">
            <Sliders size={13} />
            <span>ITP Global Feature Controller</span>
          </div>
          <h1>Console Manager — Feature Control Center</h1>
          <p>
            Activate, disable, or suspend any ITP training module in real time. Control visibility
            by user role and academic year, and manage platform maintenance mode.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="itp-btn" onClick={handleRestoreAll}>
            <RotateCcw size={14} />
            <span>Restore All Modules</span>
          </button>
          <button type="button" className="itp-btn" onClick={loadAll} disabled={loading}>
            <RefreshCw size={14} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      <div className="itp-tabs">
        {[
          { id: 'center', label: 'Feature Control Center', icon: Layers },
          { id: 'overview', label: 'Analytics & Year Matrix', icon: Activity },
          { id: 'maintenance', label: 'Maintenance Mode', icon: Wrench },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              className={`itp-tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon size={15} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="itp-kpi-grid">
        <div className="itp-kpi-card">
          <div className="itp-kpi-top"><span>Total Platform Modules</span><Layers size={16} /></div>
          <div className="itp-kpi-value">{counts.totalModules ?? 0}</div>
          <div className="itp-kpi-sub">Managed ITP modules</div>
        </div>
        <div className="itp-kpi-card">
          <div className="itp-kpi-top"><span>Active Features</span><CheckCircle2 size={16} color="#16a34a" /></div>
          <div className="itp-kpi-value">{counts.activeModules ?? 0}</div>
          <div className="itp-kpi-sub">Live & operational</div>
        </div>
        <div className="itp-kpi-card">
          <div className="itp-kpi-top"><span>Disabled Features</span><XCircle size={16} color="#dc2626" /></div>
          <div className="itp-kpi-value">{counts.disabledModules ?? 0}</div>
          <div className="itp-kpi-sub">Backend & UI restricted</div>
        </div>
        <div className="itp-kpi-card">
          <div className="itp-kpi-top"><span>Maintenance Mode</span><AlertTriangle size={16} color={maintEnabled ? '#d97706' : '#64748b'} /></div>
          <div className="itp-kpi-value" style={{ fontSize: 20 }}>{maintEnabled ? 'ACTIVE' : 'OFF'}</div>
          <div className="itp-kpi-sub">{maintEnabled ? 'Non-admin access paused' : 'Normal platform operation'}</div>
        </div>
      </div>

      {activeTab === 'center' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>Platform Modules & Availability</h3>
            <div className="itp-toolbar">
              <input
                className="itp-input"
                placeholder="Search feature module..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select className="itp-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="itp-table-wrap">
            <table className="itp-table">
              <thead>
                <tr>
                  <th>Feature Name</th>
                  <th>Status</th>
                  <th>Enable / Disable</th>
                  <th>Applicable User Roles</th>
                  <th>Applicable Academic Years</th>
                  <th>Last Modified</th>
                  <th>Modified By</th>
                  <th>Access Rules</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeatures.map((f) => {
                  const hasRestrictions = (f.accessRules || []).some((r) => !r.isEnabled);
                  const badgeClass = !f.isEnabled ? 'disabled' : hasRestrictions ? 'restricted' : 'active';
                  const badgeText = !f.isEnabled ? 'Disabled' : hasRestrictions ? 'Restricted' : 'Active';

                  return (
                    <tr key={f.moduleKey}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{f.name}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{f.category} • {f.description}</div>
                      </td>
                      <td><span className={`itp-badge ${badgeClass}`}>{badgeText}</span></td>
                      <td>
                        <label className="itp-switch" title={f.isEnabled ? 'Disable module' : 'Enable module'}>
                          <input
                            type="checkbox"
                            checked={f.isEnabled}
                            onChange={() => requestToggleFeature(f)}
                          />
                          <span className="itp-switch-slider" />
                        </label>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{summarizeRoles(f)}</td>
                      <td style={{ fontSize: 12.5 }}>{summarizeYears(f)}</td>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{f.lastModifiedAt}</td>
                      <td style={{ fontSize: 12.5 }}>
                        {f.lastModifiedBy ? f.lastModifiedBy.name : 'System'}
                      </td>
                      <td>
                        <button type="button" className="itp-btn sm" onClick={() => openAccessModal(f)}>
                          <ShieldCheck size={13} />
                          <span>Configure</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="itp-grid-2">
          <div className="itp-card">
            <div className="itp-card-header">
              <h3>Academic-Year-Wise Feature Status (Students)</h3>
            </div>
            {(overview?.academicYearMatrix || []).map((row) => (
              <div key={row.year} className="itp-bar-row">
                <span style={{ width: 90, fontWeight: 600 }}>{row.label}</span>
                <div className="itp-bar-track">
                  <div
                    className="itp-bar-fill"
                    style={{
                      width: `${Math.round((row.enabledCount / Math.max(1, counts.totalModules || 1)) * 100)}%`,
                    }}
                  />
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                  {row.enabledCount} active / {row.restrictedCount} restricted
                </span>
              </div>
            ))}
          </div>

          <div className="itp-card">
            <div className="itp-card-header">
              <h3>Recent Feature Modifications</h3>
            </div>
            <div className="itp-table-wrap">
              <table className="itp-table">
                <thead>
                  <tr><th>Action</th><th>Module</th><th>By</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {(overview?.recentModifications || []).length === 0 ? (
                    <tr><td colSpan={4} style={{ color: '#64748b' }}>No recent feature modifications.</td></tr>
                  ) : (
                    (overview?.recentModifications || []).map((m) => (
                      <tr key={m.id}>
                        <td><span className="itp-badge info">{m.action}</span></td>
                        <td>{m.target_label || m.target_id}</td>
                        <td>{m.actor_email}</td>
                        <td>{m.created_at}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'maintenance' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>Global Maintenance Mode</h3>
          </div>
          <p style={{ fontSize: 13.5, color: '#475569', marginTop: 0 }}>
            When Maintenance Mode is enabled, Students, Faculty, Admins, and Alumni are blocked from
            module APIs with a 503 Maintenance notice while Super Admin and Console Manager retain full access.
          </p>
          <div className="itp-field" style={{ maxWidth: 620, marginBottom: 16 }}>
            <label>Maintenance Notice Message</label>
            <input
              className="itp-input"
              value={maintMessage}
              onChange={(e) => setMaintMessage(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {!maintEnabled ? (
              <button
                type="button"
                className="itp-btn danger"
                onClick={() =>
                  setConfirmDialog({
                    title: 'Enable Global Maintenance Mode?',
                    message: 'Non-privileged users will be restricted until you disable maintenance mode.',
                    onConfirm: () => {
                      setConfirmDialog(null);
                      handleSaveMaintenance(true);
                    },
                  })
                }
              >
                <Power size={14} />
                <span>Enable Maintenance Mode</span>
              </button>
            ) : (
              <button type="button" className="itp-btn primary" onClick={() => handleSaveMaintenance(false)}>
                <CheckCircle2 size={14} />
                <span>Disable Maintenance Mode (Restore Platform)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Role & Year Access Modal */}
      {accessModal && (
        <div className="itp-modal-backdrop">
          <div className="itp-modal">
            <h3>Configure Access: {accessModal.name}</h3>
            <form onSubmit={handleSaveAccessRules}>
              <div style={{ marginTop: 12 }}>
                <strong style={{ fontSize: 13 }}>Applicable User Roles</strong>
                <div className="itp-perm-grid">
                  {TARGET_ROLES.map((r) => {
                    const checked = selectedRoles.includes(r.slug);
                    return (
                      <label key={r.slug} className={`itp-perm-chip ${checked ? 'checked' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedRoles((prev) =>
                              checked ? prev.filter((x) => x !== r.slug) : [...prev, r.slug]
                            )
                          }
                        />
                        <span>{r.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <strong style={{ fontSize: 13 }}>Applicable Academic Years (Students)</strong>
                <div className="itp-perm-grid">
                  {ACADEMIC_YEARS.map((y) => {
                    const checked = selectedYears.includes(y.year);
                    return (
                      <label key={y.year} className={`itp-perm-chip ${checked ? 'checked' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedYears((prev) =>
                              checked ? prev.filter((x) => x !== y.year) : [...prev, y.year]
                            )
                          }
                        />
                        <span>{y.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="itp-btn" onClick={() => setAccessModal(null)}>Cancel</button>
                <button type="submit" className="itp-btn primary">Save Access Rules</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div className="itp-modal-backdrop">
          <div className="itp-modal" style={{ maxWidth: 440 }}>
            <h3>{confirmDialog.title}</h3>
            <p style={{ fontSize: 13.5, color: '#475569' }}>{confirmDialog.message}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <button type="button" className="itp-btn" onClick={() => setConfirmDialog(null)}>Cancel</button>
              <button type="button" className="itp-btn danger" onClick={confirmDialog.onConfirm}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
