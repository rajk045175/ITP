import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  Users,
  KeyRound,
  Clock,
  FileSearch,
  Settings,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Crown,
  Activity,
} from 'lucide-react';
import { api } from '../../services/api';
import './ItpAdminConsoles.css';

export default function SuperAdminDashboard({ onNotify, onRefreshGlobal }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [tempPerms, setTempPerms] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [config, setConfig] = useState({
    platformName: 'ITP — Integrated Training Platform',
    shortName: 'ITP',
    institution: 'Integrated Training Platform',
    allowSelfRegistration: true,
    sessionTimeoutMinutes: 1440,
  });

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [auditSearch, setAuditSearch] = useState('');

  // Modals & Confirmations
  const [userModal, setUserModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [roleModal, setRoleModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [assignRoleModal, setAssignRoleModal] = useState(null); // user object
  const [tempModal, setTempModal] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null); // { title, message, onConfirm }

  // Form states
  const [uForm, setUForm] = useState({ name: '', email: '', password: '', role: 'admin', department: 'ITP Administration', academicYear: 4 });
  const [rForm, setRForm] = useState({ name: '', description: '', hierarchyLevel: 35, permissionIds: [] });
  const [assignForm, setAssignForm] = useState({ roleId: '', expiresAt: '' });
  const [tForm, setTForm] = useState({ userId: '', permissionId: '', expiresAt: '', reason: '' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, us, rl, pm, tp, al, cfg] = await Promise.all([
        api.getSuperAdminOverview(),
        api.getSuperAdminUsers(),
        api.getRbacRoles(),
        api.getRbacPermissions(),
        api.getTemporaryPermissions(),
        api.getAuditLogs({ limit: 100 }),
        api.getPlatformConfig(),
      ]);
      setOverview(ov);
      setUsers(us || []);
      setRoles(rl || []);
      setPermissions(pm || []);
      setTempPerms(tp || []);
      setAuditLogs(al || []);
      if (cfg) setConfig((prev) => ({ ...prev, ...cfg }));
    } catch (err) {
      onNotify?.(err.message || 'Failed to load Super Admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const groupedPermissions = permissions.reduce((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {});

  const filteredUsers = users.filter((u) => {
    const matchRole = userRoleFilter === 'All' || u.role === userRoleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchQuery =
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.register_number?.toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  const filteredLogs = auditLogs.filter((l) => {
    const q = auditSearch.trim().toLowerCase();
    return (
      !q ||
      l.actor_email?.toLowerCase().includes(q) ||
      l.action?.toLowerCase().includes(q) ||
      l.target_label?.toLowerCase().includes(q)
    );
  });

  async function handleSaveUser(e) {
    e.preventDefault();
    try {
      if (userModal.mode === 'create') {
        await api.createSuperAdminUser(uForm);
        onNotify?.(`Account created for ${uForm.name}.`, 'success');
      } else {
        const payload = {
          name: uForm.name,
          role: uForm.role,
          department: uForm.department,
          academicYear: Number(uForm.academicYear),
        };
        if (uForm.password) payload.password = uForm.password;
        await api.updateSuperAdminUser(userModal.data.id, payload);
        onNotify?.(`Updated ${uForm.name}.`, 'success');
      }
      setUserModal(null);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleToggleUserActive(u) {
    try {
      await api.updateSuperAdminUser(u.id, { is_active: u.is_active ? 0 : 1 });
      onNotify?.(`${u.name} ${u.is_active ? 'deactivated' : 'activated'}.`, 'success');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleDeleteUser(u) {
    setConfirmDialog({
      title: 'Delete User Account',
      message: `Permanently delete ${u.name} (${u.email})? This action is logged and cannot be undone.`,
      onConfirm: async () => {
        try {
          await api.deleteSuperAdminUser(u.id);
          onNotify?.(`Deleted ${u.email}.`, 'success');
          setConfirmDialog(null);
          await loadAll();
        } catch (err) {
          onNotify?.(err.message, 'error');
        }
      },
    });
  }

  async function handleSaveRole(e) {
    e.preventDefault();
    try {
      if (roleModal.mode === 'create') {
        await api.createRbacRole(rForm);
        onNotify?.(`Custom role "${rForm.name}" created.`, 'success');
      } else {
        await api.updateRbacRole(roleModal.data.id, rForm);
        onNotify?.(`Updated permissions for "${rForm.name}".`, 'success');
      }
      setRoleModal(null);
      await loadAll();
      onRefreshGlobal?.();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleDeleteRole(r) {
    setConfirmDialog({
      title: 'Delete Custom Role',
      message: `Delete role "${r.name}"? Users with this role will lose its permissions.`,
      onConfirm: async () => {
        try {
          await api.deleteRbacRole(r.id);
          onNotify?.(`Deleted role "${r.name}".`, 'success');
          setConfirmDialog(null);
          await loadAll();
        } catch (err) {
          onNotify?.(err.message, 'error');
        }
      },
    });
  }

  async function handleAssignUserRole(e) {
    e.preventDefault();
    if (!assignForm.roleId) return;
    try {
      await api.assignUserRole(assignRoleModal.id, Number(assignForm.roleId), assignForm.expiresAt || null);
      onNotify?.(`Role assigned to ${assignRoleModal.name}.`, 'success');
      setAssignRoleModal(null);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleRevokeUserRole(userId, roleId) {
    try {
      await api.revokeUserRole(userId, roleId);
      onNotify?.('Role revoked from user.', 'success');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleGrantTempPerm(e) {
    e.preventDefault();
    try {
      await api.grantTemporaryPermission({
        userId: Number(tForm.userId),
        permissionId: Number(tForm.permissionId),
        expiresAt: tForm.expiresAt,
        reason: tForm.reason,
      });
      onNotify?.('Temporary special permission granted.', 'success');
      setTempModal(false);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleRevokeTempPerm(id) {
    try {
      await api.revokeTemporaryPermission(id);
      onNotify?.('Temporary permission revoked.', 'success');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  async function handleSaveConfig(e) {
    e.preventDefault();
    try {
      await api.updatePlatformConfig(config);
      onNotify?.('Platform configuration saved.', 'success');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  }

  const counts = overview?.counts || {};
  const maxDist = Math.max(1, ...(overview?.roleDistribution || []).map((d) => d.count));

  return (
    <div className="itp-console-page">
      <div className="itp-console-hero">
        <div>
          <div className="itp-hero-badge">
            <Crown size={13} />
            <span>ITP Master Authority</span>
          </div>
          <h1>Super Admin Control Center</h1>
          <p>
            Manage Admin & Console Manager accounts, configure dynamic RBAC roles & permissions,
            grant temporary elevated access, and monitor platform-wide audit logs.
          </p>
        </div>
        <button type="button" className="itp-btn" onClick={loadAll} disabled={loading}>
          <RefreshCw size={14} />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      <div className="itp-tabs">
        {[
          { id: 'overview', label: 'System Overview', icon: Activity },
          { id: 'users', label: 'Users & Admins', icon: Users },
          { id: 'roles', label: 'Dynamic RBAC & Roles', icon: KeyRound },
          { id: 'temp', label: 'Temporary Access', icon: Clock },
          { id: 'audit', label: 'Audit Logs', icon: FileSearch },
          { id: 'config', label: 'Platform Config', icon: Settings },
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

      {activeTab === 'overview' && (
        <>
          <div className="itp-kpi-grid">
            <div className="itp-kpi-card">
              <div className="itp-kpi-top"><span>Total Users</span><Users size={16} /></div>
              <div className="itp-kpi-value">{counts.totalUsers ?? 0}</div>
              <div className="itp-kpi-sub">{counts.totalFaculty ?? 0} Faculty • {counts.totalAlumni ?? 0} Alumni</div>
            </div>
            <div className="itp-kpi-card">
              <div className="itp-kpi-top"><span>Total Students</span><Users size={16} /></div>
              <div className="itp-kpi-value">{counts.totalStudents ?? 0}</div>
              <div className="itp-kpi-sub">Active student cohorts</div>
            </div>
            <div className="itp-kpi-card">
              <div className="itp-kpi-top"><span>Admins & Controllers</span><ShieldAlert size={16} /></div>
              <div className="itp-kpi-value">{(counts.totalAdmins ?? 0) + (counts.totalConsoleManagers ?? 0)}</div>
              <div className="itp-kpi-sub">{counts.totalAdmins ?? 0} Admins • {counts.totalConsoleManagers ?? 0} Console Mgrs</div>
            </div>
            <div className="itp-kpi-card">
              <div className="itp-kpi-top"><span>Active Modules</span><CheckCircle2 size={16} color="#16a34a" /></div>
              <div className="itp-kpi-value">{counts.activeModules ?? 0} / {counts.totalModules ?? 0}</div>
              <div className="itp-kpi-sub">{counts.disabledModules ?? 0} disabled modules</div>
            </div>
            <div className="itp-kpi-card">
              <div className="itp-kpi-top"><span>RBAC Roles</span><KeyRound size={16} /></div>
              <div className="itp-kpi-value">{counts.totalRoles ?? 0}</div>
              <div className="itp-kpi-sub">{counts.activeTempPerms ?? 0} active temp grants</div>
            </div>
          </div>

          <div className="itp-grid-2">
            <div className="itp-card">
              <div className="itp-card-header">
                <h3>Role Distribution</h3>
              </div>
              {(overview?.roleDistribution || []).map((item) => (
                <div key={item.role} className="itp-bar-row">
                  <span style={{ width: 130, fontWeight: 600 }}>{item.label}</span>
                  <div className="itp-bar-track">
                    <div
                      className="itp-bar-fill"
                      style={{ width: `${Math.round((item.count / maxDist) * 100)}%` }}
                    />
                  </div>
                  <strong style={{ width: 32, textAlign: 'right' }}>{item.count}</strong>
                </div>
              ))}
            </div>

            <div className="itp-card">
              <div className="itp-card-header">
                <h3>Recent Permission & Role Changes</h3>
              </div>
              <div className="itp-table-wrap">
                <table className="itp-table">
                  <thead>
                    <tr><th>Action</th><th>Actor</th><th>Target</th><th>When</th></tr>
                  </thead>
                  <tbody>
                    {(overview?.permissionChanges || []).length === 0 ? (
                      <tr><td colSpan={4} style={{ color: '#64748b' }}>No permission changes logged yet.</td></tr>
                    ) : (
                      (overview?.permissionChanges || []).map((c) => (
                        <tr key={c.id}>
                          <td><span className="itp-badge info">{c.action}</span></td>
                          <td>{c.actor_email}</td>
                          <td>{c.target_label || c.target_id}</td>
                          <td>{c.created_at}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="itp-card">
            <div className="itp-card-header">
              <h3>Recent Administrative Activities</h3>
            </div>
            <div className="itp-table-wrap">
              <table className="itp-table">
                <thead>
                  <tr><th>Action</th><th>Actor</th><th>Role</th><th>Target</th><th>Timestamp</th></tr>
                </thead>
                <tbody>
                  {(overview?.recentActivities || []).map((act) => (
                    <tr key={act.id}>
                      <td><span className="itp-badge neutral">{act.action}</span></td>
                      <td>{act.actor_email}</td>
                      <td>{act.actor_role}</td>
                      <td>{act.target_label || act.target_id || '—'}</td>
                      <td>{act.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>Admin, Console Manager & User Accounts</h3>
            <div className="itp-toolbar">
              <input
                className="itp-input"
                placeholder="Search name, email, reg no..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <select
                className="itp-select"
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="super_admin">Super Admin</option>
                <option value="console_manager">Console Manager</option>
                <option value="admin">Admin</option>
                <option value="faculty">Faculty / Staff</option>
                <option value="student">Students</option>
                <option value="alumni">Alumni</option>
              </select>
              <button
                type="button"
                className="itp-btn primary"
                onClick={() => {
                  setUForm({ name: '', email: '', password: '', role: 'admin', department: 'ITP Administration', academicYear: 4 });
                  setUserModal({ mode: 'create' });
                }}
              >
                <Plus size={14} />
                <span>Create Account</span>
              </button>
            </div>
          </div>

          <div className="itp-table-wrap">
            <table className="itp-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Primary Role</th>
                  <th>Assigned RBAC Roles</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{u.email} • {u.register_number}</div>
                    </td>
                    <td><span className="itp-badge info">{u.role}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        {(u.assignedRoles || []).map((ar) => (
                          <span key={ar.role_id} className="itp-badge neutral">
                            {ar.name}{ar.expires_at ? ` (exp: ${ar.expires_at.slice(0, 10)})` : ''}
                            <button
                              type="button"
                              title="Revoke role"
                              onClick={() => handleRevokeUserRole(u.id, ar.role_id)}
                              style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, marginLeft: 4, color: '#dc2626', fontWeight: 800 }}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        <button
                          type="button"
                          className="itp-btn sm"
                          onClick={() => {
                            setAssignForm({ roleId: roles[0]?.id || '', expiresAt: '' });
                            setAssignRoleModal(u);
                          }}
                        >
                          + Role
                        </button>
                      </div>
                    </td>
                    <td>
                      <span className={`itp-badge ${u.is_active ? 'active' : 'disabled'}`}>
                        {u.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="itp-btn sm"
                          onClick={() => {
                            setUForm({ name: u.name, email: u.email, password: '', role: u.role, department: u.department || '', academicYear: u.academic_year || 4 });
                            setUserModal({ mode: 'edit', data: u });
                          }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          className="itp-btn sm"
                          onClick={() => handleToggleUserActive(u)}
                          title={u.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {u.is_active ? <XCircle size={13} color="#dc2626" /> : <CheckCircle2 size={13} color="#16a34a" />}
                        </button>
                        <button
                          type="button"
                          className="itp-btn sm"
                          onClick={() => handleDeleteUser(u)}
                          title="Delete user"
                        >
                          <Trash2 size={13} color="#dc2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>Dynamic Role-Based Access Control (RBAC)</h3>
            <button
              type="button"
              className="itp-btn primary"
              onClick={() => {
                setRForm({ name: '', description: '', hierarchyLevel: 35, permissionIds: [] });
                setRoleModal({ mode: 'create' });
              }}
            >
              <Plus size={14} />
              <span>Create Custom Role</span>
            </button>
          </div>

          <div className="itp-table-wrap">
            <table className="itp-table">
              <thead>
                <tr><th>Role Name</th><th>Type</th><th>Hierarchy</th><th>Permissions</th><th>Assigned Users</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{r.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{r.description}</div>
                    </td>
                    <td>
                      <span className={`itp-badge ${r.is_system ? 'info' : 'active'}`}>
                        {r.is_system ? 'System' : 'Custom'}
                      </span>
                    </td>
                    <td>Level {r.hierarchy_level}</td>
                    <td><strong>{r.permissionKeys?.length || 0}</strong> permissions</td>
                    <td>{r.userCount || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="itp-btn sm"
                          onClick={() => {
                            setRForm({
                              name: r.name,
                              description: r.description || '',
                              hierarchyLevel: r.hierarchy_level,
                              permissionIds: (r.permissions || []).map((p) => p.id),
                            });
                            setRoleModal({ mode: 'edit', data: r });
                          }}
                        >
                          <Edit3 size={13} />
                          <span>Configure</span>
                        </button>
                        {!r.is_system && (
                          <button type="button" className="itp-btn sm" onClick={() => handleDeleteRole(r)}>
                            <Trash2 size={13} color="#dc2626" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'temp' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>Temporary Special Access Grants</h3>
            <button
              type="button"
              className="itp-btn primary"
              onClick={() => {
                const tomorrow = new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 16);
                setTForm({ userId: users[0]?.id || '', permissionId: permissions[0]?.id || '', expiresAt: tomorrow, reason: '' });
                setTempModal(true);
              }}
            >
              <Plus size={14} />
              <span>Grant Temporary Access</span>
            </button>
          </div>
          <div className="itp-table-wrap">
            <table className="itp-table">
              <thead>
                <tr><th>User</th><th>Permission</th><th>Reason</th><th>Expires At</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {tempPerms.length === 0 ? (
                  <tr><td colSpan={6} style={{ color: '#64748b' }}>No temporary permissions granted.</td></tr>
                ) : (
                  tempPerms.map((tp) => {
                    const expired = new Date(tp.expires_at).getTime() <= Date.now();
                    const statusLabel = tp.is_revoked ? 'Revoked' : expired ? 'Expired' : 'Active';
                    return (
                      <tr key={tp.id}>
                        <td><strong>{tp.user_name}</strong><div style={{ fontSize: 12, color: '#64748b' }}>{tp.user_email}</div></td>
                        <td><span className="itp-badge info">{tp.permission_key}</span></td>
                        <td>{tp.reason}</td>
                        <td>{tp.expires_at}</td>
                        <td><span className={`itp-badge ${statusLabel === 'Active' ? 'active' : 'disabled'}`}>{statusLabel}</span></td>
                        <td>
                          {statusLabel === 'Active' && (
                            <button type="button" className="itp-btn sm danger" onClick={() => handleRevokeTempPerm(tp.id)}>
                              Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>Security & Administrative Audit Logs</h3>
            <input
              className="itp-input"
              placeholder="Filter by actor, action, target..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
            />
          </div>
          <div className="itp-table-wrap">
            <table className="itp-table">
              <thead>
                <tr><th>Timestamp</th><th>Actor</th><th>Role</th><th>Action</th><th>Target</th><th>Details</th></tr>
              </thead>
              <tbody>
                {filteredLogs.map((l) => (
                  <tr key={l.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{l.created_at}</td>
                    <td>{l.actor_email}</td>
                    <td><span className="itp-badge neutral">{l.actor_role}</span></td>
                    <td><span className="itp-badge info">{l.action}</span></td>
                    <td>{l.target_label || l.target_id || '—'}</td>
                    <td style={{ fontSize: 12, color: '#475569', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {JSON.stringify(l.details || {})}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <div className="itp-card">
          <div className="itp-card-header">
            <h3>ITP Platform Configuration</h3>
          </div>
          <form onSubmit={handleSaveConfig}>
            <div className="itp-form-grid">
              <div className="itp-field">
                <label>Platform Name</label>
                <input
                  className="itp-input"
                  value={config.platformName || ''}
                  onChange={(e) => setConfig({ ...config, platformName: e.target.value })}
                />
              </div>
              <div className="itp-field">
                <label>Short Name</label>
                <input
                  className="itp-input"
                  value={config.shortName || ''}
                  onChange={(e) => setConfig({ ...config, shortName: e.target.value })}
                />
              </div>
              <div className="itp-field">
                <label>Institution Name</label>
                <input
                  className="itp-input"
                  value={config.institution || ''}
                  onChange={(e) => setConfig({ ...config, institution: e.target.value })}
                />
              </div>
              <div className="itp-field">
                <label>Session Timeout (Minutes)</label>
                <input
                  type="number"
                  className="itp-input"
                  value={config.sessionTimeoutMinutes || 1440}
                  onChange={(e) => setConfig({ ...config, sessionTimeoutMinutes: Number(e.target.value) })}
                />
              </div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                id="allowReg"
                type="checkbox"
                checked={Boolean(config.allowSelfRegistration)}
                onChange={(e) => setConfig({ ...config, allowSelfRegistration: e.target.checked })}
              />
              <label htmlFor="allowReg" style={{ fontSize: 13, fontWeight: 600 }}>
                Allow Student & Alumni Self-Registration
              </label>
            </div>
            <div style={{ marginTop: 18 }}>
              <button type="submit" className="itp-btn primary">Save Platform Configuration</button>
            </div>
          </form>
        </div>
      )}

      {/* User Create/Edit Modal */}
      {userModal && (
        <div className="itp-modal-backdrop">
          <div className="itp-modal">
            <h3>{userModal.mode === 'create' ? 'Create Account' : `Edit ${userModal.data.name}`}</h3>
            <form onSubmit={handleSaveUser}>
              <div className="itp-form-grid">
                <div className="itp-field">
                  <label>Full Name</label>
                  <input className="itp-input" required value={uForm.name} onChange={(e) => setUForm({ ...uForm, name: e.target.value })} />
                </div>
                {userModal.mode === 'create' && (
                  <div className="itp-field">
                    <label>Email</label>
                    <input type="email" className="itp-input" required value={uForm.email} onChange={(e) => setUForm({ ...uForm, email: e.target.value })} />
                  </div>
                )}
                <div className="itp-field">
                  <label>{userModal.mode === 'create' ? 'Password (min 6 chars)' : 'New Password (optional)'}</label>
                  <input type="password" className="itp-input" required={userModal.mode === 'create'} value={uForm.password} onChange={(e) => setUForm({ ...uForm, password: e.target.value })} />
                </div>
                <div className="itp-field">
                  <label>Role</label>
                  <select className="itp-select" value={uForm.role} onChange={(e) => setUForm({ ...uForm, role: e.target.value })}>
                    <option value="admin">Admin</option>
                    <option value="console_manager">Console Manager</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="faculty">Faculty / Staff</option>
                    <option value="student">Student</option>
                  </select>
                </div>
                <div className="itp-field">
                  <label>Department</label>
                  <input className="itp-input" value={uForm.department} onChange={(e) => setUForm({ ...uForm, department: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="itp-btn" onClick={() => setUserModal(null)}>Cancel</button>
                <button type="submit" className="itp-btn primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Create/Edit Modal */}
      {roleModal && (
        <div className="itp-modal-backdrop">
          <div className="itp-modal" style={{ maxWidth: 780 }}>
            <h3>{roleModal.mode === 'create' ? 'Create Custom Role' : `Configure Role: ${roleModal.data.name}`}</h3>
            <form onSubmit={handleSaveRole}>
              <div className="itp-form-grid">
                <div className="itp-field">
                  <label>Role Name</label>
                  <input className="itp-input" required value={rForm.name} onChange={(e) => setRForm({ ...rForm, name: e.target.value })} />
                </div>
                <div className="itp-field">
                  <label>Hierarchy Level (1 = Highest)</label>
                  <input type="number" className="itp-input" value={rForm.hierarchyLevel} onChange={(e) => setRForm({ ...rForm, hierarchyLevel: Number(e.target.value) })} />
                </div>
              </div>
              <div className="itp-field" style={{ marginTop: 10 }}>
                <label>Description</label>
                <input className="itp-input" value={rForm.description} onChange={(e) => setRForm({ ...rForm, description: e.target.value })} />
              </div>

              <div style={{ marginTop: 16 }}>
                <strong style={{ fontSize: 13 }}>Module Permissions</strong>
                {Object.entries(groupedPermissions).map(([mod, list]) => (
                  <div key={mod} style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#475569' }}>{mod.replace('_', ' ')}</div>
                    <div className="itp-perm-grid">
                      {list.map((p) => {
                        const checked = rForm.permissionIds.includes(p.id);
                        return (
                          <label key={p.id} className={`itp-perm-chip ${checked ? 'checked' : ''}`}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                setRForm((prev) => ({
                                  ...prev,
                                  permissionIds: checked
                                    ? prev.permissionIds.filter((id) => id !== p.id)
                                    : [...prev.permissionIds, p.id],
                                }));
                              }}
                            />
                            <span>{p.action}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="itp-btn" onClick={() => setRoleModal(null)}>Cancel</button>
                <button type="submit" className="itp-btn primary">Save Role & Permissions</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Role to User Modal */}
      {assignRoleModal && (
        <div className="itp-modal-backdrop">
          <div className="itp-modal">
            <h3>Assign Role to {assignRoleModal.name}</h3>
            <form onSubmit={handleAssignUserRole}>
              <div className="itp-form-grid">
                <div className="itp-field">
                  <label>Select Role</label>
                  <select className="itp-select" value={assignForm.roleId} onChange={(e) => setAssignForm({ ...assignForm, roleId: e.target.value })}>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div className="itp-field">
                  <label>Expiration Date (optional)</label>
                  <input type="datetime-local" className="itp-input" value={assignForm.expiresAt} onChange={(e) => setAssignForm({ ...assignForm, expiresAt: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="itp-btn" onClick={() => setAssignRoleModal(null)}>Cancel</button>
                <button type="submit" className="itp-btn primary">Assign Role</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Temporary Permission Modal */}
      {tempModal && (
        <div className="itp-modal-backdrop">
          <div className="itp-modal">
            <h3>Grant Temporary Special Access</h3>
            <form onSubmit={handleGrantTempPerm}>
              <div className="itp-form-grid">
                <div className="itp-field">
                  <label>Target User</label>
                  <select className="itp-select" value={tForm.userId} onChange={(e) => setTForm({ ...tForm, userId: e.target.value })}>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>
                <div className="itp-field">
                  <label>Special Permission</label>
                  <select className="itp-select" value={tForm.permissionId} onChange={(e) => setTForm({ ...tForm, permissionId: e.target.value })}>
                    {permissions.map((p) => (
                      <option key={p.id} value={p.id}>{p.key}</option>
                    ))}
                  </select>
                </div>
                <div className="itp-field">
                  <label>Expires At</label>
                  <input type="datetime-local" className="itp-input" required value={tForm.expiresAt} onChange={(e) => setTForm({ ...tForm, expiresAt: e.target.value })} />
                </div>
                <div className="itp-field">
                  <label>Reason</label>
                  <input className="itp-input" required placeholder="e.g., Placement drive audit" value={tForm.reason} onChange={(e) => setTForm({ ...tForm, reason: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="itp-btn" onClick={() => setTempModal(false)}>Cancel</button>
                <button type="submit" className="itp-btn primary">Grant Access</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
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
