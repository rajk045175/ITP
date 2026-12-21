import React, { useState, useMemo } from 'react';
import {
  Clock,
  IndianRupee,
  Bell,
  BookOpen,
  Search,
  Layers,
  ArrowRight,
  CheckCircle2,
  Signal,
} from 'lucide-react';
import {
  PROFESSIONAL_COURSES,
  getRemainingDays,
  formatShortDate,
} from '../../data/professionalCoursesData';
import './ProfessionalCoursesPage.css';

export default function ProfessionalCoursesPage({
  student,
  enrollments,
  onOpenCourseDetails,
  onSendDeadlineReminder,
  globalSearch = '',
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [durationFilter, setDurationFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  const effectiveSearch = (localSearch || globalSearch || '').trim().toLowerCase();

  const summary = useMemo(() => {
    const enrolledList = PROFESSIONAL_COURSES.filter((c) => enrollments[c.id]?.enrolled);
    const completedList = enrolledList.filter(
      (c) => (enrollments[c.id]?.progress || 0) === 100
    );
    const upcomingDeadlines = enrolledList
      .filter((c) => (enrollments[c.id]?.progress || 0) < 100)
      .map((c) => ({
        course: c,
        daysLeft: getRemainingDays(enrollments[c.id]?.deadlineDate),
      }))
      .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));

    return {
      total: PROFESSIONAL_COURSES.length,
      enrolled: enrolledList.length,
      completed: completedList.length,
      nextDeadline: upcomingDeadlines[0] || null,
    };
  }, [enrollments]);

  const filteredCourses = useMemo(() => {
    return PROFESSIONAL_COURSES.filter((course) => {
      if (categoryFilter !== 'All' && course.category !== categoryFilter) return false;
      if (priceFilter === 'under17k' && course.fee >= 17000) return false;
      if (priceFilter === '17kplus' && course.fee < 17000) return false;
      if (durationFilter !== 'All' && course.durationLabel !== durationFilter) return false;
      if (difficultyFilter !== 'All' && course.difficulty !== difficultyFilter) return false;

      if (effectiveSearch) {
        const haystack = [
          course.title,
          course.category,
          course.description,
          course.difficulty,
          ...course.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [categoryFilter, priceFilter, durationFilter, difficultyFilter, effectiveSearch]);

  return (
    <div className="pro-courses-page">
      <div className="pro-courses-header">
        <div>
          <h1 className="dashboard-heading">Professional Courses</h1>
          <p className="pro-courses-subtitle">
            Industry-aligned certification tracks open to all academic years ({student?.yearLabel || 'All Years'}).
          </p>
        </div>

        <div className="pro-courses-search-wrap">
          <Search size={15} className="pro-courses-search-icon" />
          <input
            type="text"
            className="pro-courses-search-input"
            placeholder="Search courses or skills..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            aria-label="Search professional courses"
          />
        </div>
      </div>

      {/* Summary Strip */}
      <div className="pro-summary-grid">
        <div className="pro-summary-card">
          <span className="pro-summary-label">Available Tracks</span>
          <strong className="pro-summary-value">{summary.total}</strong>
        </div>
        <div className="pro-summary-card">
          <span className="pro-summary-label">Enrolled Courses</span>
          <strong className="pro-summary-value accent">{summary.enrolled}</strong>
        </div>
        <div className="pro-summary-card">
          <span className="pro-summary-label">Completed</span>
          <strong className="pro-summary-value success">{summary.completed}</strong>
        </div>
        <div className="pro-summary-card">
          <span className="pro-summary-label">Next Deadline</span>
          <strong className="pro-summary-value">
            {summary.nextDeadline
              ? `${Math.max(0, summary.nextDeadline.daysLeft ?? 0)} days left`
              : 'No active deadline'}
          </strong>
        </div>
      </div>

      {/* Deadline Banner */}
      {summary.nextDeadline && (
        <div className="pro-deadline-banner" role="status">
          <div className="pro-deadline-banner-left">
            <Bell size={16} className="pro-deadline-icon" />
            <span>
              Upcoming deadline for <strong>{summary.nextDeadline.course.title}</strong>:{' '}
              {formatShortDate(enrollments[summary.nextDeadline.course.id]?.deadlineDate)} (
              {summary.nextDeadline.daysLeft > 0
                ? `${summary.nextDeadline.daysLeft} days remaining`
                : 'Due today'}
              ).
            </span>
          </div>
          <button
            type="button"
            className="pro-reminder-btn"
            onClick={() =>
              onSendDeadlineReminder?.(
                summary.nextDeadline.course,
                summary.nextDeadline.daysLeft
              )
            }
          >
            Send Deadline Notification
          </button>
        </div>
      )}

      {/* Catalog Filters */}
      <div className="pro-catalog-filters">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          <option value="AI & Data Science">AI &amp; Data Science</option>
          <option value="Web Engineering">Web Engineering</option>
          <option value="Security & Networks">Security &amp; Networks</option>
          <option value="Cloud & Infrastructure">Cloud &amp; Infrastructure</option>
        </select>

        <select
          value={priceFilter}
          onChange={(e) => setPriceFilter(e.target.value)}
          aria-label="Filter by price"
        >
          <option value="All">All Fees</option>
          <option value="under17k">Under ₹17,000</option>
          <option value="17kplus">₹17,000 &amp; Above</option>
        </select>

        <select
          value={durationFilter}
          onChange={(e) => setDurationFilter(e.target.value)}
          aria-label="Filter by duration"
        >
          <option value="All">All Durations</option>
          <option value="2 months">2 months</option>
          <option value="2.5 months">2.5 months</option>
          <option value="3 months">3 months</option>
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
        >
          <option value="All">All Levels</option>
          <option value="Beginner to Intermediate">Beginner to Intermediate</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Catalog Grid */}
      {filteredCourses.length === 0 ? (
        <div className="np-card pro-empty-state">
          <BookOpen size={24} />
          <p>No professional courses match your current filters.</p>
        </div>
      ) : (
        <div className="pro-courses-grid">
          {filteredCourses.map((course) => {
            const state = enrollments[course.id];
            const isEnrolled = Boolean(state?.enrolled);
            const progress = state?.progress || 0;

            return (
              <article key={course.id} className="np-card pro-catalog-card">
                <div
                  className="pro-card-cover"
                  style={{ background: course.coverGradient }}
                >
                  <div className="pro-cover-top">
                    <span className="pro-cover-cat">{course.category}</span>
                    {isEnrolled && (
                      <span className="pro-cover-enrolled">
                        <CheckCircle2 size={12} /> Enrolled ({progress}%)
                      </span>
                    )}
                  </div>
                  <h2 className="pro-cover-title">{course.title}</h2>
                </div>

                <div className="pro-card-body">
                  <p className="pro-course-desc">{course.description}</p>

                  <div className="pro-catalog-meta">
                    <span>
                      <IndianRupee size={14} /> <strong>{course.feeFormatted}</strong>
                    </span>
                    <span>
                      <Clock size={14} /> <strong>{course.durationLabel}</strong>
                    </span>
                    <span>
                      <Signal size={14} /> {course.difficulty}
                    </span>
                    <span>
                      <Layers size={14} /> {course.modules.length} Modules
                    </span>
                  </div>

                  <div className="pro-skills-wrap">
                    {course.skills.slice(0, 4).map((skill) => (
                      <span key={skill} className="pro-skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="pro-card-footer">
                    <span className="pro-track-label">{course.level}</span>
                    <button
                      type="button"
                      className="pro-btn-primary"
                      onClick={() => onOpenCourseDetails(course.id)}
                    >
                      <span>View Details</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
