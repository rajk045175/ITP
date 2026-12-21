import React, { useState, useEffect } from 'react';
import { BookOpen, Terminal, Wrench, Code2 } from 'lucide-react';
import MyCoursesPage from './MyCoursesPage';
import ProgrammingFundamentalsPage from '../FirstYear/Fundamentals/ProgrammingFundamentalsPage';
import PracticalExercisesPage from '../FirstYear/PracticalExercises/PracticalExercisesPage';

export default function CoursesHubPage({
  isFirstYear,
  initialSubTab = 'courses',
  courses,
  summary,
  globalSearch,
  filterState,
  onUpdateFilter,
  onOpenCourse,
  firstYearProgress,
  onCompleteTopic,
  onSaveAssessment,
  onSolvePractical,
  onOpenPlayground,
  onNotify,
}) {
  const [subTab, setSubTab] = useState(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  if (!isFirstYear) {
    return (
      <MyCoursesPage
        courses={courses}
        summary={summary}
        globalSearch={globalSearch}
        filterState={filterState}
        onUpdateFilter={onUpdateFilter}
        onOpenCourse={onOpenCourse}
      />
    );
  }

  return (
    <div className="fy-page">
      <div
        className="fy-card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div className="fy-tabs-row" role="tablist" aria-label="Courses Sections">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'courses'}
            className={`fy-tab-btn ${subTab === 'courses' ? 'active' : ''}`}
            onClick={() => setSubTab('courses')}
          >
            <BookOpen size={15} /> My Courses
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'fundamentals'}
            className={`fy-tab-btn ${subTab === 'fundamentals' ? 'active' : ''}`}
            onClick={() => setSubTab('fundamentals')}
          >
            <Terminal size={15} /> Programming Fundamentals
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'exercises'}
            className={`fy-tab-btn ${subTab === 'exercises' ? 'active' : ''}`}
            onClick={() => setSubTab('exercises')}
          >
            <Wrench size={15} /> Practical Exercises
          </button>
        </div>

        <button
          type="button"
          className="fy-btn fy-btn-secondary"
          onClick={onOpenPlayground}
        >
          <Code2 size={15} /> Open Coding Playground (IDE)
        </button>
      </div>

      {subTab === 'courses' && (
        <MyCoursesPage
          courses={courses}
          summary={summary}
          globalSearch={globalSearch}
          filterState={filterState}
          onUpdateFilter={onUpdateFilter}
          onOpenCourse={onOpenCourse}
        />
      )}

      {subTab === 'fundamentals' && (
        <ProgrammingFundamentalsPage
          progress={firstYearProgress}
          onCompleteTopic={onCompleteTopic}
          onSaveAssessment={onSaveAssessment}
          onNotify={onNotify}
        />
      )}

      {subTab === 'exercises' && (
        <PracticalExercisesPage
          solvedExercises={firstYearProgress?.practicalSolved || []}
          onSolveExercise={onSolvePractical}
        />
      )}
    </div>
  );
}
