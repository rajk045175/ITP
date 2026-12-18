import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Award,
  Star,
  FileText,
  Search,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  Circle,
  Eye,
  X,
  Terminal,
  BookOpen,
} from 'lucide-react';
import './CourseDetailsPage.css';

export default function CourseDetailsPage({
  course,
  backLabel = 'Back to My Courses',
  onBack,
  onNotify,
}) {
  const [assessmentSearch, setAssessmentSearch] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(
    course.assessments[0]?.id || null
  );
  const [rightTab, setRightTab] = useState('Overview');
  const [showInstructions, setShowInstructions] = useState(false);
  const [selectedAttemptView, setSelectedAttemptView] = useState(null);
  const [extraAttemptsByAssessment, setExtraAttemptsByAssessment] = useState({});

  const filteredAssessments = course.assessments.filter((a) =>
    a.title.toLowerCase().includes(assessmentSearch.trim().toLowerCase())
  );

  const activeAssessment =
    course.assessments.find((a) => a.id === selectedAssessmentId) ||
    course.assessments[0];

  const baseAttempts = activeAssessment?.attempts || [];
  const addedAttempts = extraAttemptsByAssessment[activeAssessment?.id] || [];
  const allAttempts = [...baseAttempts, ...addedAttempts];

  const totalQuestions =
    activeAssessment?.sections.reduce((acc, s) => acc + s.questions, 0) || 0;
  const totalDuration =
    activeAssessment?.sections.reduce((acc, s) => acc + s.duration, 0) || 0;
  const totalMarks =
    activeAssessment?.sections.reduce((acc, s) => acc + s.marks, 0) || 0;

  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (course.progress / 100) * circumference;

  function handleRetakeTest() {
    if (!activeAssessment) return;
    if (allAttempts.length >= activeAssessment.maxAttempts) {
      onNotify(`Maximum attempts (${activeAssessment.maxAttempts}) reached for this assessment.`);
      return;
    }

    const nextNo = allAttempts.length + 1;
    const sampleScore = Math.max(
      Math.round(totalMarks * 0.72),
      Math.min(totalMarks, Math.round(totalMarks * (0.78 + nextNo * 0.06)))
    );
    const pct = totalMarks > 0 ? Math.round((sampleScore / totalMarks) * 100) : 0;

    const newAttempt = {
      attemptNo: nextNo,
      attemptedOn: 'Just now (Demo)',
      score: `${sampleScore} / ${totalMarks}`,
      percentage: `${pct}%`,
      status: 'Completed',
    };

    setExtraAttemptsByAssessment((prev) => ({
      ...prev,
      [activeAssessment.id]: [...(prev[activeAssessment.id] || []), newAttempt],
    }));
    setRightTab('Attempt');
    onNotify(`Test attempt #${nextNo} recorded (${sampleScore}/${totalMarks}).`);
  }

  return (
    <div className="course-details-page">
      <div className="cd-top-nav">
        <button type="button" className="mc-back-link" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* Dark Navy & Royal Blue Patterned Banner */}
      <section className="cd-banner" aria-label="Course Header">
        <div className="cd-banner-pattern" aria-hidden="true" />
        <div className="cd-banner-left">
          <span className="cd-banner-icon" style={{ backgroundColor: course.iconBg }}>
            <Terminal size={20} />
          </span>
          <h1 className="cd-banner-title">{course.title}</h1>
        </div>

        <div className="cd-banner-progress">
          <div className="cd-banner-track">
            <div
              className="cd-banner-fill"
              style={{ width: `${course.progress}%` }}
            />
          </div>
          <span className="cd-banner-pct">{course.progress}%</span>
        </div>
      </section>

      {/* 5 Compact Info Cards */}
      <div className="cd-info-cards-row">
        <div className="cd-info-card">
          <span className="cd-info-icon green">
            <Calendar size={16} />
          </span>
          <div>
            <span className="cd-info-label">Start Date</span>
            <strong className="cd-info-val green">{course.startDate}</strong>
          </div>
        </div>

        <div className="cd-info-card">
          <span className="cd-info-icon red">
            <Calendar size={16} />
          </span>
          <div>
            <span className="cd-info-label">End Date</span>
            <strong className="cd-info-val">{course.endDate}</strong>
          </div>
        </div>

        <div className="cd-info-card">
          <span className="cd-info-icon blue">
            <Award size={16} />
          </span>
          <div>
            <span className="cd-info-label">Badges</span>
            <strong className="cd-info-val">{course.badges}</strong>
          </div>
        </div>

        <div className="cd-info-card">
          <span className="cd-info-icon amber">
            <Star size={16} />
          </span>
          <div>
            <span className="cd-info-label">Super Badges</span>
            <strong className="cd-info-val amber">{course.superBadges}</strong>
          </div>
        </div>

        <div className="cd-info-card">
          <span className="cd-info-icon indigo">
            <FileText size={16} />
          </span>
          <div>
            <span className="cd-info-label">Tests</span>
            <strong className="cd-info-val">{course.assessments.length}</strong>
          </div>
        </div>
      </div>

      {/* Two-Column Main Content */}
      <div className="cd-main-grid">
        {/* Left Panel: Search + Expandable Assessment List */}
        <aside className="np-card cd-left-panel">
          <div className="cd-left-search">
            <Search size={14} />
            <input
              type="text"
              value={assessmentSearch}
              onChange={(e) => setAssessmentSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search assessments"
            />
          </div>

          <button
            type="button"
            className="cd-accordion-header"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
          >
            <div className="cd-acc-title-group">
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              <span>{course.title}</span>
            </div>

            <div className="cd-mini-ring-wrap">
              <svg viewBox="0 0 38 38" className="cd-mini-ring-svg">
                <circle cx="19" cy="19" r={radius} fill="none" stroke="#e5e9f2" strokeWidth="3.5" />
                <circle
                  cx="19"
                  cy="19"
                  r={radius}
                  fill="none"
                  stroke={course.progress === 100 ? '#16a34a' : 'var(--primary-blue)'}
                  strokeWidth="3.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="round"
                  transform="rotate(-90 19 19)"
                />
              </svg>
              <span className="cd-mini-ring-text">{Math.round(course.progress)}%</span>
            </div>
          </button>

          {isExpanded && (
            <div className="cd-assessment-list">
              {filteredAssessments.length === 0 ? (
                <p className="cd-no-assess">No matching assessments found.</p>
              ) : (
                filteredAssessments.map((item) => {
                  const isActive = activeAssessment?.id === item.id;
                  const isDone =
                    item.completed ||
                    (extraAttemptsByAssessment[item.id]?.length || 0) > 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`cd-assessment-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedAssessmentId(item.id);
                        setRightTab('Overview');
                      }}
                    >
                      <span className={`cd-assess-status ${isDone ? 'done' : 'pending'}`}>
                        {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                      </span>
                      <div className="cd-assess-copy">
                        <strong>{item.title}</strong>
                        <span>
                          Start : {item.startDate} | End : {item.endDate}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </aside>

        {/* Right Panel: Assessment Overview & Attempt Tabs */}
        <section className="np-card cd-right-panel">
          {activeAssessment ? (
            <>
              <div className="cd-right-header">
                <h2 className="cd-assessment-heading">
                  {activeAssessment.title.replace(/^\d+\.\s*/, '')}
                </h2>

                <div className="cd-right-actions">
                  <button
                    type="button"
                    className="cd-instructions-link"
                    onClick={() => setShowInstructions(true)}
                  >
                    View Instructions
                  </button>
                  <button
                    type="button"
                    className="np-btn-primary"
                    onClick={handleRetakeTest}
                  >
                    {allAttempts.length > 0 ? 'Retake Test' : 'Start Test'}
                  </button>
                </div>
              </div>

              <div className="cd-tabs-bar">
                <div className="cd-tabs-group" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'Overview'}
                    className={`cd-tab-btn ${rightTab === 'Overview' ? 'active' : ''}`}
                    onClick={() => setRightTab('Overview')}
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rightTab === 'Attempt'}
                    className={`cd-tab-btn ${rightTab === 'Attempt' ? 'active' : ''}`}
                    onClick={() => setRightTab('Attempt')}
                  >
                    Attempt
                  </button>
                </div>

                <div className="cd-attempts-counter">
                  <Calendar size={13} />
                  <span>
                    Attempts :{' '}
                    <strong>
                      {allAttempts.length} / {String(activeAssessment.maxAttempts).padStart(2, '0')}
                    </strong>
                  </span>
                </div>
              </div>

              {rightTab === 'Overview' ? (
                <div className="cd-overview-body">
                  <div className="cd-deadline-banner">
                    Start Before: <strong>{activeAssessment.deadline}</strong>
                  </div>

                  <div className="cd-table-scroll">
                    <table className="cd-details-table">
                      <thead>
                        <tr>
                          <th>S.No</th>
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
                <div className="cd-attempt-body">
                  {allAttempts.length === 0 ? (
                    <div className="cd-attempt-empty">
                      <BookOpen size={30} strokeWidth={1.5} />
                      <p>No attempts recorded yet for this assessment.</p>
                      <button
                        type="button"
                        className="np-btn-primary"
                        onClick={handleRetakeTest}
                      >
                        Start First Attempt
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
                          {allAttempts.map((att) => (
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
                                  onClick={() => setSelectedAttemptView(att)}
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
          ) : (
            <div className="cd-attempt-empty">No assessments configured for this course.</div>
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
              <h3>Assessment Instructions</h3>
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
                <li>Ensure a stable internet connection before starting the test.</li>
                <li>Total Duration: {totalDuration} minutes across {activeAssessment?.sections.length} section(s).</li>
                <li>Total Questions: {totalQuestions} | Maximum Marks: {totalMarks}.</li>
                <li>Do not switch tabs or refresh the browser window during an active attempt.</li>
                <li>Maximum allowed attempts: {activeAssessment?.maxAttempts}.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Attempt Report Modal */}
      {selectedAttemptView && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedAttemptView(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>Attempt #{selectedAttemptView.attemptNo} Summary</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedAttemptView(null)}
                aria-label="Close attempt summary"
              >
                <X size={18} />
              </button>
            </div>
            <div className="cd-modal-body">
              <div className="cd-attempt-summary-grid">
                <div>
                  <label>Attempted On</label>
                  <strong>{selectedAttemptView.attemptedOn}</strong>
                </div>
                <div>
                  <label>Score</label>
                  <strong>{selectedAttemptView.score}</strong>
                </div>
                <div>
                  <label>Percentage</label>
                  <strong>{selectedAttemptView.percentage}</strong>
                </div>
                <div>
                  <label>Status</label>
                  <strong className="cd-attempt-status">{selectedAttemptView.status}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
