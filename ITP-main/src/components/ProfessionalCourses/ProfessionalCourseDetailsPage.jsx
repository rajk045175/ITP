import React, { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  IndianRupee,
  Signal,
  CheckCircle2,
  Award,
  BookOpen,
  User,
  Calendar,
  ArrowRight,
  Download,
  X,
} from 'lucide-react';
import {
  calculateCourseDeadline,
  getRemainingDays,
  formatShortDate,
} from '../../data/professionalCoursesData';
import './ProfessionalCourseDetailsPage.css';

export default function ProfessionalCourseDetailsPage({
  course,
  student,
  enrollment,
  onBack,
  onStartEnroll,
  onToggleModule,
  onNotify,
}) {
  const [showCertModal, setShowCertModal] = useState(false);

  if (!course) return null;

  const isEnrolled = Boolean(enrollment?.enrolled);
  const completedIds = enrollment?.completedModules || [];
  const progress = enrollment?.progress || 0;
  const isCompleted = isEnrolled && progress === 100;
  const daysLeft = isEnrolled ? getRemainingDays(enrollment?.deadlineDate) : null;
  const projectedDeadline = calculateCourseDeadline(
    new Date().toISOString(),
    course.durationDays
  );

  function handleDownloadCertificate() {
    const text = [
      'CRAFFIX LMS - PROFESSIONAL COURSE COMPLETION CERTIFICATE',
      '========================================================',
      `Student Name   : ${student?.name || 'Student'}`,
      `Register No    : ${student?.registerNumber || 'N/A'}`,
      `Course Title   : ${course.title}`,
      `Duration       : ${course.durationLabel}`,
      `Start Date     : ${formatShortDate(enrollment?.startDate)}`,
      `Completed Date : ${formatShortDate(enrollment?.completedDate || new Date().toISOString())}`,
      'Status         : Verified Completion (100%)',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.id}-certificate.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Certificate downloaded for ${course.title}.`);
  }

  return (
    <div className="pcd-page">
      {/* Breadcrumbs & Back */}
      <div className="pcd-nav-row">
        <button type="button" className="pcd-back-btn" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Professional Courses</span>
        </button>

        <nav className="pcd-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onBack}>
            Professional Courses
          </button>
          <span>/</span>
          <strong>{course.title}</strong>
        </nav>
      </div>

      {/* Course Introduction Hero */}
      <header className="pcd-hero" style={{ background: course.coverGradient }}>
        <div className="pcd-hero-inner">
          <span className="pcd-hero-cat">{course.category}</span>
          <h1>{course.title}</h1>
          <p className="pcd-hero-desc">{course.description}</p>
          <div className="pcd-hero-metrics">
            <span>
              <IndianRupee size={15} /> Fee: <strong>{course.feeFormatted}</strong>
            </span>
            <span>
              <Clock size={15} /> Duration: <strong>{course.durationLabel}</strong>
            </span>
            <span>
              <Signal size={15} /> Level: <strong>{course.difficulty}</strong>
            </span>
            <span>
              <BookOpen size={15} /> <strong>{course.modules.length} Modules</strong>
            </span>
          </div>
        </div>
      </header>

      {/* Two-Column Content + Sticky Enrollment Panel */}
      <div className="pcd-layout">
        <div className="pcd-main-col">
          {/* Learning Outcomes & Skills Gained */}
          <section className="np-card pcd-section">
            <h2>Learning Outcomes</h2>
            <ul className="pcd-outcomes-list">
              {(course.learningOutcomes || []).map((out) => (
                <li key={out}>
                  <CheckCircle2 size={15} className="pcd-check-icon" />
                  <span>{out}</span>
                </li>
              ))}
            </ul>

            <h3 className="pcd-subhead">Skills Gained</h3>
            <div className="pcd-skills-wrap">
              {course.skills.map((skill) => (
                <span key={skill} className="pcd-skill-chip">
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Detailed Curriculum */}
          <section className="np-card pcd-section">
            <div className="pcd-section-head">
              <h2>Detailed Curriculum ({course.modules.length} Modules)</h2>
              {isEnrolled && (
                <span className="pcd-progress-pill">
                  Progress: {progress}% ({completedIds.length}/{course.modules.length})
                </span>
              )}
            </div>

            <div className="pcd-modules-stack">
              {course.modules.map((mod, idx) => {
                const isDone = completedIds.includes(mod.id);
                return (
                  <div key={mod.id} className="pcd-module-card">
                    <div className="pcd-module-head">
                      <div className="pcd-module-title-wrap">
                        <span className="pcd-mod-num">Module {idx + 1}</span>
                        <h3>{mod.title}</h3>
                      </div>
                      {isEnrolled && (
                        <label className="pcd-mod-check">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => onToggleModule(course, mod.id)}
                          />
                          <span>{isDone ? 'Completed' : 'Mark Complete'}</span>
                        </label>
                      )}
                    </div>

                    {mod.topics && (
                      <div className="pcd-mod-topics">
                        <strong>Topics:</strong> {mod.topics.join(' • ')}
                      </div>
                    )}
                    <div className="pcd-mod-meta">
                      {mod.exercise && (
                        <span>
                          <strong>Practical Exercise:</strong> {mod.exercise}
                        </span>
                      )}
                      {mod.project && (
                        <span>
                          <strong>Mini-Project:</strong> {mod.project}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {course.assessmentDetails && (
              <div className="pcd-assessment-box">
                <strong>Assessment Details:</strong> {course.assessmentDetails}
              </div>
            )}
          </section>

          {/* Additional Information */}
          <section className="np-card pcd-section">
            <h2>Additional Information</h2>
            <div className="pcd-info-grid">
              {course.trainer && (
                <div className="pcd-info-box">
                  <h3>
                    <User size={14} /> Trainer Information
                  </h3>
                  <p>
                    <strong>{course.trainer.name}</strong>
                  </p>
                  <p>{course.trainer.role}</p>
                </div>
              )}

              <div className="pcd-info-box">
                <h3>
                  <BookOpen size={14} /> Requirements
                </h3>
                <ul>
                  {(course.requirements || []).map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="pcd-info-box">
                <h3>
                  <Award size={14} /> Certificate Details
                </h3>
                <p>{course.certificateDetails}</p>
              </div>

              <div className="pcd-info-box">
                <h3>
                  <Calendar size={14} /> Completion Deadline
                </h3>
                <p>
                  {isEnrolled
                    ? `Your deadline is ${formatShortDate(enrollment.deadlineDate)} (${
                        daysLeft > 0 ? `${daysLeft} days remaining` : 'Due today'
                      }).`
                    : `Enrolling today sets your completion deadline to ${formatShortDate(
                        projectedDeadline
                      )} (${course.durationLabel}).`}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Enrollment Panel */}
        <aside className="pcd-side-col">
          <div className="np-card pcd-enroll-panel">
            <h2>{isEnrolled ? 'Your Enrollment' : 'Course Enrollment'}</h2>

            <div className="pcd-panel-rows">
              <div>
                <span>Course Fee</span>
                <strong>{course.feeFormatted}</strong>
              </div>
              <div>
                <span>Duration</span>
                <strong>{course.durationLabel}</strong>
              </div>
              <div>
                <span>{isEnrolled ? 'Deadline' : 'Projected Deadline'}</span>
                <strong>
                  {formatShortDate(
                    isEnrolled ? enrollment.deadlineDate : projectedDeadline
                  )}
                </strong>
              </div>
              {isEnrolled && (
                <div>
                  <span>Payment Status</span>
                  <strong>{enrollment.paymentStatus}</strong>
                </div>
              )}
            </div>

            {isEnrolled ? (
              <div className="pcd-enrolled-actions">
                <div className="pcd-progress-wrap">
                  <div className="pcd-progress-label">
                    <span>Overall Progress</span>
                    <strong>{progress}%</strong>
                  </div>
                  <div className="pcd-progress-bar">
                    <div style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {isCompleted ? (
                  <button
                    type="button"
                    className="pcd-enroll-btn cert"
                    onClick={() => setShowCertModal(true)}
                  >
                    <Award size={16} />
                    <span>View Completion Certificate</span>
                  </button>
                ) : (
                  <p className="pcd-panel-hint">
                    Check off modules in the curriculum to track progress and unlock your certificate.
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="pcd-enroll-btn"
                onClick={() => onStartEnroll(course.id)}
              >
                <span>Enroll Now</span>
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Certificate Modal */}
      {showCertModal && (
        <div className="pro-modal-backdrop" onClick={() => setShowCertModal(false)}>
          <div
            className="pro-modal-card pro-cert-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pro-modal-head">
              <h3>Course Completion Certificate</h3>
              <button
                type="button"
                className="pro-modal-close"
                onClick={() => setShowCertModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="pro-cert-body">
              <div className="pro-cert-frame">
                <span className="pro-cert-brand">CRAFFIX LMS</span>
                <p className="pro-cert-label">CERTIFICATE OF COMPLETION</p>
                <h4 className="pro-cert-student">{student?.name || 'Student'}</h4>
                <p className="pro-cert-text">
                  has successfully completed the professional certification track in
                </p>
                <h5 className="pro-cert-course">{course.title}</h5>
                <div className="pro-cert-meta">
                  <span>Duration: {course.durationLabel}</span>
                  <span>
                    Completed: {formatShortDate(enrollment?.completedDate)}
                  </span>
                </div>
              </div>
              <div className="pro-modal-footer">
                <button
                  type="button"
                  className="pro-btn-secondary"
                  onClick={() => setShowCertModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="pro-btn-primary"
                  onClick={handleDownloadCertificate}
                >
                  <Download size={15} />
                  <span>Download Certificate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
