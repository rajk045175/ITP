import React from 'react';
import {
  FlaskConical,
  Code2,
  Database,
  Terminal,
  Calendar,
  FileCheck2,
  ClipboardList,
  CheckCircle2,
  Award,
  Star,
  Search,
  SlidersHorizontal,
  ArrowRight,
} from 'lucide-react';
import './MyLabsPage.css';

const LAB_ICONS = {
  flask: FlaskConical,
  code: Code2,
  db: Database,
  terminal: Terminal,
};

function LabCard({ lab, onOpenLab }) {
  const Icon = LAB_ICONS[lab.iconType] || FlaskConical;
  const statusSlug = lab.status.toLowerCase();

  return (
    <article
      className={`lab-card lab-status-${statusSlug}`}
      onClick={() => onOpenLab(lab)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenLab(lab);
        }
      }}
    >
      <div className="lab-card-top">
        <span className="lab-card-icon" style={{ backgroundColor: lab.iconBg }}>
          <Icon size={18} />
        </span>
        <span className={`lab-status-pill ${statusSlug}`}>{lab.status}</span>
      </div>

      <div className="lab-card-heading-wrap">
        <span className="lab-cat-tag">{lab.category}</span>
        <h4 className="lab-card-title" title={lab.title}>
          {lab.title}
        </h4>
      </div>

      <div className="lab-validity-row">
        <span className={`lab-validity-text ${statusSlug}`}>{lab.validityStatus}</span>
        <span className="lab-progress-pct">{lab.progress}%</span>
      </div>

      <div className="lab-progress-track">
        <div
          className={`lab-progress-fill ${statusSlug}`}
          style={{ width: `${lab.progress}%` }}
        />
      </div>

      <div className="lab-counts-row">
        <div className="lab-count-item">
          <FileCheck2 size={14} />
          <div>
            <strong>{lab.testsCount}</strong>
            <span>Lab Tests</span>
          </div>
        </div>
        <div className="lab-count-item">
          <ClipboardList size={14} />
          <div>
            <strong>{lab.practiceCount}</strong>
            <span>Practice Sets</span>
          </div>
        </div>
      </div>

      <div className="lab-dates-row">
        <div className="lab-date-item">
          <Calendar size={12} />
          <div>
            <strong>{lab.startDate}</strong>
            <span>Start Date</span>
          </div>
        </div>
        <div className="lab-date-item">
          <Calendar size={12} />
          <div>
            <strong>{lab.endDate}</strong>
            <span>End Date</span>
          </div>
        </div>
        <span className="lab-open-arrow" aria-hidden="true">
          <ArrowRight size={14} />
        </span>
      </div>
    </article>
  );
}

export default function MyLabsPage({
  labs,
  summary,
  isLoading = false,
  error = null,
  globalSearch,
  filterState,
  onUpdateFilter,
  onOpenLab,
}) {
  const recentlyViewed = labs.filter((l) => l.recentlyViewed);
  const query = (filterState.search || globalSearch).trim().toLowerCase();

  let filtered = labs.filter((lab) => {
    const matchesQuery =
      !query ||
      lab.title.toLowerCase().includes(query) ||
      lab.category.toLowerCase().includes(query);
    const matchesStatus =
      filterState.status === 'All' || lab.status === filterState.status;
    return matchesQuery && matchesStatus;
  });

  if (filterState.sortBy === 'name') {
    filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  } else if (filterState.sortBy === 'progress') {
    filtered = [...filtered].sort((a, b) => b.progress - a.progress);
  } else if (filterState.sortBy === 'tests') {
    filtered = [...filtered].sort((a, b) => b.testsCount - a.testsCount);
  }

  return (
    <div className="my-labs-page">
      <div className="labs-layout-grid">
        <div className="labs-main-column">
          <section className="labs-recent-section">
            <h2 className="mc-section-title">Recently Viewed</h2>
            <div className="labs-recent-cards">
              {recentlyViewed.map((lab) => (
                <LabCard key={lab.id} lab={lab} onOpenLab={onOpenLab} />
              ))}
            </div>
          </section>

          {/* My Labs Grid */}
          <section className="labs-all-section">
        <div className="mc-all-header">
          <div className="labs-title-pills">
            <h2 className="mc-section-title">My Labs</h2>
            <div className="courses-status-pills">
              {['All', 'Active', 'Completed', 'Expired'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`crs-pill ${filterState.status === st ? 'active' : ''}`}
                  onClick={() => onUpdateFilter({ status: st })}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="mc-controls-bar">
            <div className="mc-search-box">
              <Search size={14} />
              <input
                type="text"
                value={filterState.search}
                onChange={(e) => onUpdateFilter({ search: e.target.value })}
                placeholder="Search my labs..."
                aria-label="Search my labs"
              />
            </div>

            <select
              className="contrib-select"
              value={filterState.sortBy}
              onChange={(e) => onUpdateFilter({ sortBy: e.target.value })}
              aria-label="Sort labs"
            >
              <option value="default">Sort By</option>
              <option value="name">Name (A-Z)</option>
              <option value="progress">Progress (High-Low)</option>
              <option value="tests">Most Lab Tests</option>
            </select>

            <div className="mc-filter-select-wrap">
              <SlidersHorizontal size={13} className="mc-filter-icon" />
              <select
                className="contrib-select mc-filter-select"
                value={filterState.status}
                onChange={(e) => onUpdateFilter({ status: e.target.value })}
                aria-label="Filter labs by status"
              >
                <option value="All">Status: All</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="np-card mc-empty-box">
            <FlaskConical size={30} strokeWidth={1.5} />
            <p>No labs match your current search or filter.</p>
            <button
              type="button"
              className="np-btn-outline"
              onClick={() =>
                onUpdateFilter({ search: '', sortBy: 'default', status: 'All' })
              }
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="labs-grid">
            {filtered.map((lab) => (
              <LabCard key={lab.id} lab={lab} onOpenLab={onOpenLab} />
            ))}
          </div>
        )}
          </section>
        </div>

        <aside className="np-card labs-badges-panel" aria-label="Labs and Badges Summary">
          <h2 className="mc-section-title">Labs &amp; Badges</h2>

          {error ? (
            <div className="labs-summary-state error">
              Unable to load lab statistics.
            </div>
          ) : isLoading ? (
            <div className="labs-badges-list">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton-shimmer labs-badge-skeleton" />
              ))}
            </div>
          ) : (
            <div className="labs-badges-list">
              <div className="labs-badge-row blue-tint">
                <div className="mc-badge-label">
                  <span className="mc-badge-icon blue">
                    <FlaskConical size={15} />
                  </span>
                  <span>Labs Enrolled</span>
                </div>
                <strong className="mc-badge-val">{summary?.enrolled ?? 0}</strong>
              </div>

              <div className="labs-badge-row green-tint">
                <div className="mc-badge-label">
                  <span className="mc-badge-icon green">
                    <CheckCircle2 size={15} />
                  </span>
                  <span>Labs Completed</span>
                </div>
                <strong className="mc-badge-val">{summary?.completed ?? 0}</strong>
              </div>

              <div className="labs-badge-row indigo-tint">
                <div className="mc-badge-label">
                  <span className="mc-badge-icon indigo">
                    <Award size={15} />
                  </span>
                  <span>Badges</span>
                </div>
                <strong className="mc-badge-val">{summary?.badges ?? 0}</strong>
              </div>

              <div className="labs-badge-row amber-tint">
                <div className="mc-badge-label">
                  <span className="mc-badge-icon amber">
                    <Star size={15} />
                  </span>
                  <span>Super Badges</span>
                </div>
                <strong className="mc-badge-val">{summary?.superBadges ?? 0}</strong>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
