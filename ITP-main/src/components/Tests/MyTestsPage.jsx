import React from 'react';
import {
  ClipboardList,
  FileText,
  Terminal,
  Code2,
  Calendar,
  ArrowRight,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  Award,
  Star,
} from 'lucide-react';
import './MyTestsPage.css';

export default function MyTestsPage({
  tests,
  summary,
  globalSearch,
  filterState,
  onUpdateFilter,
  onOpenTest,
}) {
  const query = (filterState.search || globalSearch).trim().toLowerCase();

  let filtered = tests.filter((test) => {
    const matchesQuery =
      !query ||
      test.title.toLowerCase().includes(query) ||
      test.company.toLowerCase().includes(query);
    const matchesStatus =
      filterState.status === 'All' || test.status === filterState.status;
    return matchesQuery && matchesStatus;
  });

  if (filterState.sortBy === 'name') {
    filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  } else if (filterState.sortBy === 'progress') {
    filtered = [...filtered].sort((a, b) => b.progress - a.progress);
  } else if (filterState.sortBy === 'assessments') {
    filtered = [...filtered].sort((a, b) => b.assessmentsCount - a.assessmentsCount);
  }

  return (
    <div className="my-tests-page">
      <div className="tests-layout-grid">
        {/* Left Main Column */}
        <div className="tests-main-column">
          <div className="tests-header-bar">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <ClipboardList size={19} />
              </span>
              <h1 className="dashboard-heading">My Tests</h1>
            </div>

            <div className="mc-controls-bar">
              <div className="mc-search-box">
                <Search size={14} />
                <input
                  type="text"
                  value={filterState.search}
                  onChange={(e) => onUpdateFilter({ search: e.target.value })}
                  placeholder="Search tests..."
                  aria-label="Search company specific tests"
                />
              </div>

              <select
                className="contrib-select"
                value={filterState.sortBy}
                onChange={(e) => onUpdateFilter({ sortBy: e.target.value })}
                aria-label="Sort tests"
              >
                <option value="default">Sort By</option>
                <option value="name">Name (A-Z)</option>
                <option value="progress">Progress (High-Low)</option>
                <option value="assessments">Assessments Count</option>
              </select>

              <div className="mc-filter-select-wrap">
                <SlidersHorizontal size={13} className="mc-filter-icon" />
                <select
                  className="contrib-select mc-filter-select"
                  value={filterState.status}
                  onChange={(e) => onUpdateFilter({ status: e.target.value })}
                  aria-label="Filter tests by status"
                >
                  <option value="All">Filters: All</option>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="np-card mc-empty-box">
              <ClipboardList size={30} strokeWidth={1.5} />
              <p>No tests match your current search or filter.</p>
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
            <div className="tests-cards-grid">
              {filtered.map((test) => {
                const Icon = test.iconType === 'terminal' ? Terminal : FileText;
                const statusSlug = test.status.toLowerCase().replace(/\s+/g, '-');

                return (
                  <article
                    key={test.id}
                    className="test-card"
                    onClick={() => onOpenTest(test)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenTest(test);
                      }
                    }}
                  >
                    <div className="test-card-top">
                      <span
                        className="test-card-icon"
                        style={{ backgroundColor: test.iconBg }}
                      >
                        <Icon size={20} />
                      </span>

                      <h2 className="test-card-title" title={test.title}>
                        {test.title}
                      </h2>

                      <span className={`test-status-pill ${statusSlug}`}>
                        {test.status}
                      </span>
                    </div>

                    <div className="test-progress-row">
                      <div className="test-progress-track">
                        <div
                          className={`test-progress-fill ${statusSlug}`}
                          style={{ width: `${test.progress}%` }}
                        />
                      </div>
                      <span className="test-progress-pct">{test.progress}%</span>
                    </div>

                    <div className="test-meta-footer">
                      <div className="test-meta-item">
                        <FileText size={14} />
                        <div>
                          <strong>{test.assessmentsCount}</strong>
                          <span>Assessment</span>
                        </div>
                      </div>

                      <div className="test-meta-item">
                        <Code2 size={14} />
                        <div>
                          <strong>
                            {test.practiceTestsCount > 0 ? test.practiceTestsCount : '--'}
                          </strong>
                          <span>Practice Test</span>
                        </div>
                      </div>

                      <div className="test-meta-item">
                        <Calendar size={14} />
                        <div>
                          <strong>{test.startDate}</strong>
                          <span>Start Date</span>
                        </div>
                      </div>

                      <div className="test-meta-item">
                        <Calendar size={14} />
                        <div>
                          <strong>{test.endDate}</strong>
                          <span>End Date</span>
                        </div>
                      </div>

                      <span className="test-open-arrow" aria-hidden="true">
                        <ArrowRight size={15} />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Panel: Tests & Badges */}
        <aside className="np-card tests-badges-panel" aria-label="Tests and Badges Summary">
          <h2 className="mc-section-title">Tests &amp; Badges</h2>

          <div className="labs-badges-list">
            <div className="labs-badge-row blue-tint">
              <div className="mc-badge-label">
                <span className="mc-badge-icon blue">
                  <ClipboardList size={15} />
                </span>
                <span>Tests Enrolled</span>
              </div>
              <strong className="mc-badge-val">{summary?.enrolled ?? 0}</strong>
            </div>

            <div className="labs-badge-row green-tint">
              <div className="mc-badge-label">
                <span className="mc-badge-icon green">
                  <CheckCircle2 size={15} />
                </span>
                <span>Tests Completed</span>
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
        </aside>
      </div>
    </div>
  );
}
