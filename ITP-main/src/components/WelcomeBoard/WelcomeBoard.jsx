import React from 'react';
import {
  FileEdit,
  ClipboardCheck,
  CheckCircle2,
  Zap,
  Target,
  Building2,
  Briefcase,
  Award,
  Code2,
  CalendarCheck,
} from 'lucide-react';
import { getYearStageMeta } from '../../config/yearConfig';
import './WelcomeBoard.css';

const STAT_ICONS = {
  FileEdit,
  ClipboardCheck,
  CheckCircle2,
  Zap,
  Target,
  Building2,
  Briefcase,
  Award,
  Code2,
  CalendarCheck,
};

export default function WelcomeBoard({ student, stats, kpiCards }) {
  const studentName = student?.name?.trim() || 'Student';
  const stageMeta = getYearStageMeta(student?.academicYear);

  const defaultCards = [
    {
      label: 'Courses Enrolled',
      value: stats?.coursesEnrolled ?? 0,
      icon: 'FileEdit',
      tone: 'slate',
    },
    {
      label: 'Overall Completion',
      value: `${Number(stats?.overallCompletion ?? 0).toFixed(1)}%`,
      icon: 'ClipboardCheck',
      tone: 'indigo',
    },
    {
      label: 'Completed',
      value: stats?.completedCourses ?? 0,
      icon: 'CheckCircle2',
      tone: 'green',
    },
    {
      label: 'Academic Stage',
      value: stageMeta.shortLabel,
      icon: 'Target',
      tone: 'amber',
    },
  ];

  const cards = Array.isArray(kpiCards) && kpiCards.length > 0 ? kpiCards : defaultCards;

  return (
    <section className="welcome-banner-section" aria-label="Student Welcome Banner">
      <div className="welcome-navy-banner">
        <div className="welcome-stage-row">
          <span className="welcome-stage-chip">
            {stageMeta.optionLabel.toUpperCase()} — {stageMeta.stageTitle}
          </span>
          <span className="welcome-stage-subchip">{stageMeta.subtitle}</span>
        </div>

        <h2 className="welcome-greeting">
          Hello, <span className="welcome-name-highlight">{studentName}</span>{' '}
          <span className="welcome-wave" role="img" aria-label="wave">
            👋
          </span>
        </h2>
        <p className="welcome-subline">{stageMeta.welcomeMessage}</p>
        <p className="welcome-luck">
          {student?.department || 'Computer Science & Engineering'} • {student?.semester || 'Active Semester'} • Register No: {student?.registerNumber || 'N/A'}
        </p>
      </div>

      <div className="welcome-stats-overlap">
        {cards.map((card) => {
          const Icon = STAT_ICONS[card.icon] || CheckCircle2;
          return (
            <div key={card.label} className="welcome-stat-card">
              <span className={`welcome-stat-icon ${card.tone || 'indigo'}`}>
                <Icon size={18} />
              </span>
              <div>
                <strong className="welcome-stat-val">{card.value}</strong>
                <span className="welcome-stat-label">{card.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
