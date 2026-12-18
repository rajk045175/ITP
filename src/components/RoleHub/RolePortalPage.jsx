import React, { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  Calendar,
  ShieldCheck,
  Database,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  X,
  Eye,
} from 'lucide-react';
import { api } from '../../services/api';
import '../../styles/modulesCommon.css';

export default function RolePortalPage({
  user,
  onNavigate,
  onNotify,
  onRefreshDrives,
}) {
  const isAdmin = user?.role === 'admin';
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [drives, setDrives] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [driveForm, setDriveForm] = useState({
    company: '',
    role: '',
    ctc: '8.0 LPA',
    driveDate: '25 Jan 2027',
    applicationDeadline: '20 Jan 2027, 05:00 PM',
    minCgpa: 7.0,
    eligibleDepartments: 'CSE, IT, ECE',
    requiredSkills: 'Data Structures, Java, SQL',
    location: 'Chennai / Bengaluru',
    intro: '',
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [ov, us, dr] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminUsers(),
        api.getDrives(),
      ]);
      setOverview(ov);
      setUsersList(us || []);
      setDrives(dr || []);
    } catch (err) {
      onNotify?.(err.message || 'Failed to load management portal.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [user?.id]);

  const filteredUsers = usersList.filter((u) => {
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !`${u.name} ${u.email} ${u.register_number || ''} ${u.department || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  async function handleToggleUser(id) {
    try {
      await api.toggleUserActive(id);
      onNotify?.('User account status updated.');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update user.');
    }
  }

  async function handleInspectStudent(userId) {
    try {
      const res = await api.getStudentProfile(userId);
      setSelectedStudentDetail(res);
    } catch (err) {
      onNotify?.(err.message || 'Failed to load student profile.');
    }
  }

  async function handleCreateDrive(e) {
    e.preventDefault();
    try {
      await api.createDrive(driveForm);
      onNotify?.(`Placement drive "${driveForm.company}" published and students notified!`);
      setShowDriveModal(false);
      setDriveForm({
        company: '',
        role: '',
        ctc: '8.0 LPA',
        driveDate: '25 Jan 2027',
        applicationDeadline: '20 Jan 2027, 05:00 PM',
        minCgpa: 7.0,
        eligibleDepartments: 'CSE, IT, ECE',
        requiredSkills: 'Data Structures, Java, SQL',
        location: 'Chennai / Bengaluru',
        intro: '',
      });
      await loadAll();
      onRefreshDrives?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to create placement drive.');
    }
  }

  async function handleBackup() {
    try {
      const res = await api.triggerBackup();
      onNotify?.(`Database backup created: ${res.backupPath}`);
    } catch (err) {
      onNotify?.(err.message || 'Backup failed.');
    }
  }

  const counts = overview?.counts || {};

  return (
    <div className="np-mod-page">
      <section className="np-mod-hero">
        <div>
          <h1>{isAdmin ? 'Admin Operations & Placement Control' : 'Faculty Mentor & Placement Hub'}</h1>
          <p>
            {isAdmin
              ? 'Manage students, faculty, companies, placement drives, job-role requirements, interview schedules, and database backups.'
              : 'Monitor student readiness, inspect student profiles, schedule mock interviews, and publish evaluation feedback.'}
          </p>
        </div>
        <div className="np-mod-hero-actions">
          <button
            type="button"
            className="np-hero-btn secondary"
            onClick={() => onNavigate?.('/interviews')}
          >
            <Calendar size={14} /> Manage Interviews
          </button>
          {isAdmin && (
            <>
              <button type="button" className="np-hero-btn secondary" onClick={handleBackup}>
                <Database size={14} /> Backup DB
              </button>
              <button
                type="button"
                className="np-hero-btn"
                onClick={() => setShowDriveModal(true)}
              >
                <Plus size={14} /> New Placement Drive
              </button>
            </>
          )}
        </div>
      </section>

      {/* KPIs */}
      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue">
            <Users size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{counts.totalStudents ?? 0}</strong>
            <span className="np-kpi-label">Registered Students</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green">
            <Briefcase size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{counts.activeDrives ?? 0}</strong>
            <span className="np-kpi-label">Active Placement Drives</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple">
            <Calendar size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{counts.totalBookings ?? 0}</strong>
            <span className="np-kpi-label">Interview Bookings</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber">
            <ShieldCheck size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{counts.totalApplications ?? 0}</strong>
            <span className="np-kpi-label">Placement Applications</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs-row" role="tablist">
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Students &amp; Users ({usersList.length})
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'drives' ? 'active' : ''}`}
          onClick={() => setActiveTab('drives')}
        >
          Placement Drives ({drives.length})
        </button>
      </div>

      {loading ? (
        <div className="np-card">
          <div className="skeleton-shimmer" style={{ height: 160 }} />
        </div>
      ) : activeTab === 'overview' ? (
        <div className="np-two-col-grid">
          <section className="np-card">
            <div className="np-card-header">
              <h2 className="np-card-title">Recent Interview Bookings</h2>
              <button
                type="button"
                className="np-view-all"
                onClick={() => onNavigate?.('/interviews')}
              >
                Manage All
              </button>
            </div>
            {(overview?.recentBookings || []).length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No bookings yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {overview.recentBookings.map((b) => (
                  <div key={b.id} className="np-item-card" style={{ padding: 12 }}>
                    <div className="np-item-head">
                      <div>
                        <strong style={{ fontSize: 13.5 }}>
                          {b.student_name} ({b.register_number})
                        </strong>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {b.company_name} — {b.schedule_title} ({b.interview_date})
                        </div>
                      </div>
                      <span className="np-pill blue">{b.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="np-card">
            <div className="np-card-header">
              <h2 className="np-card-title">Recent Placement Applications</h2>
            </div>
            {(overview?.recentApplications || []).length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No applications yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {overview.recentApplications.map((a) => (
                  <div key={a.id} className="np-item-card" style={{ padding: 12 }}>
                    <div className="np-item-head">
                      <div>
                        <strong style={{ fontSize: 13.5 }}>
                          {a.student_name} ({a.register_number})
                        </strong>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {a.company_name} — {a.role_title} ({a.application_type})
                        </div>
                      </div>
                      <span className="np-pill green">{a.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : activeTab === 'users' ? (
        <section className="np-card">
          <div className="np-filter-bar" style={{ marginBottom: 14 }}>
            <div className="np-search-input-wrap">
              <Search size={15} color="#6b7280" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, register number, email, or department..."
              />
            </div>
            <select
              className="np-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
              <option value="alumni">Alumni</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="np-table-wrap">
            <table className="np-table">
              <thead>
                <tr>
                  <th>Name &amp; Reg No</th>
                  <th>Role / Year</th>
                  <th>Department</th>
                  <th>CGPA</th>
                  <th>Skills / Projects</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {u.register_number} • {u.email}
                      </div>
                    </td>
                    <td>
                      <span className="np-pill blue">{u.role}</span>{' '}
                      <span style={{ fontSize: 12 }}>{u.year_label}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{u.department}</td>
                    <td>{u.cgpa ? Number(u.cgpa).toFixed(2) : '—'}</td>
                    <td style={{ fontSize: 12 }}>
                      {u.skills_count} skills • {u.projects_count} proj
                    </td>
                    <td>
                      <span className={`np-pill ${u.is_active ? 'green' : 'red'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {u.role === 'student' && (
                          <button
                            type="button"
                            className="np-btn-outline"
                            onClick={() => handleInspectStudent(u.id)}
                          >
                            <Eye size={13} /> Profile
                          </button>
                        )}
                        {isAdmin && u.id !== user?.id && (
                          <button
                            type="button"
                            className="np-btn-outline"
                            onClick={() => handleToggleUser(u.id)}
                          >
                            {u.is_active ? <XCircle size={13} /> : <CheckCircle2 size={13} />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Campus Placement Drives</h2>
            {isAdmin && (
              <button
                type="button"
                className="np-btn-primary"
                onClick={() => setShowDriveModal(true)}
              >
                <Plus size={14} /> Add Drive
              </button>
            )}
          </div>
          <div className="np-two-col-grid">
            {drives.map((d) => (
              <div key={d.id} className="np-item-card">
                <div className="np-item-head">
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>{d.company}</h3>
                    <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      {d.role} • {d.ctc}
                    </span>
                  </div>
                  <span className="np-pill green">{d.status}</span>
                </div>
                <div className="np-meta-row">
                  <span>Drive: {d.driveDate}</span>
                  <span>Min CGPA: {d.minCgpa}</span>
                </div>
                <div className="np-chip-list">
                  {(d.requiredSkills || []).map((sk) => (
                    <span key={sk} className="np-chip">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Inspect Student Modal */}
      {selectedStudentDetail && (
        <div className="np-modal-backdrop" onClick={() => setSelectedStudentDetail(null)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>
                Student Portfolio — {selectedStudentDetail.student?.name} (
                {selectedStudentDetail.completionPercentage}% Complete)
              </h3>
              <button type="button" onClick={() => setSelectedStudentDetail(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="np-modal-body">
              <p style={{ fontSize: 13 }}>
                <strong>Reg No:</strong> {selectedStudentDetail.student?.registerNumber} •{' '}
                <strong>Year:</strong> {selectedStudentDetail.student?.yearLabel} •{' '}
                <strong>CGPA:</strong> {selectedStudentDetail.student?.cgpa}
              </p>
              <p style={{ fontSize: 13 }}>
                <strong>Email:</strong> {selectedStudentDetail.student?.email} •{' '}
                <strong>Phone:</strong> {selectedStudentDetail.student?.phone}
              </p>
              <div>
                <strong style={{ fontSize: 12.5 }}>Skills:</strong>
                <div className="np-chip-list" style={{ marginTop: 6 }}>
                  {(selectedStudentDetail.portfolio?.detailedSkills || []).map((s) => (
                    <span key={s.id} className="np-chip">
                      {s.name} ({s.proficiencyLevel})
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <strong style={{ fontSize: 12.5 }}>
                  Projects ({selectedStudentDetail.portfolio?.projects?.length || 0}):
                </strong>
                {(selectedStudentDetail.portfolio?.projects || []).map((p) => (
                  <p key={p.id} style={{ fontSize: 12.5, marginTop: 4 }}>
                    • <strong>{p.title}</strong> ({p.techStack})
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Drive Modal (Admin) */}
      {showDriveModal && (
        <div className="np-modal-backdrop" onClick={() => setShowDriveModal(false)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Publish New Placement Drive</h3>
              <button type="button" onClick={() => setShowDriveModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateDrive}>
              <div className="np-modal-body">
                <div className="np-form-grid">
                  <label className="np-field">
                    Company Name *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={driveForm.company}
                      onChange={(e) => setDriveForm((p) => ({ ...p, company: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Job Role *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={driveForm.role}
                      onChange={(e) => setDriveForm((p) => ({ ...p, role: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Package (CTC) *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={driveForm.ctc}
                      onChange={(e) => setDriveForm((p) => ({ ...p, ctc: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Min CGPA
                    <input
                      type="number"
                      step="0.1"
                      className="np-input"
                      value={driveForm.minCgpa}
                      onChange={(e) =>
                        setDriveForm((p) => ({ ...p, minCgpa: Number(e.target.value) }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Drive Date *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={driveForm.driveDate}
                      onChange={(e) => setDriveForm((p) => ({ ...p, driveDate: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Application Deadline
                    <input
                      type="text"
                      className="np-input"
                      value={driveForm.applicationDeadline}
                      onChange={(e) =>
                        setDriveForm((p) => ({ ...p, applicationDeadline: e.target.value }))
                      }
                    />
                  </label>
                </div>
                <label className="np-field">
                  Eligible Departments (comma-separated)
                  <input
                    type="text"
                    className="np-input"
                    value={driveForm.eligibleDepartments}
                    onChange={(e) =>
                      setDriveForm((p) => ({ ...p, eligibleDepartments: e.target.value }))
                    }
                  />
                </label>
                <label className="np-field">
                  Required Skills (comma-separated)
                  <input
                    type="text"
                    className="np-input"
                    value={driveForm.requiredSkills}
                    onChange={(e) =>
                      setDriveForm((p) => ({ ...p, requiredSkills: e.target.value }))
                    }
                  />
                </label>
                <label className="np-field">
                  Description / Intro
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={driveForm.intro}
                    onChange={(e) => setDriveForm((p) => ({ ...p, intro: e.target.value }))}
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setShowDriveModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary">
                  Publish &amp; Notify Students
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
