import React from 'react';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Calendar,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  Layers,
  Award,
  Info,
} from 'lucide-react';
import { evaluateInternshipEligibility } from '../../data/internshipsData';
import './InternshipDetailsPage.css';

export default function InternshipDetailsPage({
  internship,
  student,
  portfolio,
  application,
  onBack,
  onStartApply,
}) {
  if (!internship) return null;

  const eligibility = evaluateInternshipEligibility(internship, student, portfolio);

  return (
    <div className="id-page">
      {/* Breadcrumbs & Back Navigation */}
      <div className="id-nav-row">
        <button type="button" className="id-back-btn" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Profile &amp; Portfolio</span>
        </button>

        <nav className="id-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onBack}>
            Profile &amp; Portfolio
          </button>
          <span>/</span>
          <span>Internship Opportunities</span>
          <span>/</span>
          <strong>{internship.company}</strong>
        </nav>
      </div>

      {/* Company Header */}
      <header className="np-card id-hero-card">
        <div className="id-hero-main">
          <div className="id-company-identity">
            <span
              className="id-company-logo"
              style={{ backgroundColor: internship.companyColor }}
            >
              {internship.companyInitials}
            </span>
            <div>
              <div className="id-company-row">
                <span className="id-company-name">{internship.company}</span>
                {internship.isSample && (
                  <span className="id-sample-badge">Sample Demo Opportunity</span>
                )}
              </div>
              <h1 className="id-role-title">{internship.role}</h1>
              <div className="id-hero-meta">
                <span>
                  <MapPin size={14} /> {internship.location} ({internship.workMode})
                </span>
                <span>
                  <Briefcase size={14} /> {internship.internshipType}
                </span>
                <span>
                  <Clock size={14} /> Duration: <strong>{internship.duration}</strong>
                </span>
                <span>
                  <Calendar size={14} /> Deadline: <strong>{internship.deadline}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Two-Column Layout */}
      <div className="id-layout-grid">
        {/* Main Column: Internship Overview */}
        <div className="id-main-col">
          <section className="np-card id-section">
            <h2>
              <Building2 size={17} /> About {internship.company}
            </h2>
            <p>{internship.aboutCompany}</p>
          </section>

          <section className="np-card id-section">
            <h2>
              <Briefcase size={17} /> Role Description &amp; Responsibilities
            </h2>
            <p>{internship.description}</p>
            {internship.responsibilities?.length > 0 && (
              <ul className="id-list">
                {internship.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="np-card id-section">
            <h2>
              <Layers size={17} /> Technical Skills Required
            </h2>
            <div className="id-skills-wrap">
              {internship.requiredSkills.map((skill) => (
                <span key={skill} className="id-skill-chip">
                  {skill}
                </span>
              ))}
            </div>

            <div className="id-sub-grid">
              <div className="id-sub-box">
                <h3>Eligibility Requirements</h3>
                <ul>
                  <li>Academic Year: Year {internship.criteria.minYear}+</li>
                  <li>Minimum CGPA: {internship.criteria.minCgpa.toFixed(1)}</li>
                  <li>Portfolio Projects: {internship.criteria.minProjects}+</li>
                  <li>Certifications: {internship.criteria.minCertifications}+</li>
                  <li>Resume: {internship.criteria.requireResume ? 'Required' : 'Optional'}</li>
                </ul>
              </div>

              {internship.preferredQualifications?.length > 0 && (
                <div className="id-sub-box">
                  <h3>Preferred Qualifications</h3>
                  <ul>
                    {internship.preferredQualifications.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          <section className="np-card id-section">
            <h2>
              <Award size={17} /> What You Will Learn &amp; Benefits
            </h2>
            <div className="id-sub-grid">
              {internship.whatYouWillLearn?.length > 0 && (
                <div className="id-sub-box">
                  <h3>Learning Outcomes</h3>
                  <ul>
                    {internship.whatYouWillLearn.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="id-sub-box">
                <h3>Benefits &amp; Stipend</h3>
                <ul>
                  {(internship.benefits || []).map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                  <li>
                    {internship.stipendVerified && internship.stipend
                      ? `Verified Stipend: ${internship.stipend}`
                      : 'Stipend: Not configured (Sample demo listing)'}
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Side Column: Compact Application Summary */}
        <aside className="id-side-col">
          <div className="np-card id-summary-card">
            <h2 className="id-summary-title">Application Summary</h2>

            <div
              className={`id-elig-banner ${
                eligibility.eligible ? 'eligible' : 'ineligible'
              }`}
            >
              {eligibility.eligible ? (
                <>
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>Eligible to Apply</strong>
                    <span>Your profile meets all listed criteria.</span>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle size={18} />
                  <div>
                    <strong>Not Eligible</strong>
                    <span>One or more requirements are not met.</span>
                  </div>
                </>
              )}
            </div>

            {!eligibility.eligible && (
              <div className="id-missing-box">
                <strong>Missing Requirements:</strong>
                <ul>
                  {eligibility.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="id-summary-meta">
              <div>
                <span>Application Deadline</span>
                <strong>{internship.deadline}</strong>
              </div>
              <div>
                <span>Duration</span>
                <strong>{internship.duration}</strong>
              </div>
              <div>
                <span>Work Mode</span>
                <strong>{internship.workMode}</strong>
              </div>
              <div>
                <span>Your Profile Basis</span>
                <strong>
                  {student?.yearLabel} • CGPA {student?.cgpa}
                </strong>
              </div>
            </div>

            {application ? (
              <div className="id-applied-box">
                <CheckCircle2 size={16} />
                <span>
                  Application Status: <strong>{application.status}</strong> (Applied{' '}
                  {application.appliedAt})
                </span>
              </div>
            ) : (
              <button
                type="button"
                className="id-apply-btn"
                disabled={!eligibility.eligible}
                onClick={() => onStartApply(internship)}
              >
                <span>{eligibility.eligible ? 'Apply Now' : 'Criteria Not Met'}</span>
                {eligibility.eligible && <ArrowRight size={16} />}
              </button>
            )}

            <div className="id-demo-footnote">
              <Info size={13} />
              <span>
                Sample demo listing. Submitting opens a full application preview before saving to your Application History.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
