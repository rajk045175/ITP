import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { analyzeDriveEligibility } from '../../utils/driveEligibility';
import CgpaGapIndicator from '../Drives/CgpaGapIndicator';
import './DashboardTabs.css';

const DRIVE_FILTERS = [
  { id: 'all', label: 'All Drives' },
  { id: 'eligible', label: 'Eligible' },
  { id: 'not-eligible', label: 'Not Eligible' },
  { id: 'upcoming', label: 'Upcoming' },
];

export default function DrivesTab({
  drives,
  student,
  searchQuery = '',
  onViewDetails,
}) {
  const [activeFilter, setActiveFilter] = useState('all');

  const analyzedDrives = useMemo(
    () =>
      drives.map((drive) => ({
        drive,
        analysis: analyzeDriveEligibility(drive, student),
      })),
    [drives, student]
  );

  const filterCounts = useMemo(
    () => ({
      all: analyzedDrives.length,
      eligible: analyzedDrives.filter((item) => item.analysis.isEligible).length,
      'not-eligible': analyzedDrives.filter((item) => !item.analysis.isEligible)
        .length,
      upcoming: analyzedDrives.filter((item) => item.analysis.isUpcoming).length,
    }),
    [analyzedDrives]
  );

  const filtered = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return analyzedDrives.filter(({ drive, analysis }) => {
      const matchesQuery =
        drive.company.toLowerCase().includes(query) ||
        drive.role.toLowerCase().includes(query);
      if (!matchesQuery) return false;

      if (activeFilter === 'eligible') return analysis.isEligible;
      if (activeFilter === 'not-eligible') return !analysis.isEligible;
      if (activeFilter === 'upcoming') return analysis.isUpcoming;
      return true;
    });
  }, [analyzedDrives, searchQuery, activeFilter]);

  return (
    <section className="np-card tab-section-card">
      <div className="tab-section-head">
        <div>
          <h3 className="np-card-title">Campus Placement Drives</h3>
          <p className="tab-section-sub">
            Personalized CGPA gap &amp; eligibility analysis for every company drive
          </p>
        </div>

        <div className="tab-filter-pills" role="tablist" aria-label="Filter drives">
          {DRIVE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === f.id}
              className={`filter-pill ${activeFilter === f.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label} ({filterCounts[f.id]})
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="tab-empty-state">
          <Briefcase size={30} />
          <p>No placement drives match your filter or search.</p>
        </div>
      ) : (
        <div className="drives-list">
          {filtered.map(({ drive, analysis }) => (
            <div key={drive.id} className="drive-row-card">
              <div className="drive-left-wrap">
                <div
                  className="drive-logo-badge"
                  style={{ backgroundColor: drive.logoColor || '#1d4ed8' }}
                >
                  {drive.logoInitials || drive.company.slice(0, 2).toUpperCase()}
                </div>

                <div className="drive-main-info">
                  <div className="drive-company-row">
                    <h4 className="drive-company">{drive.company}</h4>
                    <span className="drive-ctc">{drive.ctc}</span>
                    <span
                      className={`drive-status-pill ${
                        analysis.isEligible ? 'eligible' : 'not-eligible'
                      }`}
                    >
                      {analysis.isEligible ? (
                        <>
                          <CheckCircle2 size={11} /> Eligible
                        </>
                      ) : (
                        <>
                          <AlertCircle size={11} /> Not Eligible
                        </>
                      )}
                    </span>
                    {analysis.isUpcoming && (
                      <span className="drive-upcoming-pill">Upcoming</span>
                    )}
                    {drive.registered && (
                      <span className="drive-reg-pill">
                        <CheckCircle2 size={12} /> Registered
                      </span>
                    )}
                  </div>
                  <p className="drive-role">{drive.role}</p>
                  <div className="drive-meta-tags">
                    <span>
                      <Calendar size={13} /> Drive: {drive.driveDate}
                    </span>
                    <span>
                      <ShieldCheck size={13} /> Min CGPA:{' '}
                      {analysis.requiredCgpaLabel}
                    </span>
                    <span>
                      <GraduationCap size={13} />{' '}
                      {drive.eligibleDepartments?.join(', ')}
                    </span>
                  </div>

                  <CgpaGapIndicator analysis={analysis} compact />
                </div>
              </div>

              <div className="drive-action">
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => onViewDetails(drive)}
                >
                  <span>View Details</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
