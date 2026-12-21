import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  User,
  GraduationCap,
  Code2,
  FolderGit2,
  Award,
  X,
} from 'lucide-react';
import './InternshipApplicationPage.css';

export default function InternshipApplicationPage({
  internship,
  student,
  portfolio,
  existingApplication,
  onUpdateStudent,
  onUpdatePortfolio,
  onSubmitApplication,
  onBackToDetails,
  onBackToProfile,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [submitted, setSubmitted] = useState(Boolean(existingApplication));
  const [errorMsg, setErrorMsg] = useState('');

  const [draft, setDraft] = useState({
    email: student?.email || '',
    phone: student?.phone || '',
    skillsText: (portfolio?.skills || []).join(', '),
    coverLetter: internship
      ? `I am applying for the ${internship.role} internship at ${internship.company}. With a CGPA of ${student?.cgpa || 'N/A'} and hands-on experience in ${(portfolio?.skills || []).slice(0, 4).join(', ')}, I am eager to contribute to your engineering team.`
      : '',
  });

  if (!internship) return null;

  function handleSaveInlineEdits() {
    if (!draft.email.trim() || !draft.phone.trim()) {
      setErrorMsg('Email and Phone number are required.');
      return;
    }
    const skillsArr = draft.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillsArr.length === 0) {
      setErrorMsg('Please include at least one technical skill.');
      return;
    }

    onUpdateStudent((prev) => ({
      ...prev,
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    }));
    onUpdatePortfolio((prev) => ({
      ...prev,
      skills: skillsArr,
    }));
    setErrorMsg('');
    setIsEditing(false);
  }

  function handleFinalSubmit(e) {
    e.preventDefault();
    if (!draft.email.trim() || !draft.phone.trim()) {
      setErrorMsg('Student email and phone number are required before submission.');
      return;
    }
    if (!draft.skillsText.trim()) {
      setErrorMsg('Technical skills cannot be empty.');
      return;
    }
    if (!portfolio?.resumeFile?.name) {
      setErrorMsg('A resume must be attached in your portfolio to submit.');
      return;
    }
    if (!draft.coverLetter.trim() || draft.coverLetter.trim().length < 20) {
      setErrorMsg('Please provide a brief cover letter / application note (min 20 characters).');
      return;
    }

    setErrorMsg('');
    if (isEditing) {
      handleSaveInlineEdits();
    }
    onSubmitApplication(internship);
    setSubmitted(true);
  }

  return (
    <div className="ia-page">
      {/* Breadcrumbs & Back */}
      <div className="ia-nav-row">
        <button type="button" className="ia-back-btn" onClick={onBackToDetails}>
          <ArrowLeft size={16} />
          <span>Back to Internship Details</span>
        </button>

        <nav className="ia-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onBackToProfile}>
            Profile &amp; Portfolio
          </button>
          <span>/</span>
          <button type="button" onClick={onBackToDetails}>
            {internship.company} — {internship.role}
          </button>
          <span>/</span>
          <strong>Application Preview</strong>
        </nav>
      </div>

      {/* Confirmation Banner after Submission */}
      {submitted ? (
        <section className="np-card ia-confirmed-card" role="status">
          <CheckCircle2 size={36} className="ia-confirmed-icon" />
          <h1>Application Submitted Successfully</h1>
          <p>
            Your sample application for <strong>{internship.role}</strong> at{' '}
            <strong>{internship.company}</strong> has been recorded in your{' '}
            <strong>Internship Application History</strong> with status{' '}
            <strong>{existingApplication?.status || 'Applied'}</strong>.
          </p>
          <div className="ia-confirmed-actions">
            <button type="button" className="ia-btn-secondary" onClick={onBackToDetails}>
              Back to Role Details
            </button>
            <button type="button" className="ia-btn-primary" onClick={onBackToProfile}>
              View Application History in Portfolio
            </button>
          </div>
        </section>
      ) : (
        <form className="ia-layout" onSubmit={handleFinalSubmit} noValidate>
          <div className="ia-header-card np-card">
            <div className="ia-header-left">
              <span
                className="ia-company-logo"
                style={{ backgroundColor: internship.companyColor }}
              >
                {internship.companyInitials}
              </span>
              <div>
                <span className="ia-kicker">Full-Page Application Preview (Sample)</span>
                <h1>
                  {internship.role} — {internship.company}
                </h1>
                <p>
                  {internship.location} ({internship.workMode}) • Duration: {internship.duration} • Deadline: {internship.deadline}
                </p>
              </div>
            </div>

            <div className="ia-header-actions">
              <button
                type="button"
                className="ia-btn-secondary"
                onClick={() => {
                  if (isEditing) handleSaveInlineEdits();
                  else setIsEditing(true);
                }}
              >
                <Edit3 size={14} />
                <span>{isEditing ? 'Save Edits' : 'Edit Details'}</span>
              </button>
              <button
                type="button"
                className="ia-btn-secondary"
                onClick={() => setShowResumeModal(true)}
              >
                <Eye size={14} />
                <span>Preview Resume</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="ia-error-banner" role="alert">
              {errorMsg}
            </div>
          )}

          <div className="ia-grid">
            {/* Student Profile & Academic Info */}
            <section className="np-card ia-section">
              <h2>
                <User size={16} /> Student Profile Details
              </h2>
              <div className="ia-kv-list">
                <div>
                  <span>Full Name</span>
                  <strong>{student.name}</strong>
                </div>
                <div>
                  <span>Register Number</span>
                  <strong>{student.registerNumber}</strong>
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
              </div>
            </section>

            <section className="np-card ia-section">
              <h2>
                <GraduationCap size={16} /> Academic Information
              </h2>
              <div className="ia-kv-list">
                <div>
                  <span>Degree &amp; Branch</span>
                  <strong>
                    {student.degree} — {student.department}
                  </strong>
                </div>
                <div>
                  <span>Academic Year / Sem</span>
                  <strong>
                    {student.yearLabel} ({student.semester})
                  </strong>
                </div>
                <div>
                  <span>Current CGPA</span>
                  <strong>{student.cgpa} / 10.0</strong>
                </div>
                <div>
                  <span>Standing Arrears</span>
                  <strong>{student.standingArrears ?? '0'}</strong>
                </div>
              </div>
            </section>

            {/* Technical Skills */}
            <section className="np-card ia-section">
              <h2>
                <Code2 size={16} /> Technical Skills
              </h2>
              {isEditing ? (
                <input
                  type="text"
                  className="ia-full-input"
                  value={draft.skillsText}
                  onChange={(e) => setDraft((p) => ({ ...p, skillsText: e.target.value }))}
                  placeholder="Comma-separated skills"
                />
              ) : (
                <div className="ia-chips">
                  {draft.skillsText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                </div>
              )}
            </section>

            {/* Resume Preview Card */}
            <section className="np-card ia-section">
              <h2>
                <FileText size={16} /> Attached Resume
              </h2>
              <div className="ia-resume-card">
                <div>
                  <strong>{portfolio?.resumeFile?.name || 'No Resume'}</strong>
                  <span>
                    {portfolio?.resumeFile?.size || '—'} • Updated{' '}
                    {portfolio?.resumeFile?.uploadedAt || '—'}
                  </span>
                </div>
                <button
                  type="button"
                  className="ia-btn-secondary"
                  onClick={() => setShowResumeModal(true)}
                >
                  <Eye size={14} /> Preview Resume
                </button>
              </div>
            </section>

            {/* Relevant Projects */}
            <section className="np-card ia-section">
              <h2>
                <FolderGit2 size={16} /> Relevant Projects ({portfolio?.projects?.length || 0})
              </h2>
              <div className="ia-list-stack">
                {(portfolio?.projects || []).map((p) => (
                  <div key={p.id} className="ia-item-box">
                    <strong>{p.title}</strong>
                    <span className="ia-item-sub">{p.techStack}</span>
                    <p>{p.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Certifications */}
            <section className="np-card ia-section">
              <h2>
                <Award size={16} /> Certifications ({portfolio?.certifications?.length || 0})
              </h2>
              <div className="ia-list-stack">
                {(portfolio?.certifications || []).map((c) => (
                  <div key={c.id} className="ia-item-box">
                    <strong>{c.title}</strong>
                    <span className="ia-item-sub">
                      {c.issuer} • {c.date}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Cover Letter / Application Note */}
          <section className="np-card ia-section">
            <h2>Cover Letter / Application Note</h2>
            <textarea
              rows={4}
              className="ia-cover-textarea"
              value={draft.coverLetter}
              onChange={(e) => setDraft((p) => ({ ...p, coverLetter: e.target.value }))}
              placeholder="Write a concise statement explaining your interest and fit for this role..."
            />
          </section>

          <div className="ia-submit-bar">
            <button type="button" className="ia-btn-secondary" onClick={onBackToDetails}>
              Cancel
            </button>
            <button type="submit" className="ia-btn-primary">
              <CheckCircle2 size={16} />
              <span>Submit Application</span>
            </button>
          </div>
        </form>
      )}

      {/* Resume Preview Modal */}
      {showResumeModal && (
        <div className="pf-modal-backdrop" onClick={() => setShowResumeModal(false)}>
          <div
            className="pf-modal-card pf-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pf-modal-head">
              <h3>Resume Preview — {portfolio?.resumeFile?.name}</h3>
              <button type="button" onClick={() => setShowResumeModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="pf-resume-sheet">
              <div className="pf-sheet-header">
                <h2>{student.name}</h2>
                <p>
                  {student.degree} ({student.department}) • {student.college}
                </p>
                <p>
                  {draft.email} • {draft.phone} • CGPA: {student.cgpa}
                </p>
              </div>
              <div className="pf-sheet-block">
                <h4>Technical Skills</h4>
                <p>{draft.skillsText}</p>
              </div>
              <div className="pf-sheet-block">
                <h4>Projects</h4>
                {(portfolio?.projects || []).map((p) => (
                  <p key={p.id}>
                    <strong>{p.title}</strong> ({p.techStack}) — {p.description}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
