import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Award,
  Play,
  Sparkles,
} from 'lucide-react';
import './LearningPathDetailsPage.css';

export default function LearningPathDetailsPage({
  path,
  onEnroll,
  onToggleCourseComplete,
  onBack,
  onNotify,
}) {
  const completedCount = path.courses.filter((c) => c.completed).length;
  const nextPendingCourse = path.courses.find((c) => !c.completed);

  return (
    <div className="lp-details-page">
      <div>
        <button type="button" className="mc-back-link" onClick={onBack}>
          <ArrowLeft size={14} />
          <span>Back to Learning Paths</span>
        </button>
      </div>

      {/* Header Banner */}
      <section className="lpd-banner">
        <div className="lpd-banner-main">
          <div className="lpd-banner-tags">
            <span className="lpd-tag">{path.category}</span>
            <span className="lpd-tag">{path.difficulty}</span>
            <span className="lpd-tag">
              <Clock size={12} /> {path.durationLabel}
            </span>
          </div>

          <h1 className="lpd-banner-title">{path.title}</h1>
          <p className="lpd-banner-desc">{path.description}</p>
        </div>

        <div className="lpd-banner-side">
          <div className="lpd-progress-box">
            <div className="lpd-prog-labels">
              <span>Overall Progress</span>
              <strong>{path.progress}%</strong>
            </div>
            <div className="lpd-prog-track">
              <div className="lpd-prog-fill" style={{ width: `${path.progress}%` }} />
            </div>
            <span className="lpd-prog-sub">
              {completedCount} of {path.courses.length} courses completed
            </span>
          </div>

          {!path.enrolled ? (
            <button
              type="button"
              className="lpd-cta-btn"
              onClick={() => onEnroll(path.id)}
            >
              <Sparkles size={15} />
              <span>Enroll in Learning Path</span>
            </button>
          ) : (
            <button
              type="button"
              className="lpd-cta-btn"
              onClick={() => {
                if (nextPendingCourse) {
                  onNotify(`Resuming "${nextPendingCourse.title}"...`);
                } else {
                  onNotify(`You have completed all courses in "${path.title}"!`);
                }
              }}
            >
              <Play size={14} fill="currentColor" />
              <span>
                {nextPendingCourse ? 'Continue Learning' : 'Path Completed'}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Skills Gained */}
      <section className="np-card lpd-skills-card">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <Award size={18} />
            </span>
            <h2 className="np-card-title">Skills Gained</h2>
          </div>
        </div>

        <div className="lpd-skills-chips">
          {path.skills.map((skill) => (
            <span key={skill} className="lpd-skill-chip">
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* Course Roadmap & Learning Sequence */}
      <section className="np-card lpd-roadmap-card">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <BookOpen size={18} />
            </span>
            <h2 className="np-card-title">Course Roadmap &amp; Learning Sequence</h2>
          </div>
          <span className="lpd-seq-count">
            {completedCount}/{path.courses.length} Completed
          </span>
        </div>

        <div className="lpd-roadmap-list">
          {path.courses.map((course, idx) => (
            <div
              key={course.id}
              className={`lpd-course-step ${course.completed ? 'completed' : ''}`}
            >
              <div className="lpd-step-number">Step {idx + 1}</div>

              <div className="lpd-step-icon">
                {course.completed ? (
                  <CheckCircle2 size={20} className="done" />
                ) : (
                  <Circle size={20} className="pending" />
                )}
              </div>

              <div className="lpd-step-info">
                <h3>{course.title}</h3>
                <div className="lpd-step-meta">
                  <span>
                    <Clock size={12} /> {course.duration}
                  </span>
                  <span
                    className={`lpd-step-status ${
                      course.completed ? 'done' : 'pending'
                    }`}
                  >
                    {course.completed ? 'Completed' : 'In Sequence'}
                  </span>
                </div>
              </div>

              <div className="lpd-step-action">
                <button
                  type="button"
                  className={course.completed ? 'np-btn-outline' : 'np-btn-primary'}
                  onClick={() => onToggleCourseComplete(path.id, course.id)}
                >
                  {course.completed ? 'Completed ✓' : 'Mark Completed'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
