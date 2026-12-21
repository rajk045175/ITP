import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Clock,
  Calendar,
  MapPin,
  Search,
  Info,
  ArrowRight,
  FileCheck2,
  RefreshCw,
} from 'lucide-react';
import {
  SAMPLE_INTERNSHIPS,
  APPLICATION_STATUSES,
  evaluateInternshipEligibility,
} from '../../data/internshipsData';
import './InternshipsPage.css';

const STATUS_STYLE_MAP = {
  Applied: 'status-applied',
  'Under Review': 'status-review',
  Shortlisted: 'status-shortlisted',
  'Interview Scheduled': 'status-interview',
  Selected: 'status-selected',
  Rejected: 'status-rejected',
};

export default function InternshipsPage({
  student,
  portfolio,
  applications,
  onApplyInternship,
  onUpdateApplicationStatus,
  onOpenProfile,
  globalSearch = '',
}) {
  const [activeTab, setActiveTab] = useState('opportunities');
  const [localSearch, setLocalSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All');

  const effectiveSearch = (localSearch || globalSearch || '').trim().toLowerCase();

  const evaluatedList = useMemo(() => {
    return SAMPLE_INTERNSHIPS.map((item) => {
      const eligibility = evaluateInternshipEligibility(item, student, portfolio);
      const application = applications.find((a) => a.internshipId === item.id);
      return {
        ...item,
        eligibility,
        application,
      };
    });
  }, [student, portfolio, applications]);

  const filteredList = useMemo(() => {
    return evaluatedList.filter((item) => {
      if (companyFilter !== 'All' && item.company !== companyFilter) return false;
      if (effectiveSearch) {
        const hay = [
          item.company,
          item.role,
          item.location,
          ...item.requiredSkills,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [evaluatedList, companyFilter, effectiveSearch]);

  const eligibleOpportunities = filteredList.filter((i) => i.eligibility.eligible);
  const ineligibleOpportunities = filteredList.filter((i) => !i.eligibility.eligible);

  function handleAdvanceDemoStatus(app) {
    const idx = APPLICATION_STATUSES.indexOf(app.status);
    const nextIdx = (idx + 1) % APPLICATION_STATUSES.length;
    onUpdateApplicationStatus(app.internshipId, APPLICATION_STATUSES[nextIdx]);
  }

  return (
    <div className="int-page">
      {/* Header */}
      <div className="int-header">
        <div>
          <h1 className="dashboard-heading">Internship Opportunities</h1>
          <p className="int-subtitle">
            Eligibility-checked internship roles tailored to your academic year, CGPA, skills, projects, and portfolio.
          </p>
        </div>

        <div className="int-header-controls">
          <div className="int-search-wrap">
            <Search size={15} className="int-search-icon" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search company, role, or skill..."
              aria-label="Search internship opportunities"
            />
          </div>
          <select
            className="int-company-select"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            aria-label="Filter by company"
          >
            <option value="All">All Companies</option>
            <option value="TCS">TCS</option>
            <option value="Infosys">Infosys</option>
            <option value="Wipro">Wipro</option>
            <option value="Accenture">Accenture</option>
          </select>
        </div>
      </div>

      {/* Clear Sample Data Notice */}
      <div className="int-demo-notice" role="note">
        <Info size={16} className="int-notice-icon" />
        <span>
          <strong>Sample Demo Opportunities:</strong> Listings below are illustrative demo internships for TCS, Infosys, Wipro, and Accenture. Verified company vacancies and stipends will appear when official partnerships are configured.
        </span>
      </div>

      {/* Eligibility Snapshot Strip */}
      <div className="int-snapshot-grid">
        <div className="int-snap-card">
          <span>Eligible Roles</span>
          <strong className="accent">{eligibleOpportunities.length}</strong>
        </div>
        <div className="int-snap-card">
          <span>Criteria Not Met</span>
          <strong>{ineligibleOpportunities.length}</strong>
        </div>
        <div className="int-snap-card">
          <span>Applications Submitted</span>
          <strong className="success">{applications.length}</strong>
        </div>
        <div className="int-snap-card">
          <span>Your Profile Basis</span>
          <strong>
            {student?.yearLabel} • CGPA {student?.cgpa} • {portfolio?.projects?.length || 0} Proj
          </strong>
        </div>
      </div>

      {/* Page Tabs */}
      <div className="int-tabs-row" role="tablist" aria-label="Internship Views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'opportunities'}
          className={`int-tab-btn ${activeTab === 'opportunities' ? 'active' : ''}`}
          onClick={() => setActiveTab('opportunities')}
        >
          <Briefcase size={15} />
          <span>Opportunities ({filteredList.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'applications'}
          className={`int-tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          <FileCheck2 size={15} />
          <span>Application Tracker ({applications.length})</span>
        </button>
      </div>

      {activeTab === 'opportunities' ? (
        <div className="int-sections-stack">
          {/* Eligible Opportunities */}
          <section className="int-group">
            <div className="int-group-head">
              <h2>
                <CheckCircle2 size={18} className="int-icon-green" />
                <span>Eligible Opportunities ({eligibleOpportunities.length})</span>
              </h2>
              <span className="int-group-hint">
                You meet all academic, skill, project, certification, and resume criteria.
              </span>
            </div>

            {eligibleOpportunities.length === 0 ? (
              <div className="np-card int-empty-card">
                <p>
                  No eligible opportunities match your current filters. Update your portfolio skills, projects, or certifications to unlock more roles.
                </p>
                <button type="button" className="int-btn-secondary" onClick={onOpenProfile}>
                  Update Portfolio
                </button>
              </div>
            ) : (
              <div className="int-cards-grid">
                {eligibleOpportunities.map((item) => (
                  <article key={item.id} className="np-card int-card">
                    <div className="int-card-top">
                      <div className="int-company-wrap">
                        <span
                          className="int-company-badge"
                          style={{ backgroundColor: item.companyColor }}
                        >
                          {item.companyInitials}
                        </span>
                        <div>
                          <span className="int-company-name">{item.company}</span>
                          <h3 className="int-role-title">{item.role}</h3>
                        </div>
                      </div>
                      <span className="int-sample-pill">Sample Opportunity</span>
                    </div>

                    <p className="int-role-desc">{item.description}</p>

                    <div className="int-meta-grid">
                      <span>
                        <MapPin size={13} /> {item.location}
                      </span>
                      <span>
                        <Clock size={13} /> Duration: <strong>{item.duration}</strong>
                      </span>
                      <span>
                        <Calendar size={13} /> Deadline: <strong>{item.deadline}</strong>
                      </span>
                      {item.stipendVerified && item.stipend && (
                        <span>
                          Stipend: <strong>{item.stipend}</strong>
                        </span>
                      )}
                    </div>

                    <div className="int-skills-row">
                      {item.requiredSkills.map((skill) => (
                        <span key={skill} className="int-skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="int-criteria-box">
                      <strong>Eligibility Criteria:</strong> Year {item.criteria.minYear}+ • CGPA{' '}
                      {item.criteria.minCgpa}+ • {item.criteria.minProjects}+ Project(s) •{' '}
                      {item.criteria.minCertifications}+ Cert(s) • Resume
                    </div>

                    <div className="int-card-footer">
                      <span className="int-eligible-badge">
                        <CheckCircle2 size={14} /> Eligible
                      </span>

                      {item.application ? (
                        <button
                          type="button"
                          className={`int-status-pill ${
                            STATUS_STYLE_MAP[item.application.status] || 'status-applied'
                          }`}
                          onClick={() => setActiveTab('applications')}
                        >
                          {item.application.status}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="int-apply-btn"
                          onClick={() => onApplyInternship(item)}
                        >
                          <span>Apply Now</span>
                          <ArrowRight size={14} />
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Ineligible Opportunities */}
          <section className="int-group">
            <div className="int-group-head">
              <h2>
                <AlertCircle size={18} className="int-icon-muted" />
                <span>Other Opportunities — Criteria Not Met ({ineligibleOpportunities.length})</span>
              </h2>
              <button type="button" className="int-link-btn" onClick={onOpenProfile}>
                Update Portfolio to Improve Eligibility
              </button>
            </div>

            {ineligibleOpportunities.length === 0 ? (
              <div className="np-card int-empty-card">
                <p>You currently meet the requirements for all listed opportunities.</p>
              </div>
            ) : (
              <div className="int-cards-grid">
                {ineligibleOpportunities.map((item) => (
                  <article key={item.id} className="np-card int-card int-card-muted">
                    <div className="int-card-top">
                      <div className="int-company-wrap">
                        <span
                          className="int-company-badge"
                          style={{ backgroundColor: item.companyColor }}
                        >
                          {item.companyInitials}
                        </span>
                        <div>
                          <span className="int-company-name">{item.company}</span>
                          <h3 className="int-role-title">{item.role}</h3>
                        </div>
                      </div>
                      <span className="int-sample-pill">Sample Opportunity</span>
                    </div>

                    <div className="int-meta-grid">
                      <span>
                        <MapPin size={13} /> {item.location}
                      </span>
                      <span>
                        <Clock size={13} /> Duration: <strong>{item.duration}</strong>
                      </span>
                      <span>
                        <Calendar size={13} /> Deadline: <strong>{item.deadline}</strong>
                      </span>
                    </div>

                    <div className="int-skills-row">
                      {item.requiredSkills.map((skill) => (
                        <span key={skill} className="int-skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="int-unmet-box">
                      <strong>Unmet Requirements:</strong>
                      <ul>
                        {item.eligibility.reasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="int-card-footer">
                      <span className="int-ineligible-badge">Not Eligible</span>
                      <button type="button" className="int-apply-btn" disabled>
                        Criteria Not Met
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* Application Tracking Tab */
        <section className="np-card int-tracker-card" aria-label="Application Tracking">
          <div className="int-tracker-head">
            <div>
              <h2>Application History &amp; Status Updates</h2>
              <p>
                Track your submitted internship applications across all stages: Applied, Under Review, Shortlisted, Interview Scheduled, Selected, or Rejected.
              </p>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="int-empty-tracker">
              <Briefcase size={24} />
              <p>You have not applied to any internship opportunities yet.</p>
              <button
                type="button"
                className="int-apply-btn"
                onClick={() => setActiveTab('opportunities')}
              >
                Browse Eligible Opportunities
              </button>
            </div>
          ) : (
            <div className="int-tracker-list">
              {applications.map((app) => (
                <div key={app.internshipId} className="int-tracker-item">
                  <div className="int-tracker-main">
                    <div>
                      <span className="int-company-name">{app.company} (Sample)</span>
                      <h3>{app.role}</h3>
                      <span className="int-tracker-date">
                        Applied on {app.appliedAt} • Last updated {app.updatedAt}
                      </span>
                    </div>

                    <div className="int-tracker-actions">
                      <span
                        className={`int-status-pill ${
                          STATUS_STYLE_MAP[app.status] || 'status-applied'
                        }`}
                      >
                        {app.status}
                      </span>
                      <button
                        type="button"
                        className="int-advance-btn"
                        onClick={() => handleAdvanceDemoStatus(app)}
                        title="Simulate next application status update"
                      >
                        <RefreshCw size={13} />
                        <span>Simulate Status Update</span>
                      </button>
                    </div>
                  </div>

                  {app.history?.length > 0 && (
                    <div className="int-history-strip">
                      {app.history.map((h, idx) => (
                        <span key={`${h.status}-${idx}`} className="int-history-step">
                          <strong>{h.status}</strong> ({h.date})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
