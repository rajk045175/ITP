import React from 'react';
import { BarChart3, BookOpen, CheckCircle2, CalendarX2 } from 'lucide-react';
import './ProgressOverview.css';

export default function ProgressOverview({ data }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (data.overallCompletion / 100) * circumference;

  const stats = [
    {
      label: 'Courses Enrolled',
      value: data.coursesEnrolled,
      iconBg: '#f3e8ff',
      iconColor: '#7c3aed',
      icon: <BookOpen size={17} />,
    },
    {
      label: 'Overall Completion',
      value: `${data.overallCompletion}%`,
      iconBg: '#eff6ff',
      iconColor: '#2563eb',
      isRing: true,
    },
    {
      label: 'Completed',
      value: data.completedCourses,
      iconBg: '#dcfce7',
      iconColor: '#16a34a',
      icon: <CheckCircle2 size={17} />,
    },
    {
      label: 'Expired',
      value: data.expiredCourses,
      iconBg: '#fee2e2',
      iconColor: '#dc2626',
      icon: <CalendarX2 size={17} />,
    },
  ];

  return (
    <section className="np-card progress-overview-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <BarChart3 size={18} />
          </span>
          <h3 className="np-card-title">Progress Overview</h3>
        </div>
      </div>

      <div className="progress-overview-layout">
        <div className="progress-stat-grid">
          {stats.map((stat) => (
            <div key={stat.label} className="progress-stat-box">
              <div
                className="progress-stat-icon"
                style={{ backgroundColor: stat.iconBg, color: stat.iconColor }}
              >
                {stat.isRing ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <circle
                      cx="12"
                      cy="12"
                      r="8"
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="3"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="8"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="3"
                      strokeDasharray="50.26"
                      strokeDashoffset="36"
                      strokeLinecap="round"
                      transform="rotate(-90 12 12)"
                    />
                  </svg>
                ) : (
                  stat.icon
                )}
              </div>

              <div className="progress-stat-text">
                <span className="progress-stat-value">{stat.value}</span>
                <span className="progress-stat-label">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="progress-ring-summary">
          <div className="progress-donut-wrap">
            <svg viewBox="0 0 88 88" className="progress-donut-svg">
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="#e5e9f2"
                strokeWidth="8"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="var(--primary-blue)"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                transform="rotate(-90 44 44)"
              />
            </svg>
            <div className="progress-donut-center">
              <strong>{data.overallCompletion}%</strong>
              <span>Progress</span>
            </div>
          </div>

          <div className="progress-summary-copy">
            <h4>Your Learning Progress</h4>
            <p>
              You have completed <strong>{data.overallCompletion}%</strong> of your enrolled courses.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
