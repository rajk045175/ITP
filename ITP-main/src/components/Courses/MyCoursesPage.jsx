import React from 'react';
import {
  Terminal,
  FileText,
  Info,
  Calendar,
  FileCheck2,
  ClipboardList,
  BookOpen,
  CheckCircle2,
  Award,
  Star,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import './MyCoursesPage.css';

function CourseCard({ course, onOpenCourse }) {
  const Icon = course.iconType === 'doc' ? FileText : Terminal;

  return (
    <article
      className="mc-card"
      onClick={() => onOpenCourse(course)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenCourse(course);
        }
      }}
    >
      <div className="mc-card-top">
        <span className="mc-card-icon" style={{ backgroundColor: course.iconBg }}>
          <Icon size={17} />
        </span>
        <span
          className="mc-card-info"
          title={`${course.category} • ${course.enrollmentStatus}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Info size={14} />
        </span>
      </div>

      <h4 className="mc-card-title" title={course.title}>
        {course.title}
      </h4>

      <div className="mc-status-row">
        <span className={`mc-validity ${course.isExpired ? 'expired' : 'active'}`}>
          {course.validityStatus}
        </span>
        <span className="mc-pct">{course.progress}%</span>
      </div>

      <div className="mc-progress-track">
        <div
          className="mc-progress-fill"
          style={{
            width: `${course.progress}%`,
            backgroundColor: course.progress === 100 ? '#16a34a' : 'var(--primary-blue)',
          }}
        />
      </div>

      <div className="mc-counts-row">
        <div className="mc-count-col">
          <FileCheck2 size={14} />
          <div>
            <strong>{course.assessmentsCount}</strong>
            <span>Assessment</span>
          </div>
        </div>
        <div className="mc-count-col">
          <ClipboardList size={14} />
          <div>
            <strong>{course.practiceTestsCount > 0 ? course.practiceTestsCount : '--'}</strong>
            <span>Practice Test</span>
          </div>
        </div>
      </div>

      <div className="mc-dates-row">
        <div className="mc-date-col">
          <Calendar size={12} />
          <div>
            <strong>{course.startDate}</strong>
            <span>Start Date</span>
          </div>
        </div>
        <div className="mc-date-col">
          <Calendar size={12} />
          <div>
            <strong>{course.endDate}</strong>
            <span>End Date</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function MyCoursesPage({
  courses,
  summary,
  globalSearch,
  filterState,
  onUpdateFilter,
  onOpenCourse,
}) {
  const recentlyViewed = courses.filter((c) => c.recentlyViewed);
  const query = (filterState.search || globalSearch).trim().toLowerCase();

  let filtered = courses.filter((c) => {
    const matchesQuery =
      !query ||
      c.title.toLowerCase().includes(query) ||
      c.category.toLowerCase().includes(query);

    let matchesStatus = true;
    if (filterState.status === 'Active') matchesStatus = !c.isExpired;
    else if (filterState.status === 'Completed') matchesStatus = c.progress === 100;
    else if (filterState.status === 'Not Started') matchesStatus = c.progress === 0;
    else if (filterState.status === 'Expired') matchesStatus = c.isExpired;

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
    <div className="my-courses-page">
      <div className="mc-page-header">
        <div>
          <h1 className="dashboard-heading">My Courses</h1>
          <p className="courses-page-subtitle">
            Access your enrolled courses, recent activity, and course progress.
          </p>
        </div>
      </div>

      {/* Top Section: Recently Viewed + Courses & Badges */}
      <div className="mc-top-grid">
        <div className="mc-recent-section">
          <h2 className="mc-section-title">Recently Viewed</h2>
          <div className="mc-recent-cards">
            {recentlyViewed.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onOpenCourse={onOpenCourse}
              />
            ))}
          </div>
        </div>

        <aside className="np-card mc-badges-panel" aria-label="Courses and Badges Summary">
          <h2 className="mc-section-title">Courses &amp; Badges</h2>

          <div className="mc-badges-list">
            <div className="mc-badge-row">
              <div className="mc-badge-label">
                <span className="mc-badge-icon blue">
                  <BookOpen size={15} />
                </span>
                <span>Courses Enrolled</span>
              </div>
              <strong className="mc-badge-val">{summary.enrolled}</strong>
            </div>

            <div className="mc-badge-row">
              <div className="mc-badge-label">
                <span className="mc-badge-icon green">
                  <CheckCircle2 size={15} />
                </span>
                <span>Courses Completed</span>
              </div>
              <strong className="mc-badge-val">{summary.completed}</strong>
            </div>

            <div className="mc-badge-row">
              <div className="mc-badge-label">
                <span className="mc-badge-icon indigo">
                  <Award size={15} />
                </span>
                <span>Badges</span>
              </div>
              <strong className="mc-badge-val">{summary.badges}</strong>
            </div>

            <div className="mc-badge-row">
              <div className="mc-badge-label">
                <span className="mc-badge-icon amber">
                  <Star size={15} />
                </span>
                <span>Super Badges</span>
              </div>
              <strong className="mc-badge-val">{summary.superBadges}</strong>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Section: All My Courses */}
      <section className="mc-all-section">
        <div className="mc-all-header">
          <h2 className="mc-section-title">My Courses</h2>

          <div className="mc-controls-bar">
            <div className="mc-search-box">
              <Search size={14} />
              <input
                type="text"
                value={filterState.search}
                onChange={(e) => onUpdateFilter({ search: e.target.value })}
                placeholder="Search my courses..."
                aria-label="Search my courses"
              />
            </div>

            <select
              className="contrib-select"
              value={filterState.sortBy}
              onChange={(e) => onUpdateFilter({ sortBy: e.target.value })}
              aria-label="Sort courses"
            >
              <option value="default">Sort By</option>
              <option value="name">Name (A-Z)</option>
              <option value="progress">Progress (High-Low)</option>
              <option value="assessments">Most Assessments</option>
            </select>

            <div className="mc-filter-select-wrap">
              <SlidersHorizontal size={13} className="mc-filter-icon" />
              <select
                className="contrib-select mc-filter-select"
                value={filterState.status}
                onChange={(e) => onUpdateFilter({ status: e.target.value })}
                aria-label="Filter courses by status"
              >
                <option value="All">Filters: All</option>
                <option value="Active">Active Validity</option>
                <option value="Completed">Completed</option>
                <option value="Not Started">Not Started</option>
                <option value="Expired">Validity Expired</option>
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="np-card mc-empty-box">
            <BookOpen size={30} strokeWidth={1.5} />
            <p>No courses match your search or filter selection.</p>
            <button
              type="button"
              className="np-btn-outline"
              onClick={() =>
                onUpdateFilter({ search: '', sortBy: 'default', status: 'All' })
              }
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mc-courses-grid">
            {filtered.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onOpenCourse={onOpenCourse}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
