import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
  Sliders,
  CalendarDays,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../services/api';
import '../../styles/modulesCommon.css';

const TYPE_LABELS = {
  All: 'All Categories',
  placement_drive: 'Placement Drives',
  deadline: 'Deadlines',
  interview: 'Interviews',
  mock_interview: 'Mock Interviews',
  mentorship: 'Mentorship',
  learning_activity: 'Learning Activities',
  skill_reminder: 'Skill Reminders',
  assignment: 'Assignments',
  weekly_digest: 'Weekly Digests',
  system: 'System',
};

const TYPE_PILL = {
  placement_drive: 'blue',
  deadline: 'red',
  interview: 'purple',
  mock_interview: 'purple',
  mentorship: 'green',
  learning_activity: 'blue',
  skill_reminder: 'amber',
  assignment: 'amber',
  weekly_digest: 'green',
  system: 'slate',
};

export default function NotificationsDigestPage({
  onNavigate,
  onNotify,
  onSyncNotifications,
}) {
  const [activeTab, setActiveTab] = useState('notifications');
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [typeFilter, setTypeFilter] = useState('All');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [digests, setDigests] = useState([]);
  const [prefs, setPrefs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [notifRes, digestRes, prefRes] = await Promise.all([
        api.getNotifications(),
        api.getWeeklyDigests(),
        api.getNotificationPreferences(),
      ]);
      setItems(notifRes.items || []);
      setUnreadCount(notifRes.unreadCount || 0);
      setDigests(digestRes || []);
      setPrefs(prefRes || null);
      onSyncNotifications?.(notifRes.items || []);
    } catch (err) {
      onNotify?.(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((n) => {
      if (typeFilter !== 'All' && n.type !== typeFilter) return false;
      if (unreadOnly && !n.unread) return false;
      return true;
    });
  }, [items, typeFilter, unreadOnly]);

  async function handleMarkRead(id) {
    try {
      await api.markNotificationRead(id);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to mark as read.');
    }
  }

  async function handleMarkAllRead() {
    try {
      await api.markAllNotificationsRead();
      onNotify?.('All notifications marked as read.');
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to mark all read.');
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteNotification(id);
      await loadAll();
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove notification.');
    }
  }

  async function handleGenerateDigest() {
    setGenerating(true);
    try {
      await api.generateWeeklyDigest();
      onNotify?.('Fresh Weekly Progress Digest generated!');
      await loadAll();
      setActiveTab('digest');
    } catch (err) {
      onNotify?.(err.message || 'Failed to generate digest.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleTogglePref(field) {
    if (!prefs) return;
    const nextVal = prefs[field] ? 0 : 1;
    try {
      const updated = await api.updateNotificationPreferences({ [field]: nextVal });
      setPrefs(updated);
      onNotify?.('Notification preference updated.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save preference.');
    }
  }

  async function handleChangeDigestDay(day) {
    try {
      const updated = await api.updateNotificationPreferences({ digest_day: day });
      setPrefs(updated);
      onNotify?.(`Weekly digest scheduled for ${day}.`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to update digest day.');
    }
  }

  return (
    <div className="np-mod-page">
      <section className="np-mod-hero">
        <div>
          <h1>Smart Notifications &amp; Weekly Digest</h1>
          <p>
            Stay on top of placement drives, interview reminders, mentorship replies, skill gap
            alerts, and automated weekly readiness summaries.
          </p>
        </div>
        <div className="np-mod-hero-actions">
          {unreadCount > 0 && (
            <button
              type="button"
              className="np-hero-btn secondary"
              onClick={handleMarkAllRead}
            >
              <CheckCheck size={14} /> Mark All Read ({unreadCount})
            </button>
          )}
          <button
            type="button"
            className="np-hero-btn"
            disabled={generating}
            onClick={handleGenerateDigest}
          >
            <RefreshCw size={14} /> {generating ? 'Generating...' : 'Generate Weekly Digest'}
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="dashboard-tabs-row" role="tablist">
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          Notifications ({items.length} • {unreadCount} Unread)
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'digest' ? 'active' : ''}`}
          onClick={() => setActiveTab('digest')}
        >
          Weekly Progress Digest ({digests.length})
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'preferences' ? 'active' : ''}`}
          onClick={() => setActiveTab('preferences')}
        >
          Preferences
        </button>
      </div>

      {loading ? (
        <div className="np-card">
          <div className="skeleton-shimmer" style={{ height: 150 }} />
        </div>
      ) : activeTab === 'notifications' ? (
        <>
          <section className="np-card">
            <div className="np-filter-bar">
              <select
                className="np-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                {Object.entries(TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={unreadOnly}
                  onChange={(e) => setUnreadOnly(e.target.checked)}
                />
                Unread only
              </label>
            </div>
          </section>

          <section className="np-card">
            {filteredItems.length === 0 ? (
              <div className="np-empty-box">
                <Bell size={30} />
                <p>No notifications match your current filter.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredItems.map((n) => (
                  <div
                    key={n.id}
                    className="np-item-card"
                    style={{
                      background: n.unread ? '#f8fbff' : '#ffffff',
                      borderColor: n.unread ? 'var(--primary-blue-border)' : 'var(--border-color)',
                    }}
                  >
                    <div className="np-item-head">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span className={`np-pill ${TYPE_PILL[n.type] || 'slate'}`}>
                            {TYPE_LABELS[n.type] || n.type}
                          </span>
                          {n.unread && <span className="np-pill blue">Unread</span>}
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            {String(n.created_at || '').slice(0, 16)}
                          </span>
                        </div>
                        <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>{n.title}</h3>
                      </div>

                      <div style={{ display: 'flex', gap: 6 }}>
                        {n.unread && (
                          <button
                            type="button"
                            className="np-btn-outline"
                            onClick={() => handleMarkRead(n.id)}
                          >
                            <CheckCircle2 size={13} /> Mark Read
                          </button>
                        )}
                        {n.link_route && onNavigate && (
                          <button
                            type="button"
                            className="np-btn-primary"
                            onClick={() => {
                              if (n.unread) handleMarkRead(n.id);
                              onNavigate(n.link_route);
                            }}
                          >
                            Open <ArrowRight size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="np-btn-outline"
                          onClick={() => handleDelete(n.id)}
                          aria-label="Delete notification"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    {n.message && (
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{n.message}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : activeTab === 'digest' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {digests.length === 0 ? (
            <div className="np-card np-empty-box">
              <CalendarDays size={32} />
              <p>No weekly digests generated yet. Click &ldquo;Generate Weekly Digest&rdquo; above!</p>
            </div>
          ) : (
            digests.map((d) => {
              const s = d.summary || {};
              return (
                <section key={d.id} className="np-card">
                  <div className="np-card-header">
                    <div>
                      <h2 className="np-card-title">
                        Weekly Readiness Digest ({d.week_start} to {d.week_end})
                      </h2>
                      <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {s.headline}
                      </p>
                    </div>
                    <span className="np-pill green">
                      <Sparkles size={12} /> Profile {s.profileCompletion ?? 0}%
                    </span>
                  </div>

                  <div className="np-kpi-grid" style={{ marginBottom: 14 }}>
                    <div className="np-kpi-card">
                      <div>
                        <strong className="np-kpi-val">{s.upcomingInterviews ?? 0}</strong>
                        <span className="np-kpi-label">Upcoming Interviews</span>
                      </div>
                    </div>
                    <div className="np-kpi-card">
                      <div>
                        <strong className="np-kpi-val">{s.completedInterviews ?? 0}</strong>
                        <span className="np-kpi-label">Completed Interviews</span>
                      </div>
                    </div>
                    <div className="np-kpi-card">
                      <div>
                        <strong className="np-kpi-val">{s.activeMentorships ?? 0}</strong>
                        <span className="np-kpi-label">Active Mentorships</span>
                      </div>
                    </div>
                    <div className="np-kpi-card">
                      <div>
                        <strong className="np-kpi-val">{s.topSkillMatchPct ?? 0}%</strong>
                        <span className="np-kpi-label">{s.topSkillMatchRole || 'Skill Match'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="np-two-col-grid">
                    <div className="np-item-card">
                      <strong style={{ fontSize: 13, color: 'var(--primary-blue)' }}>
                        Key Highlights
                      </strong>
                      <ul style={{ paddingLeft: 18, fontSize: 12.5, lineHeight: 1.6 }}>
                        {(s.highlights || []).map((h, idx) => (
                          <li key={idx}>{h}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="np-item-card">
                      <strong style={{ fontSize: 13, color: '#16a34a' }}>
                        Recommended Next Steps
                      </strong>
                      <ul style={{ paddingLeft: 18, fontSize: 12.5, lineHeight: 1.6 }}>
                        {(s.actionItems || []).map((a, idx) => (
                          <li key={idx}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              );
            })
          )}
        </div>
      ) : (
        /* Notification Preferences */
        <section className="np-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <Sliders size={18} />
              </span>
              <h2 className="np-card-title">Notification &amp; Digest Preferences</h2>
            </div>
          </div>

          {prefs && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                ['placement_drives', 'New Placement Drive Alerts'],
                ['deadlines', 'Application Deadline Reminders'],
                ['interviews', 'Interview & Mock Interview Reminders'],
                ['mentorship', 'Alumni Mentorship Updates & Messages'],
                ['learning_activities', 'New Learning Activities & Labs'],
                ['skill_reminders', 'Skill Gap & Roadmap Reminders'],
                ['assignments', 'Assignment & Assessment Reminders'],
                ['weekly_digest', 'Scheduled Weekly Progress Digest'],
                ['email_digest', 'Include Summary in Email Digest'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: '1px solid var(--border-light)',
                    cursor: 'pointer',
                    fontSize: 13.5,
                    fontWeight: 500,
                  }}
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[key])}
                    onChange={() => handleTogglePref(key)}
                  />
                </label>
              ))}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: '1px solid var(--border-light)',
                }}
              >
                <span style={{ fontSize: 13.5, fontWeight: 500 }}>
                  Weekly Digest Delivery Day
                </span>
                <select
                  className="np-select"
                  value={prefs.digest_day || 'Sunday'}
                  onChange={(e) => handleChangeDigestDay(e.target.value)}
                >
                  {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
                    (d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
