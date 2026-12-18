import React, { useState, useMemo } from 'react';
import { CalendarDays, Trophy, Plus, CheckCircle2, MapPin, Users, Sparkles } from 'lucide-react';
import { api, getAuthToken } from '../../services/api';
import '../../styles/modulesCommon.css';

const CAMPUS_COMPETITIONS = [
  {
    id: 'comp-1',
    title: 'Freshers Code Sprint 2026',
    type: 'Coding Competition',
    date: '2026-12-22',
    organizer: 'SRIT Coding Club',
    location: 'CSE Lab Block 2',
    eligibility: '1st & 2nd Year Students',
    prize: 'Certificates + 150 XP',
  },
  {
    id: 'comp-2',
    title: 'Campus Utility Mini-Hackathon',
    type: 'Hackathon',
    date: '2027-01-05',
    organizer: 'SRIT Innovation Cell',
    location: 'Main Auditorium',
    eligibility: 'Teams of 2–4',
    prize: 'Rs. 10,000 + Incubation Fast-Track',
  },
  {
    id: 'comp-3',
    title: 'Aptitude & Logic Bowl',
    type: 'Competition',
    date: '2027-01-12',
    organizer: 'Training & Placement Cell',
    location: 'Online / Portal',
    eligibility: 'First Year Batch',
    prize: 'Top 10 Badges + 100 XP',
  },
  {
    id: 'comp-4',
    title: 'Git, GitHub & Web Basics Workshop',
    type: 'Campus Event',
    date: '2027-01-19',
    organizer: 'Department of CSE',
    location: 'Seminar Hall A',
    eligibility: 'Open to All',
    prize: 'Participation Certificate',
  },
];

export default function HackathonsCalendarPage({ student, portfolio, onSyncProfileData, onNotify }) {
  const [registeredIds, setRegisteredIds] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'Hackathon',
    organizer: '',
    role: 'Participant',
    date: '2027-01-15',
    description: '',
  });

  const studentEvents = portfolio?.events || [];

  const filtered = useMemo(() => {
    return CAMPUS_COMPETITIONS.filter((c) => filterType === 'All' || c.type === filterType);
  }, [filterType]);

  function handleToggleRegister(item) {
    const already = registeredIds.includes(item.id);
    setRegisteredIds((prev) => (already ? prev.filter((id) => id !== item.id) : [...prev, item.id]));
    onNotify?.(already ? `Removed "${item.title}" from tracker.` : `Registered interest for "${item.title}"!`);
  }

  async function handleLogEvent(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (getAuthToken()) {
      try {
        const res = await api.addEvent(form);
        onSyncProfileData?.(res);
      } catch (err) {
        onNotify?.(err.message || 'Unable to save event.');
        return;
      }
    }
    setForm({ title: '', type: 'Hackathon', organizer: '', role: 'Participant', date: '2027-01-15', description: '' });
    setShowAdd(false);
    onNotify?.('Hackathon / Campus event logged to your profile!');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1><CalendarDays size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />Hackathon Tracker &amp; Campus Calendar</h1>
          <p>Discover beginner-friendly hackathons, coding competitions, and upcoming campus workshops.</p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={15} /> {showAdd ? 'Cancel' : 'Log Participation'}
          </button>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><Trophy size={18} /></span>
          <div><strong className="np-kpi-val">{CAMPUS_COMPETITIONS.length}</strong><span className="np-kpi-label">Upcoming Events</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><CheckCircle2 size={18} /></span>
          <div><strong className="np-kpi-val">{registeredIds.length}</strong><span className="np-kpi-label">Tracked by You</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon purple"><Sparkles size={18} /></span>
          <div><strong className="np-kpi-val">{studentEvents.length}</strong><span className="np-kpi-label">Logged in Portfolio</span></div>
        </div>
      </div>

      {showAdd && (
        <form className="np-card" onSubmit={handleLogEvent}>
          <div className="np-form-grid">
            <div className="np-field">
              <label>Hackathon / Event Name</label>
              <input className="np-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g., Smart India Hackathon Internal Round" />
            </div>
            <div className="np-field">
              <label>Type</label>
              <select className="np-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="Hackathon">Hackathon</option>
                <option value="Coding Competition">Coding Competition</option>
                <option value="Workshop">Workshop</option>
              </select>
            </div>
            <div className="np-field">
              <label>Organizer</label>
              <input className="np-input" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} placeholder="e.g., SRIT Innovation Cell" />
            </div>
            <div className="np-field">
              <label>Date</label>
              <input className="np-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="np-btn-primary">Save to My Events</button>
          </div>
        </form>
      )}

      <div className="np-tabs">
        {['All', 'Hackathon', 'Coding Competition', 'Competition', 'Campus Event'].map((t) => (
          <button key={t} type="button" className={`np-tab ${filterType === t ? 'active' : ''}`} onClick={() => setFilterType(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="np-two-col-grid">
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Campus Calendar &amp; Competitions</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((item) => {
              const tracked = registeredIds.includes(item.id);
              return (
                <div key={item.id} style={{ padding: 14, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <strong style={{ fontSize: 14 }}>{item.title}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                        <CalendarDays size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{item.date} •{' '}
                        <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{item.location}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                        <Users size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />{item.eligibility} • Reward: {item.prize}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={tracked ? 'np-btn-outline' : 'np-btn-primary'}
                      onClick={() => handleToggleRegister(item)}
                    >
                      {tracked ? 'Tracked ✓' : 'Track Event'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">My Logged Hackathons &amp; Events ({studentEvents.length})</h2>
          </div>
          {studentEvents.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No hackathons logged yet. Click &quot;Log Participation&quot; to record your events!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {studentEvents.map((ev) => (
                <div key={ev.id} style={{ padding: 12, borderRadius: 10, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 13.5 }}>{ev.title}</strong>
                    <span className="np-pill purple">{ev.type || 'Event'}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                    {ev.organizer} • {ev.date} • {ev.role}
                  </div>
                  {ev.description && <p style={{ fontSize: 12.5, marginTop: 5, marginBottom: 0 }}>{ev.description}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
