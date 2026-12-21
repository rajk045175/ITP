import React, { useState } from 'react';
import { Calendar, History } from 'lucide-react';
import WelcomeBoard from '../WelcomeBoard/WelcomeBoard';
import CoursesListCard from './CoursesListCard';
import TimeSpentCard from './TimeSpentCard';
import QuestionCompletionCard from './QuestionCompletionCard';
import TotalCompletionCard from './TotalCompletionCard';
import TestPerformanceRow from './TestPerformanceRow';
import QuestionTypeTable from './QuestionTypeTable';
import {
  COURSE_OVERVIEW_STATS,
  COURSES_LIST,
  ANALYTICS_BY_PERIOD,
  TOTAL_COMPLETION_DATA,
  TEST_PERFORMANCE_CARDS,
  QUESTION_TYPE_TABLE,
  COURSE_RECENT_ACTIVITY,
} from '../../data/coursesData';
import './CoursesPage.css';

export default function CoursesPage({
  student,
  courseStats = COURSE_OVERVIEW_STATS,
  globalSearch,
  onNotify,
  onOpenCourse,
}) {
  const [dateFilter, setDateFilter] = useState('Last 30 Days');

  const periodAnalytics =
    ANALYTICS_BY_PERIOD[dateFilter] || ANALYTICS_BY_PERIOD['Last 30 Days'];

  return (
    <div className="courses-page-wrap">
      <div className="courses-page-header">
        <div>
          <h1 className="dashboard-heading">Dashboard</h1>
        </div>

        <div className="courses-header-actions">
          <div className="date-filter-wrap">
            <Calendar size={14} className="date-filter-icon" />
            <select
              className="contrib-select date-filter-select"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Analytics Date Filter"
            >
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="All Time">All Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Navy Welcome Banner + Overlapping Stat Cards */}
      <WelcomeBoard student={student} stats={courseStats} />

      {/* Row 1: Courses Table + Time Spent Bubble Chart */}
      <div className="courses-row-top">
        <CoursesListCard
          courses={COURSES_LIST}
          globalSearch={globalSearch}
          onSelectCourse={(course) => onOpenCourse(course.detailId || course.id)}
        />
        <TimeSpentCard data={periodAnalytics.timeSpent} />
      </div>

      {/* Row 2: Question Completion Status + Total Completion Status */}
      <div className="courses-row-mid">
        <QuestionCompletionCard data={periodAnalytics.questionCompletion} />
        <TotalCompletionCard data={TOTAL_COMPLETION_DATA} />
      </div>

      {/* Row 3: Top/Least Performing Test & Topic */}
      <TestPerformanceRow cards={TEST_PERFORMANCE_CARDS} />

      {/* Row 4: Question Type and Difficulty Level Wise Table */}
      <QuestionTypeTable
        rows={QUESTION_TYPE_TABLE}
        onRefresh={() => onNotify('Question type analytics refreshed.')}
      />

      {/* Row 5: Compact Recent Learning Activity */}
      <section className="np-card courses-recent-strip">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <History size={17} />
            </span>
            <h3 className="np-card-title">Recent Learning Activity</h3>
          </div>
        </div>

        <div className="courses-recent-grid">
          {COURSE_RECENT_ACTIVITY.map((act) => (
            <div key={act.id} className="courses-recent-item">
              <div className="courses-recent-copy">
                <p>{act.title}</p>
                <span>{act.time}</span>
              </div>
              <span className="courses-recent-badge">{act.badge}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
