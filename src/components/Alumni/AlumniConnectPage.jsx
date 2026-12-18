import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Building2,
  GraduationCap,
  MapPin,
  Search,
  MessageSquare,
  Send,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Award,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import '../../styles/modulesCommon.css';

const REQ_PILL = {
  Pending: 'amber',
  Accepted: 'green',
  Rejected: 'red',
  Completed: 'blue',
};

export default function AlumniConnectPage({
  user,
  globalSearch = '',
  onNotify,
  onRefreshNotifications,
}) {
  const userRole = user?.role || 'student';
  const canManageAlumni = userRole === 'alumni' || userRole === 'admin';
  const [activeTab, setActiveTab] = useState(
    userRole === 'alumni' ? 'mentorships' : 'directory'
  );
  const [alumniList, setAlumniList] = useState([]);
  const [filtersMeta, setFiltersMeta] = useState({
    companies: [],
    departments: [],
    graduationYears: [],
    skills: [],
  });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & filters
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('All');

  // Detail & Mentorship Request Modals
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [requestForm, setRequestForm] = useState({
    topic: '',
    targetCompany: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Threaded Messaging
  const [activeThread, setActiveThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState('');
  const [loadingThread, setLoadingThread] = useState(false);

  // Alumni Registration / Edit Modal
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [alumniForm, setAlumniForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: user?.department || 'Computer Science & Engineering (CSE)',
    graduationYear: 2023,
    company: '',
    jobTitle: '',
    location: 'Chennai, Tamil Nadu',
    experienceYears: 2,
    skills: 'Java, Data Structures, SQL, System Design',
    bio: '',
    linkedinUrl: '',
    placementExperience: '',
    successStory: '',
    isAvailable: true,
  });

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [alum, meta, reqs] = await Promise.all([
        api.getAlumni(),
        api.getAlumniFilters(),
        api.getMentorshipRequests(),
      ]);
      setAlumniList(alum || []);
      setFiltersMeta(
        meta || { companies: [], departments: [], graduationYears: [], skills: [] }
      );
      setRequests(reqs || []);
    } catch (err) {
      setError(err.message || 'Failed to load alumni network.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [user?.id]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filteredAlumni = useMemo(() => {
    return alumniList.filter((a) => {
      if (companyFilter !== 'All' && a.company !== companyFilter) return false;
      if (deptFilter !== 'All' && a.department !== deptFilter) return false;
      if (yearFilter !== 'All' && String(a.graduation_year) !== String(yearFilter))
        return false;
      if (
        skillFilter !== 'All' &&
        !(a.skills || []).some((s) => s.toLowerCase().includes(skillFilter.toLowerCase()))
      ) {
        return false;
      }
      if (effectiveSearch) {
        const hay = [
          a.name,
          a.company,
          a.job_title,
          a.department,
          a.location,
          ...(a.skills || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [alumniList, companyFilter, deptFilter, yearFilter, skillFilter, effectiveSearch]);

  async function handleSendRequest(e) {
    e.preventDefault();
    if (!requestTarget) return;
    setSubmitting(true);
    try {
      await api.sendMentorshipRequest({
        alumniId: requestTarget.id,
        topic: requestForm.topic,
        targetCompany: requestForm.targetCompany || requestTarget.company,
        message: requestForm.message,
      });
      onNotify?.(`Mentorship request sent to ${requestTarget.name}!`);
      setRequestTarget(null);
      setRequestForm({ topic: '', targetCompany: '', message: '' });
      await loadAll();
      setActiveTab('mentorships');
    } catch (err) {
      onNotify?.(err.message || 'Failed to send request.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRespond(reqId, status) {
    try {
      const responseText =
        status === 'Accepted'
          ? 'Happy to mentor you! Feel free to message me your questions here.'
          : status === 'Completed'
          ? 'Mentorship session marked completed. Best wishes for your placements!'
          : 'Currently at full capacity — please check back next week.';
      await api.respondMentorshipRequest(reqId, status, responseText);
      onNotify?.(`Mentorship request marked ${status}.`);
      await loadAll();
      onRefreshNotifications?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to respond.');
    }
  }

  async function openThread(reqItem) {
    setActiveThread(reqItem);
    setLoadingThread(true);
    try {
      const msgs = await api.getMentorshipMessages(reqItem.id);
      setMessages(msgs || []);
    } catch (err) {
      onNotify?.(err.message || 'Failed to load messages.');
    } finally {
      setLoadingThread(false);
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!activeThread || !msgText.trim()) return;
    try {
      const sent = await api.sendMentorshipMessage(activeThread.id, msgText.trim());
      setMessages((prev) => [...prev, sent]);
      setMsgText('');
      onRefreshNotifications?.();
    } catch (err) {
      onNotify?.(err.message || 'Failed to send message.');
    }
  }

  async function handleRegisterAlumni(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.registerAlumniProfile(alumniForm);
      onNotify?.('Alumni profile saved!');
      setShowRegisterModal(false);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to save alumni profile.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="np-mod-page">
      {/* Header */}
      <section className="np-mod-hero">
        <div>
          <h1>Senior &amp; Alumni Connect</h1>
          <p>
            Discover SRIT alumni working at top product &amp; service companies, read real
            interview experiences, request 1-on-1 mentorship, and message mentors directly.
          </p>
        </div>
        {canManageAlumni && (
          <div className="np-mod-hero-actions">
            <button
              type="button"
              className="np-hero-btn"
              onClick={() => setShowRegisterModal(true)}
            >
              <UserPlus size={14} />{' '}
              {userRole === 'alumni' ? 'Update My Alumni Profile' : 'Register Alumni'}
            </button>
          </div>
        )}
      </section>

      {/* KPI Cards */}
      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue">
            <Users size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{alumniList.length}</strong>
            <span className="np-kpi-label">Verified Alumni Mentors</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green">
            <Building2 size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{filtersMeta.companies.length}</strong>
            <span className="np-kpi-label">Represented Companies</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple">
            <MessageSquare size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{requests.length}</strong>
            <span className="np-kpi-label">
              {userRole === 'alumni' ? 'Student Mentorship Requests' : 'My Mentorship Threads'}
            </span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber">
            <Award size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">
              {alumniList.filter((a) => Boolean(a.placement_experience)).length}
            </strong>
            <span className="np-kpi-label">Placement Stories Shared</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs-row" role="tablist">
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'directory' ? 'active' : ''}`}
          onClick={() => setActiveTab('directory')}
        >
          Alumni Directory ({filteredAlumni.length})
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'stories' ? 'active' : ''}`}
          onClick={() => setActiveTab('stories')}
        >
          Placement Stories &amp; Experiences
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'mentorships' ? 'active' : ''}`}
          onClick={() => setActiveTab('mentorships')}
        >
          Mentorship Requests &amp; Chat ({requests.length})
        </button>
      </div>

      {error && <div className="np-alert-error">{error}</div>}

      {/* Directory Filters */}
      {activeTab === 'directory' && (
        <section className="np-card">
          <div className="np-filter-bar">
            <div className="np-search-input-wrap">
              <Search size={15} color="#6b7280" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search e.g. Zoho, Java, Arjun, Cloud..."
              />
            </div>
            <select
              className="np-select"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="All">All Companies</option>
              {filtersMeta.companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              className="np-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {filtersMeta.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              className="np-select"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="All">All Batches</option>
              {filtersMeta.graduationYears.map((y) => (
                <option key={y} value={y}>
                  Class of {y}
                </option>
              ))}
            </select>
            <select
              className="np-select"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
            >
              <option value="All">All Skills</option>
              {filtersMeta.skills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {loading ? (
        <div className="np-card">
          <div className="skeleton-shimmer" style={{ height: 150 }} />
        </div>
      ) : activeTab === 'directory' ? (
        filteredAlumni.length === 0 ? (
          <div className="np-card np-empty-box">
            <Users size={32} />
            <p>No alumni match your selected filters.</p>
          </div>
        ) : (
          <div className="np-two-col-grid">
            {filteredAlumni.map((al) => (
              <article key={al.id} className="np-item-card">
                <div className="np-item-head">
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div
                      className="np-company-badge"
                      style={{ background: '#081236', borderRadius: '50%' }}
                    >
                      {al.name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </div>
                    <div>
                      <h3 style={{ fontSize: 15.5, fontWeight: 700 }}>{al.name}</h3>
                      <span style={{ fontSize: 12.5, color: 'var(--primary-blue)', fontWeight: 600 }}>
                        {al.job_title} at {al.company}
                      </span>
                    </div>
                  </div>
                  <span className={`np-pill ${al.isAvailable ? 'green' : 'slate'}`}>
                    {al.isAvailable ? 'Mentor Open' : 'Busy'}
                  </span>
                </div>

                <div className="np-meta-row">
                  <span>
                    <GraduationCap size={13} /> Class of {al.graduation_year} •{' '}
                    {al.department.split('(')[0].trim()}
                  </span>
                  <span>
                    <MapPin size={13} /> {al.location}
                  </span>
                </div>

                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {al.bio}
                </p>

                <div className="np-chip-list">
                  {(al.skills || []).map((sk) => (
                    <span key={sk} className="np-chip">
                      {sk}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginTop: 'auto',
                    paddingTop: 8,
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <button
                    type="button"
                    className="np-btn-outline"
                    onClick={() => setSelectedAlumni(al)}
                  >
                    Read Experience
                  </button>
                  {userRole === 'student' && (
                    <button
                      type="button"
                      className="np-btn-primary"
                      disabled={!al.isAvailable}
                      onClick={() => {
                        setRequestTarget(al);
                        setRequestForm({
                          topic: `${al.company} Interview Preparation`,
                          targetCompany: al.company,
                          message: '',
                        });
                      }}
                    >
                      <MessageSquare size={14} /> Request Mentorship
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : activeTab === 'stories' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {alumniList.map((al) => (
            <article key={al.id} className="np-card">
              <div className="np-card-header">
                <div>
                  <h2 className="np-card-title">
                    {al.name} — {al.company} ({al.job_title})
                  </h2>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Batch of {al.graduation_year} • {al.department}
                  </span>
                </div>
                <span className="np-pill purple">
                  <Sparkles size={12} /> Success Story
                </span>
              </div>
              {al.placement_experience && (
                <div style={{ marginBottom: 10 }}>
                  <strong style={{ fontSize: 12.5, color: 'var(--primary-blue)' }}>
                    Interview &amp; Placement Experience:
                  </strong>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55, marginTop: 4 }}>
                    {al.placement_experience}
                  </p>
                </div>
              )}
              {al.success_story && (
                <div>
                  <strong style={{ fontSize: 12.5, color: '#16a34a' }}>
                    Preparation Journey:
                  </strong>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55, marginTop: 4 }}>
                    {al.success_story}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        /* Mentorship Requests & Chat */
        <div className="np-two-col-grid">
          <section className="np-card">
            <div className="np-card-header">
              <h2 className="np-card-title">Mentorship Requests</h2>
            </div>
            {requests.length === 0 ? (
              <div className="np-empty-box">
                <MessageSquare size={28} />
                <p>No mentorship requests yet. Find an alumni mentor from the directory!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {requests.map((r) => (
                  <div key={r.id} className="np-item-card">
                    <div className="np-item-head">
                      <div>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
                          {userRole === 'alumni'
                            ? `From: ${r.student_name} (${r.register_number})`
                            : `Mentor: ${r.alumni_name} • ${r.alumni_company}`}
                        </span>
                        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>{r.topic}</h3>
                      </div>
                      <span className={`np-pill ${REQ_PILL[r.status] || 'slate'}`}>
                        {r.status}
                      </span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{r.message}</p>
                    {r.alumni_response && (
                      <div className="np-alert-info" style={{ fontSize: 12 }}>
                        <strong>Mentor Reply:</strong> {r.alumni_response}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                      {canManageAlumni && r.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            className="np-btn-primary"
                            onClick={() => handleRespond(r.id, 'Accepted')}
                          >
                            <CheckCircle2 size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            className="np-btn-outline"
                            onClick={() => handleRespond(r.id, 'Rejected')}
                          >
                            <XCircle size={14} /> Decline
                          </button>
                        </>
                      )}
                      {r.status === 'Accepted' && (
                        <button
                          type="button"
                          className="np-btn-primary"
                          onClick={() => openThread(r)}
                        >
                          <MessageSquare size={14} /> Open Chat
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="np-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="np-card-header">
              <h2 className="np-card-title">
                {activeThread
                  ? `Chat: ${activeThread.topic}`
                  : 'Student–Alumni Conversation'}
              </h2>
            </div>

            {!activeThread ? (
              <div className="np-empty-box">
                <MessageSquare size={28} />
                <p>Select an Accepted mentorship thread on the left to start chatting.</p>
              </div>
            ) : (
              <>
                <div
                  style={{
                    flex: 1,
                    minHeight: 240,
                    maxHeight: 360,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    padding: '6px 2px 14px',
                  }}
                >
                  {loadingThread ? (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Loading messages...</p>
                  ) : messages.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      No messages yet. Say hello to start the mentorship conversation!
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMe = m.sender_id === user?.id;
                      return (
                        <div
                          key={m.id}
                          style={{
                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '82%',
                            background: isMe ? 'var(--primary-blue)' : 'var(--bg-muted)',
                            color: isMe ? '#ffffff' : 'var(--text-primary)',
                            padding: '9px 13px',
                            borderRadius: 10,
                            fontSize: 13,
                          }}
                        >
                          <div style={{ fontSize: 10.5, opacity: 0.8, marginBottom: 3 }}>
                            {m.sender_name} ({m.sender_role})
                          </div>
                          <div>{m.message}</div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSendMessage}
                  style={{
                    display: 'flex',
                    gap: 8,
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <input
                    type="text"
                    className="np-input"
                    style={{ flex: 1 }}
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Write a message to your mentor/student..."
                  />
                  <button type="submit" className="np-btn-primary">
                    <Send size={14} /> Send
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {/* Alumni Experience Modal */}
      {selectedAlumni && (
        <div className="np-modal-backdrop" onClick={() => setSelectedAlumni(null)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>
                {selectedAlumni.name} — {selectedAlumni.company}
              </h3>
              <button type="button" onClick={() => setSelectedAlumni(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="np-modal-body">
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                <strong>{selectedAlumni.job_title}</strong> • Batch of{' '}
                {selectedAlumni.graduation_year} • {selectedAlumni.location}
              </p>
              {selectedAlumni.placement_experience && (
                <div>
                  <strong style={{ fontSize: 12.5, color: 'var(--primary-blue)' }}>
                    Placement Process &amp; Tips
                  </strong>
                  <p style={{ fontSize: 13, lineHeight: 1.55, marginTop: 4 }}>
                    {selectedAlumni.placement_experience}
                  </p>
                </div>
              )}
              {selectedAlumni.success_story && (
                <div>
                  <strong style={{ fontSize: 12.5, color: '#16a34a' }}>Success Story</strong>
                  <p style={{ fontSize: 13, lineHeight: 1.55, marginTop: 4 }}>
                    {selectedAlumni.success_story}
                  </p>
                </div>
              )}
              {selectedAlumni.linkedin_url && (
                <a
                  href={selectedAlumni.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="np-btn-outline"
                  style={{ alignSelf: 'flex-start' }}
                >
                  LinkedIn Profile <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Request Mentorship Modal */}
      {requestTarget && (
        <div className="np-modal-backdrop" onClick={() => setRequestTarget(null)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Request Mentorship — {requestTarget.name}</h3>
              <button type="button" onClick={() => setRequestTarget(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSendRequest}>
              <div className="np-modal-body">
                <div className="np-alert-info">
                  {requestTarget.job_title} at <strong>{requestTarget.company}</strong> (Class of{' '}
                  {requestTarget.graduation_year})
                </div>
                <label className="np-field">
                  Mentorship Topic *
                  <input
                    type="text"
                    required
                    className="np-input"
                    value={requestForm.topic}
                    onChange={(e) => setRequestForm((p) => ({ ...p, topic: e.target.value }))}
                  />
                </label>
                <label className="np-field">
                  Introduction &amp; Questions *
                  <textarea
                    rows={4}
                    required
                    className="np-textarea"
                    value={requestForm.message}
                    onChange={(e) => setRequestForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Introduce your academic background, target role, and what guidance you are looking for..."
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setRequestTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary" disabled={submitting}>
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alumni Profile Registration / Update Modal */}
      {showRegisterModal && (
        <div className="np-modal-backdrop" onClick={() => setShowRegisterModal(false)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Alumni Profile Registration</h3>
              <button type="button" onClick={() => setShowRegisterModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRegisterAlumni}>
              <div className="np-modal-body">
                <div className="np-form-grid">
                  <label className="np-field">
                    Name *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={alumniForm.name}
                      onChange={(e) => setAlumniForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Email *
                    <input
                      type="email"
                      required
                      className="np-input"
                      value={alumniForm.email}
                      onChange={(e) => setAlumniForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Company *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={alumniForm.company}
                      onChange={(e) => setAlumniForm((p) => ({ ...p, company: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Job Title *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={alumniForm.jobTitle}
                      onChange={(e) => setAlumniForm((p) => ({ ...p, jobTitle: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Department
                    <input
                      type="text"
                      className="np-input"
                      value={alumniForm.department}
                      onChange={(e) =>
                        setAlumniForm((p) => ({ ...p, department: e.target.value }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Graduation Year
                    <input
                      type="number"
                      className="np-input"
                      value={alumniForm.graduationYear}
                      onChange={(e) =>
                        setAlumniForm((p) => ({ ...p, graduationYear: Number(e.target.value) }))
                      }
                    />
                  </label>
                </div>
                <label className="np-field">
                  Skills (comma-separated)
                  <input
                    type="text"
                    className="np-input"
                    value={alumniForm.skills}
                    onChange={(e) => setAlumniForm((p) => ({ ...p, skills: e.target.value }))}
                  />
                </label>
                <label className="np-field">
                  Short Bio
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={alumniForm.bio}
                    onChange={(e) => setAlumniForm((p) => ({ ...p, bio: e.target.value }))}
                  />
                </label>
                <label className="np-field">
                  Placement Experience &amp; Interview Rounds
                  <textarea
                    rows={3}
                    className="np-textarea"
                    value={alumniForm.placementExperience}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, placementExperience: e.target.value }))
                    }
                  />
                </label>
                <label className="np-field">
                  Success Story
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={alumniForm.successStory}
                    onChange={(e) =>
                      setAlumniForm((p) => ({ ...p, successStory: e.target.value }))
                    }
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setShowRegisterModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary" disabled={submitting}>
                  Save Alumni Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
