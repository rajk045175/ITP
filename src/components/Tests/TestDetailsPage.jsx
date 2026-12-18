import React, { useState } from 'react';
import {
  ArrowLeft,
  FileText,
  Terminal,
  Calendar,
  Award,
  Trophy,
  Search,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Circle,
  Info,
  Play,
  X,
  Eye,
} from 'lucide-react';
import './TestDetailsPage.css';

export default function TestDetailsPage({
  test,
  onRecordAttempt,
  onBack,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedAssessId, setSelectedAssessId] = useState(
    test.assessments[0]?.id || null
  );
  const [activeTab, setActiveTab] = useState('Overview');
  const [showInstructions, setShowInstructions] = useState(false);
  const [selectedAttempt, setSelectedAttempt] = useState(null);

  const Icon = test.iconType === 'terminal' ? Terminal : FileText;

  const filteredAssessments = test.assessments.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const activeAssessment =
    test.assessments.find((a) => a.id === selectedAssessId) ||
    test.assessments[0];

  const totalQuestions =
    activeAssessment?.sections.reduce((acc, s) => acc + s.questions, 0) || 0;
  const totalDuration =
    activeAssessment?.sections.reduce((acc, s) => acc + s.duration, 0) || 0;
  const totalMarks =
    activeAssessment?.sections.reduce((acc, s) => acc + s.marks, 0) || 0;

  const attempts = activeAssessment?.attempts || [];

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (test.progress / 100) * circumference;

  function handleTakeTest() {
    if (!activeAssessment) return;
    if (attempts.length >= activeAssessment.maxAttempts) {
      onNotify(
        `Maximum attempts (${activeAssessment.maxAttempts}) reached for this assessment.`
      );
      return;
    }

    const nextNo = attempts.length + 1;
    const sampleScore = Math.round(totalMarks * 0.84);
    const pct = totalMarks > 0 ? Math.round((sampleScore / totalMarks) * 100) : 0;

    const newAttempt = {
      attemptNo: nextNo,
      attemptedOn: 'Just now (Demo)',
      score: `${sampleScore} / ${totalMarks}`,
      percentage: `${pct}%`,
      status: 'Completed',
    };

    onRecordAttempt(test.id, activeAssessment.id, newAttempt);
    setActiveTab('Attempts');
  }

  return (
    <div className="test-details-page">
      <div className="td-top-nav">
        <button type="button" className="mc-back-link" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>Back to My Tests</span>
        </button>
      </div>

      {/* Modern Gradient Banner */}
      <section className="td-banner" aria-label="Test Header Banner">
        <div className="td-banner-glow" aria-hidden="true" />
        <div className="td-banner-left">
          <span className="td-banner-icon" style={{ backgroundColor: test.iconBg }}>
            <Icon size={21} />
          </span>
          <h1 className="td-banner-title">{test.title}</h1>
        </div>

        <div className="td-banner-right">
          <div className="td-banner-prog-labels">
            <span>Overall Progress</span>
            <strong>{test.progress}%</strong>
          </div>
          <div className="td-banner-track">
            <div className="td-banner-fill" style={{ width: `${test.progress}%` }} />
          </div>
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
            <strong className="ld-stat-val">{test.startDate}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-red">
          <span className="ld-stat-icon red">
            <Calendar size={17} />
          </span>
          <div>
            <span className="ld-stat-label">End Date</span>
            <strong className="ld-stat-val red">{test.endDate}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-indigo">
          <span className="ld-stat-icon indigo">
            <Award size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Badges</span>
            <strong className="ld-stat-val">{test.badges}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-amber">
          <span className="ld-stat-icon amber">
            <Trophy size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Super Badges</span>
            <strong className="ld-stat-val">{test.superBadges}</strong>
          </div>
        </div>

        <div className="ld-stat-card tint-blue">
          <span className="ld-stat-icon blue">
            <FileText size={17} />
          </span>
          <div>
            <span className="ld-stat-label">Tests</span>
            <strong className="ld-stat-val">{test.assessments.length}</strong>
          </div>
        </div>
      </div>

      {/* Two-Column Main Content */}
      <div className="td-main-grid">
        {/* Left Assessment Sidebar */}
        <aside className="np-card td-left-panel">
          <div className="cd-left-search">
            <Search size={14} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assessment..."
              aria-label="Search assessment"
            />
          </div>

          <button
            type="button"
            className="cd-accordion-header"
            onClick={() => setIsExpanded((p) => !p)}
            aria-expanded={isExpanded}
          >
            <div className="cd-acc-title-group">
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              <span>Assessment</span>
            </div>

            <div className="cd-mini-ring-wrap">
              <svg viewBox="0 0 36 36" className="cd-mini-ring-svg">
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  fill="none"
                  stroke="#e5e9f2"
                  strokeWidth="3.2"
                />
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  fill="none"
                  stroke={test.progress === 100 ? '#16a34a' : 'var(--primary-blue)'}
                  strokeWidth="3.2"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="round"
                  transform="rotate(-90 18 18)"
                />
              </svg>
              <span className="cd-mini-ring-text">{test.progress}%</span>
            </div>
          </button>

          {isExpanded && (
            <div className="cd-assessment-list">
              {filteredAssessments.length === 0 ? (
                <p className="cd-no-assess">No matching assessments found.</p>
              ) : (
                filteredAssessments.map((item) => {
                  const isActive = activeAssessment?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`td-assess-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedAssessId(item.id);
                        setActiveTab('Overview');
                      }}
                    >
                      <span
                        className={`cd-assess-status ${
                          item.completed ? 'done' : 'pending'
                        }`}
                      >
                        {item.completed ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Circle size={15} />
                        )}
                      </span>

                      <div className="cd-assess-copy">
                        <strong>{item.title}</strong>
                        <span>
                          Start: {item.startDate} &nbsp;|&nbsp; End: {item.endDate}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </aside>

        {/* Right Assessment Details Panel */}
        <section className="np-card td-right-panel">
          {activeAssessment && (
            <>
              <div className="cd-right-header">
                <h2 className="cd-assessment-heading">
                  {activeAssessment.title.replace(/^\d+\.\s*/, '')}
                </h2>

                <div className="cd-right-actions">
                  <button
                    type="button"
                    className="ld-instructions-btn"
                    onClick={() => setShowInstructions(true)}
                  >
                    <Info size={14} />
                    <span>View Instructions</span>
                  </button>

                  <button
                    type="button"
                    className="td-take-test-btn"
                    onClick={handleTakeTest}
                  >
                    <Play size={13} fill="currentColor" />
                    <span>{attempts.length > 0 ? 'Retake Test' : 'Take Test'}</span>
                  </button>
                </div>
              </div>

              <div className="cd-tabs-bar">
                <div className="cd-tabs-group" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'Overview'}
                    className={`cd-tab-btn ${activeTab === 'Overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('Overview')}
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'Attempts'}
                    className={`cd-tab-btn ${activeTab === 'Attempts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('Attempts')}
                  >
                    Attempts
                  </button>
                </div>

                <div className="cd-attempts-counter">
                  <Calendar size={13} />
                  <span>
                    Attempts :{' '}
                    <strong>
                      {String(attempts.length).padStart(2, '0')} /{' '}
                      {String(activeAssessment.maxAttempts).padStart(2, '0')}
                    </strong>
                  </span>
                </div>
              </div>

              {activeTab === 'Overview' ? (
                <div>
                  <div className="cd-deadline-banner">
                    Start Before: <strong>{activeAssessment.deadline}</strong>
                  </div>

                  <div className="cd-table-scroll">
                    <table className="cd-details-table">
                      <thead>
                        <tr>
                          <th>SNo</th>
                          <th>Name</th>
                          <th>Questions</th>
                          <th>Duration (Min)</th>
                          <th>Marks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeAssessment.sections.map((sec) => (
                          <tr key={sec.sNo}>
                            <td>{sec.sNo}</td>
                            <td className="cd-sec-name">{sec.name}</td>
                            <td>{sec.questions}</td>
                            <td>{sec.duration}</td>
                            <td>{sec.marks}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td />
                          <td className="cd-total-label">Total</td>
                          <td>{totalQuestions}</td>
                          <td>{totalDuration}</td>
                          <td>{totalMarks}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ) : (
                <div>
                  {attempts.length === 0 ? (
                    <div className="cd-attempt-empty">
                      <FileText size={30} strokeWidth={1.5} />
                      <p>No attempts recorded yet for this assessment.</p>
                      <button
                        type="button"
                        className="td-take-test-btn"
                        onClick={handleTakeTest}
                      >
                        <Play size={13} fill="currentColor" />
                        <span>Take Test Now</span>
                      </button>
                    </div>
                  ) : (
                    <div className="cd-table-scroll">
                      <table className="cd-details-table">
                        <thead>
                          <tr>
                            <th>Attempt No</th>
                            <th>Attempted On</th>
                            <th>Score</th>
                            <th>Percentage</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attempts.map((att) => (
                            <tr key={att.attemptNo}>
                              <td>{att.attemptNo}</td>
                              <td>{att.attemptedOn}</td>
                              <td className="cd-score-cell">{att.score}</td>
                              <td>{att.percentage}</td>
                              <td>
                                <span className="cd-attempt-status">{att.status}</span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="cd-view-btn"
                                  onClick={() => setSelectedAttempt(att)}
                                >
                                  <Eye size={13} />
                                  <span>View</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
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
              <h3>Test Instructions</h3>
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
              <p className="cd-modal-title">{activeAssessment?.title}</p>
              <ul className="cd-instructions-list">
                <li>Ensure a stable internet connection before launching the test.</li>
                <li>
                  Total Questions: {totalQuestions} | Duration: {totalDuration} mins | Total Marks: {totalMarks}.
                </li>
                <li>Do not switch tabs or exit fullscreen during the assessment.</li>
                <li>Maximum attempts allowed: {activeAssessment?.maxAttempts}.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Attempt Summary Modal */}
      {selectedAttempt && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedAttempt(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>Attempt #{selectedAttempt.attemptNo} Report</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedAttempt(null)}
                aria-label="Close report"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cd-modal-body">
              <div className="cd-attempt-summary-grid">
                <div>
                  <label>Attempted On</label>
                  <strong>{selectedAttempt.attemptedOn}</strong>
                </div>
                <div>
                  <label>Score</label>
                  <strong>{selectedAttempt.score}</strong>
                </div>
                <div>
                  <label>Percentage</label>
                  <strong>{selectedAttempt.percentage}</strong>
                </div>
                <div>
                  <label>Status</label>
                  <strong className="cd-attempt-status">{selectedAttempt.status}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
