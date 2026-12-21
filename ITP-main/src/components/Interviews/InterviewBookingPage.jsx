import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Building2,
  Video,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  MessageSquare,
  Search,
  Star,
  X,
  Trash2,
  ClipboardList,
  BellRing,
} from 'lucide-react';
import { api } from '../../services/api';
import '../../styles/modulesCommon.css';

const STATUS_PILL = {
  Open: 'green',
  Closed: 'amber',
  Completed: 'blue',
  Cancelled: 'red',
  Booked: 'blue',
  Confirmed: 'green',
  'No Show': 'red',
};

export default function InterviewBookingPage({
  userRole = 'student',
  globalSearch = '',
  onNotify,
  onRefreshNotifications,
}) {
  const isStaff = userRole === 'faculty' || userRole === 'admin';
  const [activeTab, setActiveTab] = useState(isStaff ? 'manage-bookings' : 'available');
  const [schedules, setSchedules] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');

  // Booking Modal (Student)
  const [bookingTarget, setBookingTarget] = useState(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Staff Modals: Add Company, Create Schedule, Provide Feedback
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    name: '',
    industry: 'Software & Cloud',
    location: 'Chennai / Bengaluru',
    website: '',
    description: '',
    logoColor: '#2563eb',
  });

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    companyId: '',
    title: '',
    interviewType: 'Mock Interview',
    interviewerName: '',
    interviewerRole: 'Senior Engineer / Faculty Panel',
    interviewDate: '2026-12-22',
    startTime: '10:00',
    endTime: '11:30',
    mode: 'Online',
    meetingLinkOrRoom: 'https://meet.neopat.srit.edu/mock-room',
    maxSlots: 6,
    targetYear: 3,
    instructions: '',
  });

  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    technicalScore: 8,
    communicationScore: 8,
    problemSolvingScore: 8,
    strengths: '',
    improvements: '',
    comments: '',
    recommendation: 'Ready',
  });

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [schedRes, compRes] = await Promise.all([
        api.getSchedules(),
        api.getCompanies(),
      ]);
      setSchedules(schedRes || []);
      setCompanies(compRes || []);
      if (compRes?.length && !scheduleForm.companyId) {
        setScheduleForm((p) => ({ ...p, companyId: String(compRes[0].id) }));
      }
      if (isStaff) {
        const bRes = await api.getAllBookings();
        setAllBookings(bRes || []);
      } else {
        const myRes = await api.getMyBookings();
        setMyBookings(myRes || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load interview data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [userRole]);

  const effectiveSearch = (search || globalSearch || '').trim().toLowerCase();

  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      if (typeFilter !== 'All' && s.interview_type !== typeFilter) return false;
      if (companyFilter !== 'All' && String(s.company_id) !== String(companyFilter)) return false;
      if (effectiveSearch) {
        const hay = `${s.title} ${s.company_name} ${s.interviewer_name} ${s.interview_type}`.toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [schedules, typeFilter, companyFilter, effectiveSearch]);

  const upcomingBookings = useMemo(
    () => myBookings.filter((b) => ['Booked', 'Confirmed'].includes(b.status)),
    [myBookings]
  );

  const historyBookings = useMemo(
    () => myBookings.filter((b) => ['Completed', 'Cancelled', 'No Show'].includes(b.status)),
    [myBookings]
  );

  async function handleConfirmBook(e) {
    e.preventDefault();
    if (!bookingTarget) return;
    setSubmitting(true);
    try {
      await api.bookInterview(bookingTarget.id, bookingNotes);
      onNotify?.(`Booked slot for ${bookingTarget.company_name} — ${bookingTarget.title}`);
      setBookingTarget(null);
      setBookingNotes('');
      await loadAll();
      onRefreshNotifications?.();
    } catch (err) {
      onNotify?.(err.message || 'Could not book slot.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelBooking(bookingId) {
    try {
      await api.updateBookingStatus(bookingId, 'Cancelled');
      onNotify?.('Interview booking cancelled.');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to cancel booking.');
    }
  }

  async function handleCreateCompany(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api.createCompany(companyForm);
      onNotify?.(`Company "${created.name}" added.`);
      setShowCompanyModal(false);
      setCompanyForm({
        name: '',
        industry: 'Software & Cloud',
        location: 'Chennai / Bengaluru',
        website: '',
        description: '',
        logoColor: '#2563eb',
      });
      await loadAll();
      setScheduleForm((p) => ({ ...p, companyId: String(created.id) }));
    } catch (err) {
      onNotify?.(err.message || 'Failed to add company.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateSchedule(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createSchedule({
        ...scheduleForm,
        companyId: Number(scheduleForm.companyId),
        maxSlots: Number(scheduleForm.maxSlots),
        targetYear: Number(scheduleForm.targetYear),
      });
      onNotify?.('Interview schedule created.');
      setShowScheduleModal(false);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to create schedule.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteSchedule(id) {
    try {
      await api.deleteSchedule(id);
      onNotify?.('Schedule removed.');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove schedule.');
    }
  }

  async function handleStaffStatusChange(bookingId, nextStatus) {
    try {
      await api.updateBookingStatus(bookingId, nextStatus);
      onNotify?.(`Booking updated to ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to update status.');
    }
  }

  async function handleSubmitFeedback(e) {
    e.preventDefault();
    if (!feedbackTarget) return;
    setSubmitting(true);
    try {
      await api.submitInterviewFeedback(feedbackTarget.id, feedbackForm);
      onNotify?.('Interview feedback saved and sent to student.');
      setFeedbackTarget(null);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to save feedback.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDispatchReminders() {
    try {
      const res = await api.runInterviewReminders();
      onNotify?.(`Sent ${res.remindersSent} upcoming interview reminder(s).`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to send reminders.');
    }
  }

  return (
    <div className="np-mod-page">
      {/* Header Banner */}
      <section className="np-mod-hero">
        <div>
          <h1>Interview Booking Tracker</h1>
          <p>
            {isStaff
              ? 'Manage companies, publish mock & placement interview slots, update booking statuses, and submit structured candidate feedback.'
              : 'Browse available mock & company interview slots, reserve your seat with duplicate-conflict protection, and review panel feedback.'}
          </p>
        </div>

        {isStaff && (
          <div className="np-mod-hero-actions">
            <button
              type="button"
              className="np-hero-btn secondary"
              onClick={handleDispatchReminders}
            >
              <BellRing size={14} /> Send Reminders
            </button>
            <button
              type="button"
              className="np-hero-btn secondary"
              onClick={() => setShowCompanyModal(true)}
            >
              <Building2 size={14} /> Add Company
            </button>
            <button
              type="button"
              className="np-hero-btn"
              onClick={() => setShowScheduleModal(true)}
            >
              <Plus size={14} /> Create Interview Slot
            </button>
          </div>
        )}
      </section>

      {/* KPI Strip */}
      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue">
            <Calendar size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">
              {schedules.filter((s) => s.status === 'Open').length}
            </strong>
            <span className="np-kpi-label">Open Interview Schedules</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">
              {isStaff ? allBookings.length : upcomingBookings.length}
            </strong>
            <span className="np-kpi-label">
              {isStaff ? 'Total Student Bookings' : 'My Upcoming Interviews'}
            </span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple">
            <MessageSquare size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">
              {isStaff
                ? allBookings.filter((b) => b.feedback_id).length
                : myBookings.filter((b) => b.feedback_id).length}
            </strong>
            <span className="np-kpi-label">Feedback Evaluations</span>
          </div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon amber">
            <Building2 size={18} />
          </span>
          <div>
            <strong className="np-kpi-val">{companies.length}</strong>
            <span className="np-kpi-label">Partner Companies</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="dashboard-tabs-row" role="tablist">
        {isStaff ? (
          <>
            <button
              type="button"
              className={`dashboard-tab-btn ${activeTab === 'manage-bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('manage-bookings')}
            >
              Student Bookings ({allBookings.length})
            </button>
            <button
              type="button"
              className={`dashboard-tab-btn ${activeTab === 'available' ? 'active' : ''}`}
              onClick={() => setActiveTab('available')}
            >
              Schedules &amp; Slots ({schedules.length})
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={`dashboard-tab-btn ${activeTab === 'available' ? 'active' : ''}`}
              onClick={() => setActiveTab('available')}
            >
              Available Slots ({schedules.length})
            </button>
            <button
              type="button"
              className={`dashboard-tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              My Upcoming ({upcomingBookings.length})
            </button>
            <button
              type="button"
              className={`dashboard-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              History &amp; Feedback ({historyBookings.length})
            </button>
          </>
        )}
      </div>

      {error && <div className="np-alert-error">{error}</div>}

      {/* Filter Bar on Schedules */}
      {activeTab === 'available' && (
        <section className="np-card">
          <div className="np-filter-bar">
            <div className="np-search-input-wrap">
              <Search size={15} color="#6b7280" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, interview title, or panelist..."
              />
            </div>
            <select
              className="np-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Interview Types</option>
              <option value="Mock Interview">Mock Interview</option>
              <option value="Technical">Technical</option>
              <option value="Coding Round">Coding Round</option>
              <option value="System Design">System Design</option>
              <option value="HR">HR</option>
            </select>
            <select
              className="np-select"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="All">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {loading ? (
        <div className="np-card">
          <div className="skeleton-shimmer" style={{ height: 140 }} />
        </div>
      ) : activeTab === 'available' ? (
        filteredSchedules.length === 0 ? (
          <div className="np-card np-empty-box">
            <Calendar size={32} />
            <p>No interview schedules match your filters.</p>
          </div>
        ) : (
          <div className="np-two-col-grid">
            {filteredSchedules.map((sched) => {
              const slotsLeft = Math.max(0, sched.max_slots - sched.booked_slots);
              const alreadyBooked = Boolean(sched.my_booking_id);
              const canBook =
                !isStaff && sched.status === 'Open' && slotsLeft > 0 && !alreadyBooked;

              return (
                <article key={sched.id} className="np-item-card">
                  <div className="np-item-head">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <div
                        className="np-company-badge"
                        style={{ backgroundColor: sched.logo_color || '#1d4ed8' }}
                      >
                        {sched.logo_initials || sched.company_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                          {sched.company_name} • {sched.interview_type}
                        </span>
                        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                          {sched.title}
                        </h3>
                      </div>
                    </div>
                    <span className={`np-pill ${STATUS_PILL[sched.status] || 'slate'}`}>
                      {sched.status}
                    </span>
                  </div>

                  <div className="np-meta-row">
                    <span>
                      <Calendar size={13} /> {sched.interview_date}
                    </span>
                    <span>
                      <Clock size={13} /> {sched.start_time} – {sched.end_time}
                    </span>
                    <span>
                      {sched.mode === 'Online' ? <Video size={13} /> : <MapPin size={13} />}{' '}
                      {sched.mode}
                    </span>
                  </div>

                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    <strong>Panelist:</strong> {sched.interviewer_name} ({sched.interviewer_role})
                    {sched.instructions ? ` — ${sched.instructions}` : ''}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: 'auto',
                      paddingTop: 8,
                      borderTop: '1px solid var(--border-light)',
                      gap: 10,
                    }}
                  >
                    <span className={`np-pill ${slotsLeft > 0 ? 'blue' : 'red'}`}>
                      {slotsLeft} of {sched.max_slots} slots left
                    </span>

                    {isStaff ? (
                      <button
                        type="button"
                        className="np-btn-outline"
                        onClick={() => handleDeleteSchedule(sched.id)}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    ) : alreadyBooked ? (
                      <span className="np-pill green">
                        <CheckCircle2 size={12} /> {sched.my_booking_status}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="np-btn-primary"
                        disabled={!canBook}
                        onClick={() => {
                          setBookingTarget(sched);
                          setBookingNotes('');
                        }}
                      >
                        Book Slot
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : activeTab === 'upcoming' ? (
        <section className="np-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <Clock size={18} />
              </span>
              <h2 className="np-card-title">Upcoming Booked Interviews</h2>
            </div>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="np-empty-box">
              <Calendar size={30} />
              <p>No upcoming interviews booked yet. Explore Available Slots to reserve one!</p>
              <button
                type="button"
                className="np-btn-primary"
                onClick={() => setActiveTab('available')}
              >
                Browse Available Slots
              </button>
            </div>
          ) : (
            <div className="np-two-col-grid">
              {upcomingBookings.map((b) => (
                <div key={b.id} className="np-item-card">
                  <div className="np-item-head">
                    <div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                        {b.company_name} • {b.interview_type}
                      </span>
                      <h3 style={{ fontSize: 15, fontWeight: 700 }}>{b.title}</h3>
                    </div>
                    <span className={`np-pill ${STATUS_PILL[b.status] || 'blue'}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="np-meta-row">
                    <span>
                      <Calendar size={13} /> {b.interview_date}
                    </span>
                    <span>
                      <Clock size={13} /> {b.start_time} – {b.end_time}
                    </span>
                    <span>
                      <MapPin size={13} /> {b.mode}: {b.meeting_link_or_room || 'TBD'}
                    </span>
                  </div>
                  {b.student_notes && (
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      <strong>Your Prep Note:</strong> {b.student_notes}
                    </p>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => handleCancelBooking(b.id)}
                    >
                      Cancel Booking
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : activeTab === 'history' ? (
        <section className="np-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <ClipboardList size={18} />
              </span>
              <h2 className="np-card-title">Interview History &amp; Panel Feedback</h2>
            </div>
          </div>

          {historyBookings.length === 0 ? (
            <div className="np-empty-box">
              <ClipboardList size={30} />
              <p>Completed and past interviews with feedback will appear here.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {historyBookings.map((b) => (
                <div key={b.id} className="np-item-card">
                  <div className="np-item-head">
                    <div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                        {b.company_name} • {b.interview_date} ({b.interview_type})
                      </span>
                      <h3 style={{ fontSize: 15, fontWeight: 700 }}>{b.title}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {b.recommendation && (
                        <span className="np-pill purple">{b.recommendation}</span>
                      )}
                      <span className={`np-pill ${STATUS_PILL[b.status] || 'slate'}`}>
                        {b.status}
                      </span>
                    </div>
                  </div>

                  {b.feedback_id ? (
                    <div
                      style={{
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 10,
                        padding: 14,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div className="np-meta-row">
                        <span>
                          <Star size={13} color="#f59e0b" /> <strong>Overall:</strong>{' '}
                          {b.overall_rating}/10
                        </span>
                        <span>
                          <strong>Technical:</strong> {b.technical_score}/10
                        </span>
                        <span>
                          <strong>Communication:</strong> {b.communication_score}/10
                        </span>
                        <span>
                          <strong>Problem Solving:</strong> {b.problem_solving_score}/10
                        </span>
                      </div>
                      {b.strengths && (
                        <p style={{ fontSize: 12.5, color: 'var(--text-primary)' }}>
                          <strong>Strengths:</strong> {b.strengths}
                        </p>
                      )}
                      {b.improvements && (
                        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                          <strong>Areas to Improve:</strong> {b.improvements}
                        </p>
                      )}
                      {b.feedback_comments && (
                        <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                          <strong>Panel Notes:</strong> {b.feedback_comments}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      No feedback submitted for this session.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Staff: Manage Student Bookings */
        <section className="np-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <ClipboardList size={18} />
              </span>
              <h2 className="np-card-title">Manage Student Bookings &amp; Feedback</h2>
            </div>
          </div>
          {allBookings.length === 0 ? (
            <div className="np-empty-box">
              <AlertCircle size={30} />
              <p>No student interview bookings recorded yet.</p>
            </div>
          ) : (
            <div className="np-table-wrap">
              <table className="np-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Company &amp; Interview</th>
                    <th>Date &amp; Time</th>
                    <th>Status</th>
                    <th>Feedback</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allBookings.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.student_name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {b.register_number} • {b.year_label}
                        </div>
                      </td>
                      <td>
                        <strong>{b.company_name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {b.title} ({b.interview_type})
                        </div>
                      </td>
                      <td>
                        {b.interview_date}
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {b.start_time} – {b.end_time}
                        </div>
                      </td>
                      <td>
                        <select
                          className="np-select"
                          value={b.status}
                          onChange={(e) => handleStaffStatusChange(b.id, e.target.value)}
                        >
                          <option value="Booked">Booked</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="No Show">No Show</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        {b.feedback_id ? (
                          <span className="np-pill green">
                            {b.overall_rating}/10 ({b.recommendation})
                          </span>
                        ) : (
                          <span className="np-pill slate">Pending</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="np-btn-outline"
                          onClick={() => {
                            setFeedbackTarget(b);
                            setFeedbackForm({
                              technicalScore: b.technical_score || 8,
                              communicationScore: b.communication_score || 8,
                              problemSolvingScore: b.problem_solving_score || 8,
                              strengths: b.strengths || '',
                              improvements: b.improvements || '',
                              comments: b.feedback_comments || '',
                              recommendation: b.recommendation || 'Ready',
                            });
                          }}
                        >
                          {b.feedback_id ? 'Edit Feedback' : 'Add Feedback'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Book Slot Modal (Student) */}
      {bookingTarget && (
        <div className="np-modal-backdrop" onClick={() => setBookingTarget(null)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Confirm Interview Booking</h3>
              <button type="button" onClick={() => setBookingTarget(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleConfirmBook}>
              <div className="np-modal-body">
                <div className="np-alert-info">
                  <strong>{bookingTarget.company_name}</strong> — {bookingTarget.title}
                  <div style={{ marginTop: 4 }}>
                    {bookingTarget.interview_date} • {bookingTarget.start_time} –{' '}
                    {bookingTarget.end_time} ({bookingTarget.mode})
                  </div>
                </div>
                <label className="np-field">
                  Preparation Notes / Topics to Focus On (optional)
                  <textarea
                    rows={3}
                    className="np-textarea"
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="e.g. Need feedback on DSA dry runs and project explanation."
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setBookingTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary" disabled={submitting}>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Company Modal (Staff) */}
      {showCompanyModal && (
        <div className="np-modal-backdrop" onClick={() => setShowCompanyModal(false)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Add Partner Company</h3>
              <button type="button" onClick={() => setShowCompanyModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateCompany}>
              <div className="np-modal-body">
                <div className="np-form-grid">
                  <label className="np-field">
                    Company Name *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={companyForm.name}
                      onChange={(e) => setCompanyForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Industry
                    <input
                      type="text"
                      className="np-input"
                      value={companyForm.industry}
                      onChange={(e) => setCompanyForm((p) => ({ ...p, industry: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Location
                    <input
                      type="text"
                      className="np-input"
                      value={companyForm.location}
                      onChange={(e) => setCompanyForm((p) => ({ ...p, location: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Website
                    <input
                      type="url"
                      className="np-input"
                      value={companyForm.website}
                      onChange={(e) => setCompanyForm((p) => ({ ...p, website: e.target.value }))}
                    />
                  </label>
                </div>
                <label className="np-field">
                  Description
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={companyForm.description}
                    onChange={(e) => setCompanyForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setShowCompanyModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary" disabled={submitting}>
                  Save Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Schedule Modal (Staff) */}
      {showScheduleModal && (
        <div className="np-modal-backdrop" onClick={() => setShowScheduleModal(false)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Create Interview Schedule &amp; Slots</h3>
              <button type="button" onClick={() => setShowScheduleModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateSchedule}>
              <div className="np-modal-body">
                <div className="np-form-grid">
                  <label className="np-field">
                    Company *
                    <select
                      className="np-select"
                      required
                      value={scheduleForm.companyId}
                      onChange={(e) => setScheduleForm((p) => ({ ...p, companyId: e.target.value }))}
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="np-field">
                    Interview Type *
                    <select
                      className="np-select"
                      value={scheduleForm.interviewType}
                      onChange={(e) =>
                        setScheduleForm((p) => ({ ...p, interviewType: e.target.value }))
                      }
                    >
                      <option value="Mock Interview">Mock Interview</option>
                      <option value="Technical">Technical</option>
                      <option value="Coding Round">Coding Round</option>
                      <option value="System Design">System Design</option>
                      <option value="HR">HR</option>
                    </select>
                  </label>
                </div>
                <label className="np-field">
                  Schedule Title *
                  <input
                    type="text"
                    required
                    className="np-input"
                    placeholder="e.g. Zoho Round 2 DSA Mock Panel"
                    value={scheduleForm.title}
                    onChange={(e) => setScheduleForm((p) => ({ ...p, title: e.target.value }))}
                  />
                </label>
                <div className="np-form-grid">
                  <label className="np-field">
                    Interviewer Name *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={scheduleForm.interviewerName}
                      onChange={(e) =>
                        setScheduleForm((p) => ({ ...p, interviewerName: e.target.value }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Interviewer Role
                    <input
                      type="text"
                      className="np-input"
                      value={scheduleForm.interviewerRole}
                      onChange={(e) =>
                        setScheduleForm((p) => ({ ...p, interviewerRole: e.target.value }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Interview Date *
                    <input
                      type="date"
                      required
                      className="np-input"
                      value={scheduleForm.interviewDate}
                      onChange={(e) =>
                        setScheduleForm((p) => ({ ...p, interviewDate: e.target.value }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Available Slots *
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      className="np-input"
                      value={scheduleForm.maxSlots}
                      onChange={(e) => setScheduleForm((p) => ({ ...p, maxSlots: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Start Time *
                    <input
                      type="time"
                      required
                      className="np-input"
                      value={scheduleForm.startTime}
                      onChange={(e) => setScheduleForm((p) => ({ ...p, startTime: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    End Time *
                    <input
                      type="time"
                      required
                      className="np-input"
                      value={scheduleForm.endTime}
                      onChange={(e) => setScheduleForm((p) => ({ ...p, endTime: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Mode
                    <select
                      className="np-select"
                      value={scheduleForm.mode}
                      onChange={(e) => setScheduleForm((p) => ({ ...p, mode: e.target.value }))}
                    >
                      <option value="Online">Online</option>
                      <option value="In-Person">In-Person</option>
                    </select>
                  </label>
                  <label className="np-field">
                    Meeting Link / Room
                    <input
                      type="text"
                      className="np-input"
                      value={scheduleForm.meetingLinkOrRoom}
                      onChange={(e) =>
                        setScheduleForm((p) => ({ ...p, meetingLinkOrRoom: e.target.value }))
                      }
                    />
                  </label>
                </div>
                <label className="np-field">
                  Instructions for Students
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={scheduleForm.instructions}
                    onChange={(e) => setScheduleForm((p) => ({ ...p, instructions: e.target.value }))}
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setShowScheduleModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary" disabled={submitting}>
                  Publish Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal (Staff) */}
      {feedbackTarget && (
        <div className="np-modal-backdrop" onClick={() => setFeedbackTarget(null)}>
          <div className="np-modal" onClick={(e) => e.stopPropagation()}>
            <div className="np-modal-head">
              <h3>Interview Feedback — {feedbackTarget.student_name}</h3>
              <button type="button" onClick={() => setFeedbackTarget(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitFeedback}>
              <div className="np-modal-body">
                <div className="np-form-grid">
                  <label className="np-field">
                    Technical Score (0–10)
                    <input
                      type="number"
                      min="0"
                      max="10"
                      required
                      className="np-input"
                      value={feedbackForm.technicalScore}
                      onChange={(e) =>
                        setFeedbackForm((p) => ({ ...p, technicalScore: Number(e.target.value) }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Communication Score (0–10)
                    <input
                      type="number"
                      min="0"
                      max="10"
                      required
                      className="np-input"
                      value={feedbackForm.communicationScore}
                      onChange={(e) =>
                        setFeedbackForm((p) => ({
                          ...p,
                          communicationScore: Number(e.target.value),
                        }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Problem Solving (0–10)
                    <input
                      type="number"
                      min="0"
                      max="10"
                      required
                      className="np-input"
                      value={feedbackForm.problemSolvingScore}
                      onChange={(e) =>
                        setFeedbackForm((p) => ({
                          ...p,
                          problemSolvingScore: Number(e.target.value),
                        }))
                      }
                    />
                  </label>
                  <label className="np-field">
                    Recommendation
                    <select
                      className="np-select"
                      value={feedbackForm.recommendation}
                      onChange={(e) =>
                        setFeedbackForm((p) => ({ ...p, recommendation: e.target.value }))
                      }
                    >
                      <option value="Strong Hire">Strong Hire</option>
                      <option value="Ready">Ready</option>
                      <option value="Needs Practice">Needs Practice</option>
                      <option value="Follow-up Required">Follow-up Required</option>
                    </select>
                  </label>
                </div>
                <label className="np-field">
                  Key Strengths
                  <textarea
                    rows={2}
                    required
                    className="np-textarea"
                    value={feedbackForm.strengths}
                    onChange={(e) => setFeedbackForm((p) => ({ ...p, strengths: e.target.value }))}
                  />
                </label>
                <label className="np-field">
                  Areas for Improvement
                  <textarea
                    rows={2}
                    required
                    className="np-textarea"
                    value={feedbackForm.improvements}
                    onChange={(e) =>
                      setFeedbackForm((p) => ({ ...p, improvements: e.target.value }))
                    }
                  />
                </label>
                <label className="np-field">
                  Additional Comments
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={feedbackForm.comments}
                    onChange={(e) => setFeedbackForm((p) => ({ ...p, comments: e.target.value }))}
                  />
                </label>
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setFeedbackTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary" disabled={submitting}>
                  Save Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
