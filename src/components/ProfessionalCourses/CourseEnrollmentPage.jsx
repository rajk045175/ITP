import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  BookOpen,
  Calendar,
  IndianRupee,
  User,
  Info,
} from 'lucide-react';
import {
  calculateCourseDeadline,
  formatShortDate,
} from '../../data/professionalCoursesData';
import './CourseEnrollmentPage.css';

export default function CourseEnrollmentPage({
  course,
  student,
  alreadyEnrolled,
  onUpdateStudent,
  onConfirmEnroll,
  onBackToDetails,
  onBackToCatalog,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmed, setConfirmed] = useState(Boolean(alreadyEnrolled));
  const [draft, setDraft] = useState({
    email: student?.email || '',
    phone: student?.phone || '',
    learningGoal: course
      ? `Complete ${course.title} within ${course.durationLabel} and earn the completion certificate.`
      : '',
  });
  const [errorMsg, setErrorMsg] = useState('');

  if (!course) return null;

  const startIso = new Date().toISOString();
  const deadlineIso = calculateCourseDeadline(startIso, course.durationDays);

  function handleSaveEdits() {
    if (!draft.email.trim() || !draft.phone.trim()) {
      setErrorMsg('Student email and phone number are required.');
      return;
    }
    onUpdateStudent((prev) => ({
      ...prev,
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    }));
    setErrorMsg('');
    setIsEditing(false);
  }

  function handleConfirm(e) {
    e.preventDefault();
    if (!draft.email.trim() || !draft.phone.trim()) {
      setErrorMsg('Please provide valid student email and phone details.');
      return;
    }
    if (isEditing) handleSaveEdits();
    onConfirmEnroll(course, startIso, deadlineIso);
    setConfirmed(true);
  }

  return (
    <div className="cep-page">
      <div className="cep-nav-row">
        <button type="button" className="cep-back-btn" onClick={onBackToDetails}>
          <ArrowLeft size={16} />
          <span>Back to Course Details</span>
        </button>

        <nav className="cep-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onBackToCatalog}>
            Professional Courses
          </button>
          <span>/</span>
          <button type="button" onClick={onBackToDetails}>
            {course.title}
          </button>
          <span>/</span>
          <strong>Enrollment Review</strong>
        </nav>
      </div>

      {confirmed ? (
        <section className="np-card cep-confirmed-card" role="status">
          <CheckCircle2 size={38} className="cep-confirmed-icon" />
          <h1>Enrollment Confirmed (Demo Mode)</h1>
          <p>
            You are now enrolled in <strong>{course.title}</strong>. Your completion deadline is{' '}
            <strong>{formatShortDate(deadlineIso)}</strong> ({course.durationLabel}). Payment status is recorded as{' '}
            <strong>Simulated Payment (Demo)</strong>.
          </p>
          <div className="cep-confirmed-actions">
            <button type="button" className="cep-btn-secondary" onClick={onBackToCatalog}>
              Back to Course Catalog
            </button>
            <button type="button" className="cep-btn-primary" onClick={onBackToDetails}>
              Go to Course &amp; Track Progress
            </button>
          </div>
        </section>
      ) : (
        <form className="cep-layout" onSubmit={handleConfirm} noValidate>
          <div className="np-card cep-header-card">
            <div>
              <span className="cep-kicker">Full-Page Enrollment Review</span>
              <h1>{course.title}</h1>
              <p>
                {course.category} • {course.durationLabel} • {course.difficulty}
              </p>
            </div>
            <button
              type="button"
              className="cep-btn-secondary"
              onClick={() => {
                if (isEditing) handleSaveEdits();
                else setIsEditing(true);
              }}
            >
              <Edit3 size={14} />
              <span>{isEditing ? 'Save Enrollment Edits' : 'Edit Enrollment'}</span>
            </button>
          </div>

          <div className="cep-demo-notice" role="note">
            <Info size={16} />
            <span>
              <strong>Simulated Enrollment &amp; Payment Notice:</strong> No live payment gateway is connected. Confirming records a <strong>Simulated Payment (Demo)</strong> status — not a verified live financial transaction.
            </span>
          </div>

          {errorMsg && (
            <div className="cep-error-banner" role="alert">
              {errorMsg}
            </div>
          )}

          <div className="cep-grid">
            {/* Syllabus Summary */}
            <section className="np-card cep-section">
              <h2>
                <BookOpen size={16} /> Course Syllabus Summary ({course.modules.length} Modules)
              </h2>
              <ul className="cep-syllabus-list">
                {course.modules.map((m, idx) => (
                  <li key={m.id}>
                    <strong>Module {idx + 1}:</strong> {m.title}
                  </li>
                ))}
              </ul>
            </section>

            {/* Schedule & Fee Breakdown */}
            <section className="np-card cep-section">
              <h2>
                <IndianRupee size={16} /> Fee Breakdown &amp; Schedule
              </h2>
              <div className="cep-kv-list">
                <div>
                  <span>Course Duration</span>
                  <strong>{course.durationLabel}</strong>
                </div>
                <div>
                  <span>Enrollment Start Date</span>
                  <strong>{formatShortDate(startIso)}</strong>
                </div>
                <div>
                  <span>Expected Completion / Deadline</span>
                  <strong>{formatShortDate(deadlineIso)}</strong>
                </div>
                <div>
                  <span>Course Fee</span>
                  <strong>{course.feeFormatted}</strong>
                </div>
                <div>
                  <span>Platform Fee</span>
                  <strong>₹0 (Included)</strong>
                </div>
                <div>
                  <span>Payment Status</span>
                  <strong>Simulated Payment Pending (Demo)</strong>
                </div>
              </div>
            </section>

            {/* Student Details */}
            <section className="np-card cep-section cep-span-2">
              <h2>
                <User size={16} /> Student Details
              </h2>
              <div className="cep-student-grid">
                <div>
                  <span>Student Name</span>
                  <strong>{student.name}</strong>
                </div>
                <div>
                  <span>Register Number</span>
                  <strong>{student.registerNumber}</strong>
                </div>
                <div>
                  <span>Academic Year</span>
                  <strong>
                    {student.yearLabel} ({student.semester})
                  </strong>
                </div>
                <div>
                  <span>Email</span>
                  {isEditing ? (
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                    />
                  ) : (
                    <strong>{draft.email}</strong>
                  )}
                </div>
                <div>
                  <span>Phone</span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                    />
                  ) : (
                    <strong>{draft.phone}</strong>
                  )}
                </div>
                <div>
                  <span>Learning Goal</span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.learningGoal}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, learningGoal: e.target.value }))
                      }
                    />
                  ) : (
                    <strong>{draft.learningGoal}</strong>
                  )}
                </div>
              </div>
            </section>
          </div>

          <div className="cep-footer-actions">
            <button type="button" className="cep-btn-secondary" onClick={onBackToDetails}>
              Cancel
            </button>
            <button type="submit" className="cep-btn-primary">
              <Calendar size={15} />
              <span>Confirm Enrollment (Simulated Payment)</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
