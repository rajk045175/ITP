import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  ChevronRight,
  FlaskConical,
  Download,
  Calendar,
  Award,
  Trophy,
  FileText,
  Search,
  ChevronUp,
  ChevronDown,
  Code2,
  CheckCircle2,
  Clock,
  Star,
  Target,
  BarChart2,
  ArrowRight,
  Info,
  MessageSquare,
  Paperclip,
  X,
} from 'lucide-react';
import './LabDetailsPage.css';

const GROUP_ICONS = {
  file: FileText,
  code: Code2,
  trophy: Trophy,
  home: Home,
};

export default function LabDetailsPage({ lab, onCompleteLab, onBack, onNotify }) {
  const weeks = lab.weeks || [];
  const firstSession = weeks[0]?.groups[0]?.sessions[0] || null;

  const [expandedWeekIds, setExpandedWeekIds] = useState(
    weeks[0] ? [weeks[0].id] : []
  );
  const [sessionSearch, setSessionSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('All Labs');
  const [selectedSessionId, setSelectedSessionId] = useState(firstSession?.id || null);
  const [activeTab, setActiveTab] = useState('Attempt');
  const [selectedAttemptIdx, setSelectedAttemptIdx] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);

  // Find currently selected session object
  let activeSession = firstSession;
  for (const w of weeks) {
    for (const g of w.groups) {
      const found = g.sessions.find((s) => s.id === selectedSessionId);
      if (found) {
        activeSession = found;
        break;
      }
    }
  }

  const attempts = activeSession?.attempts || [];
  const activeAttempt = attempts[selectedAttemptIdx] || attempts[0] || null;

  function toggleWeek(weekId) {
    setExpandedWeekIds((prev) =>
      prev.includes(weekId) ? prev.filter((id) => id !== weekId) : [...prev, weekId]
    );
  }

  const query = sessionSearch.trim().toLowerCase();

  return (
    <div className="lab-details-page">
      {/* Top Title + Breadcrumb */}
      <div className="ld-top-header">
        <div>
          <h1 className="dashboard-heading">Labs</h1>
          <nav className="ld-breadcrumb" aria-label="Breadcrumb">
            <button type="button" onClick={onBack} className="ld-crumb-link">
              <Home size={13} />
              <span>Dashboard</span>
            </button>
            <ChevronRight size={13} />
            <button type="button" onClick={onBack} className="ld-crumb-link">
              Labs
            </button>
            <ChevronRight size={13} />
            <span className="ld-crumb-current">{lab.title}</span>
          </nav>
        </div>

        <button type="button" className="np-btn-outline" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>Back to My Labs</span>
        </button>
      </div>

      {/* Lab Banner */}
      <section className="ld-banner" aria-label="Lab Header Banner">
        <div className="ld-banner-glow" aria-hidden="true" />
        <div className="ld-banner-left">
          <div className="ld-banner-icon-box">
            <FlaskConical size={22} />
          </div>
          <div>
            <h2 className="ld-banner-title">{lab.title}</h2>
            <p className="ld-banner-sub">{lab.subtitle}</p>
          </div>
        </div>

        <div className="ld-banner-right">
          <div className="ld-banner-progress-block">
            <div className="ld-banner-prog-labels">
              <span>Overall Progress</span>
              <strong>{lab.progress}%</strong>
            </div>
            <div className="ld-banner-track">
              <div className="ld-banner-fill" style={{ width: `${lab.progress}%` }} />
            </div>
          </div>

          <button
            type="button"
            className="ld-neo-browser-btn"
            onClick={() => onNotify('Downloading Neo Browser installer...')}
          >
            <Download size={15} />
            <span>Download Neo Browser</span>
          </button>

          {lab.status !== 'Completed' && onCompleteLab && (
            <button
              type="button"
              className="ld-neo-browser-btn"
              onClick={() => onCompleteLab(lab.id)}
            >
              <CheckCircle2 size={15} />
              <span>Mark Lab Completed</span>
            </button>
          )}
        </div>
      </section>

      {/* 5 Statistics Cards */}
      <div className="ld-stats-row">
        <div className="ld-stat-card tint-green">
          <span className="ld-stat-icon green">
            <Calendar size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Start Date</span>
            <strong className="ld-stat-val">{lab.startDate}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-red">
          <span className="ld-stat-icon red">
            <Calendar size={17} />
          </span>
          <div>
            <span className="ld-stat-label">End Date</span>
            <strong className="ld-stat-val red">{lab.endDate}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-indigo">
          <span className="ld-stat-icon indigo">
            <Award size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Badges</span>
            <strong className="ld-stat-val">{lab.badges}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-amber">
          <span className="ld-stat-icon amber">
            <Trophy size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Super Badges</span>
            <strong className="ld-stat-val">{lab.superBadges}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-blue">
          <span className="ld-stat-icon blue">
            <FileText size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Tests</span>
            <strong className="ld-stat-val">{lab.testsCount}</strong>
          </div>
        </div>
      </div>

      {/* Main Two-Column Content */}
      <div className="ld-main-grid">
        {/* Left: Lab Sessions Sidebar */}
        <aside className="np-card ld-sessions-sidebar">
          <div className="ld-sessions-head">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <FlaskConical size={17} />
              </span>
              <h3 className="np-card-title">Lab Sessions</h3>
            </div>

            <select
              className="contrib-select ld-group-select"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              aria-label="Filter lab session category"
            >
              <option value="All Labs">All Labs</option>
              <option value="Concept Builder">Concept Builder</option>
              <option value="Skill Builder">Skill Builder</option>
              <option value="Challenge Yourself">Challenge Yourself</option>
              <option value="Practice At Home">Practice At Home</option>
            </select>
          </div>

          <div className="ld-sessions-search">
            <Search size={14} />
            <input
              type="text"
              value={sessionSearch}
              onChange={(e) => setSessionSearch(e.target.value)}
              placeholder="Search lab sessions..."
              aria-label="Search lab sessions"
            />
          </div>

          <div className="ld-weeks-scroll">
            {weeks.map((week) => {
              const isExpanded = expandedWeekIds.includes(week.id);
              const radius = 14;
              const circ = 2 * Math.PI * radius;
              const offset = circ - (week.completion / 100) * circ;

              const visibleGroups = week.groups.filter((g) => {
                const matchesGroup =
                  groupFilter === 'All Labs' || g.name === groupFilter;
                const matchesSearch =
                  !query ||
                  g.name.toLowerCase().includes(query) ||
                  g.sessions.some((s) => s.title.toLowerCase().includes(query));
                return matchesGroup && matchesSearch;
              });

              if (visibleGroups.length === 0 && query) return null;

              return (
                <div
                  key={week.id}
                  className={`ld-week-box ${isExpanded ? 'expanded' : 'collapsed'}`}
                >
                  <button
                    type="button"
                    className="ld-week-trigger"
                    onClick={() => toggleWeek(week.id)}
                    aria-expanded={isExpanded}
                  >
                    <div className="ld-week-title-group">
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      <span>{week.title}</span>
                    </div>

                    <div className="ld-week-ring">
                      <svg viewBox="0 0 36 36">
                        <circle
                          cx="18"
                          cy="18"
                          r={radius}
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth="3"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r={radius}
                          fill="none"
                          stroke="#16a34a"
                          strokeWidth="3"
                          strokeDasharray={circ}
                          strokeDashoffset={offset}
                          strokeLinecap="round"
                          transform="rotate(-90 18 18)"
                        />
                      </svg>
                      <span>{week.completion}%</span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="ld-week-groups">
                      {visibleGroups.map((group) => {
                        const GroupIcon = GROUP_ICONS[group.icon] || FileText;
                        const groupSessions = group.sessions.filter(
                          (s) => !query || s.title.toLowerCase().includes(query)
                        );
                        const sessionsToShow =
                          groupSessions.length > 0 ? groupSessions : group.sessions;

                        return (
                          <div key={group.name} className="ld-group-block">
                            <div className="ld-group-label">
                              <GroupIcon size={14} />
                              <span>{group.name}</span>
                            </div>

                            {sessionsToShow.map((sess) => {
                              const isSelected = activeSession?.id === sess.id;
                              return (
                                <button
                                  key={sess.id}
                                  type="button"
                                  className={`ld-session-btn ${isSelected ? 'selected' : ''}`}
                                  onClick={() => {
                                    setSelectedSessionId(sess.id);
                                    setSelectedAttemptIdx(0);
                                  }}
                                >
                                  <CheckCircle2 size={15} className="ld-sess-check" />
                                  <div className="ld-sess-copy">
                                    <strong>{sess.title}</strong>
                                    <span>
                                      Start : {sess.startDate} &nbsp;|&nbsp; End : {sess.endDate}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right: Assessment / Attempt Section */}
        <section className="np-card ld-assessment-panel">
          {activeSession && (
            <>
              <div className="ld-assess-header">
                <div className="ld-assess-title-group">
                  <span className="ld-assess-doc-icon">
                    <FileText size={17} />
                  </span>
                  <h3 className="ld-assess-title">
                    {activeSession.title.replace(/^\d+\.\s*/, '')}
                  </h3>
                </div>

                <div className="ld-assess-actions">
                  <button
                    type="button"
                    className="ld-instructions-btn"
                    onClick={() => setShowInstructions(true)}
                  >
                    <Info size={14} />
                    <span>View Instructions</span>
                  </button>

                  <span className="ld-completed-badge">
                    <CheckCircle2 size={14} />
                    <span>{activeSession.status}</span>
                  </span>
                </div>
              </div>

              {/* Tabs + Attempt Selector */}
              <div className="ld-tabs-row">
                <div className="ld-tabs-list" role="tablist">
                  {[
                    { id: 'Overview', icon: FileText },
                    { id: 'Attempt', icon: Code2 },
                    { id: 'Discussion', icon: MessageSquare },
                    { id: 'Resources', icon: Paperclip },
                  ].map((tab) => {
                    const TabIcon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        className={`ld-tab-pill ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <TabIcon size={14} />
                        <span>{tab.id}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="ld-attempt-selector">
                  <span>Attempt :</span>
                  <select
                    className="contrib-select"
                    value={selectedAttemptIdx}
                    onChange={(e) => setSelectedAttemptIdx(Number(e.target.value))}
                    aria-label="Select attempt number"
                  >
                    {attempts.map((att, idx) => (
                      <option key={att.attemptNo} value={idx}>
                        {att.attemptNo}
                      </option>
                    ))}
                  </select>
                  <span className="ld-attempt-total">
                    of {String(attempts.length).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {activeTab === 'Attempt' && activeAttempt && (
                <div className="ld-attempt-content">
                  {/* 4 Metric Cards */}
                  <div className="ld-metrics-grid">
                    <div className="ld-metric-card">
                      <span className="ld-metric-icon blue">
                        <Clock size={17} />
                      </span>
                      <div>
                        <span className="ld-metric-label">Time Spent</span>
                        <strong className="ld-metric-val">{activeAttempt.timeSpent}</strong>
                      </div>
                    </div>

                    <div className="ld-metric-card">
                      <span className="ld-metric-icon amber">
                        <Star size={17} />
                      </span>
                      <div>
                        <span className="ld-metric-label">Test Score</span>
                        <strong className="ld-metric-val">{activeAttempt.testScore}</strong>
                      </div>
                    </div>

                    <div className="ld-metric-card">
                      <span className="ld-metric-icon green">
                        <CheckCircle2 size={17} />
                      </span>
                      <div>
                        <span className="ld-metric-label">Result</span>
                        <strong className="ld-metric-val green">{activeAttempt.result}</strong>
                      </div>
                    </div>

                    <div className="ld-metric-card">
                      <span className="ld-metric-icon purple">
                        <Target size={17} />
                      </span>
                      <div>
                        <span className="ld-metric-label">Min. Pass Mark</span>
                        <strong className="ld-metric-val">{activeAttempt.minPassMark}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Score Comparison Table */}
                  <div className="ld-comp-table-wrap">
                    <table className="ld-comp-table">
                      <thead>
                        <tr>
                          <th>Sections</th>
                          <th>Score</th>
                          <th>Average Score</th>
                          <th>Top Score</th>
                          <th>Least Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeAttempt.comparison.map((row) => (
                          <tr key={row.section}>
                            <td className="ld-comp-sec">{row.section}</td>
                            <td>{row.score}</td>
                            <td>{row.average}</td>
                            <td>{row.top}</td>
                            <td>{row.least}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Session Metadata */}
                  <div className="ld-session-meta">
                    <span>IP Address : {activeAttempt.ipAddress}</span>
                    <span className="meta-sep">|</span>
                    <span>Tab Switch : {activeAttempt.tabSwitch}</span>
                    <span className="meta-sep">|</span>
                    <span>Browser Used : {activeAttempt.browser}</span>
                  </div>

                  {/* Prominent View Result Analysis Action */}
                  <div className="ld-analysis-cta">
                    <button
                      type="button"
                      className="ld-analysis-btn"
                      onClick={() => setShowAnalysisModal(true)}
                    >
                      <BarChart2 size={16} />
                      <span>View Result Analysis</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'Overview' && (
                <div className="ld-overview-tab">
                  <div className="ld-overview-grid">
                    <div className="ld-ov-box">
                      <span>Questions</span>
                      <strong>{activeSession.questions}</strong>
                    </div>
                    <div className="ld-ov-box">
                      <span>Duration</span>
                      <strong>{activeSession.durationMin} Mins</strong>
                    </div>
                    <div className="ld-ov-box">
                      <span>Total Marks</span>
                      <strong>{activeSession.marks}</strong>
                    </div>
                    <div className="ld-ov-box">
                      <span>Window</span>
                      <strong>
                        {activeSession.startDate} – {activeSession.endDate}
                      </strong>
                    </div>
                  </div>
                  <p className="ld-ov-note">
                    This lab session evaluates your conceptual and hands-on understanding. You can review your submitted attempt and section-wise comparison in the Attempt tab.
                  </p>
                </div>
              )}

              {activeTab === 'Discussion' && (
                <div className="ld-extra-tab">
                  <MessageSquare size={26} />
                  <h4>Session Discussion</h4>
                  <p>
                    Ask questions or review instructor clarifications for{' '}
                    <strong>{activeSession.title}</strong>. No unanswered threads yet.
                  </p>
                </div>
              )}

              {activeTab === 'Resources' && (
                <div className="ld-extra-tab">
                  <Paperclip size={26} />
                  <h4>Lab Reference Materials</h4>
                  <p>
                    Starter templates, problem statements, and Neo Browser guidelines are attached to this session.
                  </p>
                  <button
                    type="button"
                    className="np-btn-outline"
                    onClick={() => onNotify('Downloaded Lab_Reference_Guide.pdf')}
                  >
                    <Download size={14} />
                    <span>Download Lab Guide (PDF)</span>
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Instructions Modal */}
      {showInstructions && (
        <div
          className="modal-backdrop"
          onClick={() => setShowInstructions(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>Lab Session Instructions</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowInstructions(false)}
                aria-label="Close instructions"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cd-modal-body">
              <p className="cd-modal-title">{activeSession?.title}</p>
              <ul className="cd-instructions-list">
                <li>Use Neo Browser or an approved browser for proctored lab tests.</li>
                <li>Duration: {activeSession?.durationMin} minutes | Questions: {activeSession?.questions}.</li>
                <li>Avoid switching browser tabs during active evaluation.</li>
                <li>Minimum pass mark required: {activeAttempt?.minPassMark || '0.15'}.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Result Analysis Modal */}
      {showAnalysisModal && activeAttempt && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAnalysisModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>Result Analysis — Attempt #{activeAttempt.attemptNo}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAnalysisModal(false)}
                aria-label="Close result analysis"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cd-modal-body">
              <p className="cd-modal-title">{activeSession?.title}</p>
              <div className="cd-attempt-summary-grid">
                <div>
                  <label>Test Score</label>
                  <strong>{activeAttempt.testScore}</strong>
                </div>
                <div>
                  <label>Result</label>
                  <strong className="cd-attempt-status">{activeAttempt.result}</strong>
                </div>
                <div>
                  <label>Time Spent</label>
                  <strong>{activeAttempt.timeSpent}</strong>
                </div>
                <div>
                  <label>Batch Average</label>
                  <strong>{activeAttempt.comparison[0]?.average}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
