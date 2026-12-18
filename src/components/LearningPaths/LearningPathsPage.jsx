import React from 'react';
import {
  Globe,
  Cpu,
  BarChart3,
  Code2,
  Terminal,
  Cloud,
  Palette,
  Shield,
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
  Star,
  Search,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { LEARNING_PATH_CATEGORIES } from '../../data/learningPathsData';
import './LearningPathsPage.css';

const PATH_ICONS = {
  globe: Globe,
  cpu: Cpu,
  chart: BarChart3,
  code: Code2,
  terminal: Terminal,
  cloud: Cloud,
  palette: Palette,
  shield: Shield,
};

export default function LearningPathsPage({
  paths,
  summary,
  globalSearch,
  filterState,
  onUpdateFilter,
  onOpenPath,
}) {
  const query = (filterState.search || globalSearch).trim().toLowerCase();

  let filtered = paths.filter((p) => {
    const matchesCat =
      filterState.category === 'All' || p.category === filterState.category;
    const matchesQuery =
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (filterState.sortBy === 'progress') {
    filtered = [...filtered].sort((a, b) => b.progress - a.progress);
  } else if (filterState.sortBy === 'duration') {
    filtered = [...filtered].sort((a, b) => a.durationHours - b.durationHours);
  } else if (filterState.sortBy === 'title') {
    filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  }

  return (
    <div className="learning-paths-page">
      <div className="lp-layout-grid">
        {/* Left Main Column */}
        <div className="lp-main-column">
          <div className="lp-header-bar">
            <div>
              <div className="lb-title-row">
                <span className="lb-title-icon">
                  <Compass size={20} />
                </span>
                <h1 className="dashboard-heading">Learning Paths</h1>
              </div>
              <p className="courses-page-subtitle">
                Follow structured roadmaps to master in-demand engineering skills.
              </p>
            </div>

            <div className="mc-controls-bar">
              <div className="mc-search-box">
                <Search size={14} />
                <input
                  type="text"
                  value={filterState.search}
                  onChange={(e) => onUpdateFilter({ search: e.target.value })}
                  placeholder="Search learning paths..."
                  aria-label="Search learning paths"
                />
              </div>

              <select
                className="contrib-select"
                value={filterState.sortBy}
                onChange={(e) => onUpdateFilter({ sortBy: e.target.value })}
                aria-label="Sort learning paths"
              >
                <option value="default">Sort By</option>
                <option value="progress">Progress (High-Low)</option>
                <option value="duration">Duration (Shortest)</option>
                <option value="title">Title (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="lp-category-pills" role="group" aria-label="Learning Path Categories">
            {LEARNING_PATH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`crs-pill ${filterState.category === cat ? 'active' : ''}`}
                onClick={() => onUpdateFilter({ category: cat })}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="np-card mc-empty-box">
              <Compass size={30} strokeWidth={1.5} />
              <p>No learning paths match your current search or category.</p>
              <button
                type="button"
                className="np-btn-outline"
                onClick={() =>
                  onUpdateFilter({ search: '', category: 'All', sortBy: 'default' })
                }
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="lp-cards-grid">
              {filtered.map((path) => {
                const Icon = PATH_ICONS[path.iconType] || Globe;
                const completedCoursesCount = path.courses.filter((c) => c.completed).length;

                return (
                  <article
                    key={path.id}
                    className="lp-card"
                    onClick={() => onOpenPath(path)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenPath(path);
                      }
                    }}
                  >
                    <div className="lp-card-top">
                      <span
                        className="lp-card-icon"
                        style={{ backgroundColor: path.iconBg }}
                      >
                        <Icon size={20} />
                      </span>

                      <div className="lp-badges-pair">
                        <span className="lp-diff-pill">{path.difficulty}</span>
                        <span
                          className={`lp-enroll-pill ${
                            path.enrolled ? 'enrolled' : 'not-enrolled'
                          }`}
                        >
                          {path.enrolled ? 'Enrolled' : 'Not Enrolled'}
                        </span>
                      </div>
                    </div>

                    <div className="lp-card-body">
                      <span className="lp-cat-label">{path.category}</span>
                      <h2 className="lp-card-title">{path.title}</h2>
                      <p className="lp-card-desc">{path.description}</p>
                    </div>

                    <div className="lp-stats-inline">
                      <span>
                        <BookOpen size={13} /> {completedCoursesCount}/{path.courses.length}{' '}
                        Courses
                      </span>
                      <span>
                        <Clock size={13} /> {path.durationLabel}
                      </span>
                    </div>

                    <div className="lp-progress-row">
                      <div className="lp-progress-track">
                        <div
                          className={`lp-progress-fill ${
                            path.progress === 100 ? 'done' : ''
                          }`}
                          style={{ width: `${path.progress}%` }}
                        />
                      </div>
                      <span className="lp-progress-pct">{path.progress}%</span>
                    </div>

                    <div className="lp-card-footer">
                      <span
                        className={`lp-status-text ${path.status
                          .toLowerCase()
                          .replace(/\s+/g, '-')}`}
                      >
                        {path.status}
                      </span>

                      <button
                        type="button"
                        className={path.enrolled ? 'np-btn-primary' : 'np-btn-outline'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenPath(path);
                        }}
                      >
                        <span>
                          {path.enrolled ? 'Continue Learning' : 'Explore Path'}
                        </span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Panel: Learning Paths & Badges */}
        <aside
          className="np-card lp-badges-panel"
          aria-label="Learning Paths and Badges Summary"
        >
          <h2 className="mc-section-title">Learning Paths &amp; Badges</h2>

          <div className="labs-badges-list">
            <div className="labs-badge-row blue-tint">
              <div className="mc-badge-label">
                <span className="mc-badge-icon blue">
                  <Compass size={15} />
                </span>
                <span>Learning Paths Enrolled</span>
              </div>
              <strong className="mc-badge-val">{summary.enrolled}</strong>
            </div>

            <div className="labs-badge-row green-tint">
              <div className="mc-badge-label">
                <span className="mc-badge-icon green">
                  <CheckCircle2 size={15} />
                </span>
                <span>Learning Paths Completed</span>
              </div>
              <strong className="mc-badge-val">{summary.completed}</strong>
            </div>

            <div className="labs-badge-row indigo-tint">
              <div className="mc-badge-label">
                <span className="mc-badge-icon indigo">
                  <Award size={15} />
                </span>
                <span>Badges</span>
              </div>
              <strong className="mc-badge-val">{summary.badges}</strong>
            </div>

            <div className="labs-badge-row amber-tint">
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
    </div>
  );
}
