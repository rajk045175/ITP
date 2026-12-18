import React, { useState } from 'react';
import { BookOpen, Play, Clock } from 'lucide-react';
import './DashboardTabs.css';

export default function CourseTab({ courses, searchQuery, onResumeCourse }) {
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || course.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <section className="np-card tab-section-card">
      <div className="tab-section-head">
        <div>
          <h3 className="np-card-title">Enrolled Courses</h3>
          <p className="tab-section-sub">
            Showing {filtered.length} of {courses.length} active courses
          </p>
        </div>

        <div className="tab-filter-pills">
          {['All', 'In Progress', 'Not Started'].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="tab-empty-state">
          <BookOpen size={30} />
          <p>No courses match your current search or filter.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {filtered.map((course) => (
            <article key={course.id} className="course-item-card">
              <div className="course-item-top">
                <span className="course-cat-badge">{course.category}</span>
                <span
                  className={`course-status-badge ${
                    course.status === 'In Progress' ? 'in-progress' : 'not-started'
                  }`}
                >
                  {course.status}
                </span>
              </div>

              <h4 className="course-item-title">{course.title}</h4>

              <div className="course-item-meta">
                <span>
                  {course.lessonsCompleted}/{course.totalLessons} Lessons
                </span>
                <span className="course-last-seen">
                  <Clock size={12} /> {course.lastAccessed}
                </span>
              </div>

              <div className="course-item-progress">
                <div className="course-track">
                  <div className="course-fill" style={{ width: `${course.progress}%` }} />
                </div>
                <span>{course.progress}%</span>
              </div>

              <button
                type="button"
                className="np-btn-primary course-resume-btn"
                onClick={() => onResumeCourse(course)}
              >
                <Play size={12} fill="currentColor" />
                <span>{course.progress > 0 ? 'Continue Course' : 'Start Course'}</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
