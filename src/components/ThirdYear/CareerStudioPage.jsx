import React, { useState, useMemo } from 'react';
import {
  Compass,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  FolderGit2,
  Award,
  Briefcase,
  Play,
  ArrowLeft,
  ArrowRight,
  Target,
  Sparkles,
  Code2,
  FileText,
  UserCheck,
  Layers,
  Terminal,
  HelpCircle,
} from 'lucide-react';
import { CAREER_OPTIONS } from '../../data/careerStudioData';
import { getModuleLearningContent } from '../../data/careerCurriculumContent';
import {
  SAMPLE_INTERNSHIPS,
  evaluateInternshipEligibility,
} from '../../data/internshipsData';
import './CareerStudioPage.css';

export default function CareerStudioPage({
  routeCareerId = null,
  student,
  portfolio,
  careerState,
  onSelectCareer,
  onClearCareerView,
  onToggleLesson,
  onCompleteExercise,
  onSaveQuizScore,
  onToggleModuleComplete,
  onToggleCourseComplete,
  onSubmitProject,
  onSubmitCapstone,
  onToggleCertComplete,
  onNavigate,
}) {
  const [pendingCareerId, setPendingCareerId] = useState(null);
  const [isConfirmingCareer, setIsConfirmingCareer] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Module interactive states
  const [exerciseCode, setExerciseCode] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Project interactive states
  const [checkedMilestones, setCheckedMilestones] = useState({});
  const [projectRepoUrl, setProjectRepoUrl] = useState('');

  const activeCareer = useMemo(() => {
    if (!routeCareerId) return null;
    return CAREER_OPTIONS.find((c) => c.id === routeCareerId) || null;
  }, [routeCareerId]);

  const activeCourse = useMemo(() => {
    if (!activeCareer || !selectedCourseId) return null;
    return activeCareer.courses.find((c) => c.id === selectedCourseId) || null;
  }, [activeCareer, selectedCourseId]);

  const activeModule = useMemo(() => {
    if (!activeCourse || !selectedModuleId) return null;
    return activeCourse.modules.find((m) => m.id === selectedModuleId) || null;
  }, [activeCourse, selectedModuleId]);

  const activeProject = useMemo(() => {
    if (!activeCareer || !selectedProjectId) return null;
    const match = activeCareer.courses.find((c) => c.project?.id === selectedProjectId);
    return match ? { project: match.project, course: match } : null;
  }, [activeCareer, selectedProjectId]);

  const completedModuleSet = useMemo(
    () => new Set(careerState.completedModuleIds || []),
    [careerState.completedModuleIds]
  );
  const completedLessonSet = useMemo(
    () => new Set(careerState.completedLessonIds || []),
    [careerState.completedLessonIds]
  );
  const completedExerciseSet = useMemo(
    () => new Set(careerState.completedExerciseIds || []),
    [careerState.completedExerciseIds]
  );
  const completedCourseSet = useMemo(
    () => new Set(careerState.completedCourseIds || []),
    [careerState.completedCourseIds]
  );
  const completedProjectSet = useMemo(
    () => new Set(careerState.completedProjectIds || []),
    [careerState.completedProjectIds]
  );
  const completedCertSet = useMemo(
    () => new Set(careerState.completedCertIds || []),
    [careerState.completedCertIds]
  );

  const metrics = useMemo(() => {
    if (!activeCareer) return null;

    let totalModules = 0;
    let doneModules = 0;
    let totalLessons = 0;
    let doneLessons = 0;
    let totalExercises = 0;
    let doneExercises = 0;
    let doneCourses = 0;
    let doneProjects = 0;

    const acquiredSkills = new Set();

    activeCareer.courses.forEach((course) => {
      const modCount = course.modules.length;
      totalModules += modCount;
      let courseDoneMods = 0;

      course.modules.forEach((mod) => {
        if (completedModuleSet.has(mod.id)) {
          doneModules += 1;
          courseDoneMods += 1;
        }
        const content = getModuleLearningContent(mod.title, course.title, activeCareer.title);
        totalLessons += content.lessons.length;
        content.lessons.forEach((les) => {
          if (completedLessonSet.has(`${mod.id}:${les.id}`)) doneLessons += 1;
        });
        totalExercises += 1;
        if (completedExerciseSet.has(mod.id)) doneExercises += 1;
      });

      if (completedCourseSet.has(course.id) || (modCount > 0 && courseDoneMods === modCount)) {
        doneCourses += 1;
        course.skillsGained.forEach((sk) => acquiredSkills.add(sk));
      }

      if (course.project && completedProjectSet.has(course.project.id)) {
        doneProjects += 1;
      }
    });

    const totalCourses = activeCareer.courses.length;
    const totalProjects = activeCareer.courses.length;
    const totalCerts = activeCareer.recommendedCertifications.length;
    const doneCerts = activeCareer.recommendedCertifications.filter((c) =>
      completedCertSet.has(c.id)
    ).length;
    const capstoneDone = (careerState.completedCapstoneIds || []).includes(
      activeCareer.capstone.id
    );

    const quizScoreValues = Object.entries(careerState.quizScores || {})
      .filter(([modId]) =>
        activeCareer.courses.some((c) => c.modules.some((m) => m.id === modId))
      )
      .map(([, score]) => score);
    const avgQuizScore = quizScoreValues.length
      ? Math.round(quizScoreValues.reduce((a, b) => a + b, 0) / quizScoreValues.length)
      : 0;

    const totalActivities = totalModules + totalExercises + totalProjects + totalCerts + 1;
    const doneActivities =
      doneModules + doneExercises + doneProjects + doneCerts + (capstoneDone ? 1 : 0);
    const overallPct = Math.round((doneActivities / Math.max(1, totalActivities)) * 100);

    return {
      totalCourses,
      doneCourses,
      totalModules,
      doneModules,
      totalLessons,
      doneLessons,
      totalExercises,
      doneExercises,
      avgQuizScore,
      totalProjects,
      doneProjects,
      totalCerts,
      doneCerts,
      capstoneDone,
      acquiredSkillsCount: acquiredSkills.size,
      overallPct,
    };
  }, [
    activeCareer,
    completedModuleSet,
    completedLessonSet,
    completedExerciseSet,
    completedCourseSet,
    completedProjectSet,
    completedCertSet,
    careerState.completedCapstoneIds,
    careerState.quizScores,
  ]);

  const careerInternships = useMemo(() => {
    if (!activeCareer) return [];
    const keywords = activeCareer.internshipKeywords.map((k) => k.toLowerCase());
    return SAMPLE_INTERNSHIPS.filter((intern) => {
      const hay = [intern.role, intern.description, ...intern.requiredSkills]
        .join(' ')
        .toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    })
      .slice(0, 4)
      .map((intern) => ({
        ...intern,
        eligibility: evaluateInternshipEligibility(intern, student, portfolio),
      }));
  }, [activeCareer, student, portfolio]);

  function openCourse(courseId) {
    setSelectedCourseId(courseId);
    setSelectedModuleId(null);
    setSelectedProjectId(null);
  }

  function openModule(course, mod) {
    const content = getModuleLearningContent(mod.title, course.title, activeCareer.title);
    setSelectedCourseId(course.id);
    setSelectedModuleId(mod.id);
    setSelectedProjectId(null);
    setExerciseCode(content.exercise.starterCode || '');
    setQuizAnswers({});
    setQuizSubmitted(false);
  }

  function openProject(projectId) {
    setSelectedProjectId(projectId);
    setSelectedModuleId(null);
    setProjectRepoUrl('');
  }

  function handleResumeLastLesson() {
    if (!activeCareer) return;
    const last = careerState.lastActiveLesson;
    if (last?.careerId === activeCareer.id) {
      const c = activeCareer.courses.find((x) => x.id === last.courseId);
      const m = c?.modules.find((x) => x.id === last.moduleId);
      if (c && m) {
        openModule(c, m);
        return;
      }
    }
    const firstCourse = activeCareer.courses[0];
    if (firstCourse?.modules[0]) {
      openModule(firstCourse, firstCourse.modules[0]);
    }
  }

  // =========================================================
  // VIEW 1: EXPLICIT CAREER SELECTION & CONFIRMATION SCREEN
  // =========================================================
  if (!activeCareer) {
    const pendingCareer =
      CAREER_OPTIONS.find((c) => c.id === pendingCareerId) || null;

    if (isConfirmingCareer && pendingCareer) {
      const totalMods = pendingCareer.courses.reduce(
        (s, c) => s + c.modules.length,
        0
      );
      return (
        <div className="cs-page cs-confirm-page">
          <div className="cs-nav-row">
            <button
              type="button"
              className="cs-back-btn"
              onClick={() => setIsConfirmingCareer(false)}
            >
              <ArrowLeft size={16} />
              <span>Back to Career Selection</span>
            </button>
          </div>

          <section className="np-card cs-confirm-card" aria-label="Confirm Career Selection">
            <span className="cs-landing-kicker dark">
              <CheckCircle2 size={14} /> Confirm Your Career Goal
            </span>
            <h1 className="cs-confirm-title">{pendingCareer.title}</h1>
            <p className="cs-confirm-desc">{pendingCareer.tagline}</p>

            <div className="cs-confirm-stats">
              <div className="cs-confirm-stat">
                <span>Learning Duration</span>
                <strong>{pendingCareer.estimatedDuration}</strong>
              </div>
              <div className="cs-confirm-stat">
                <span>Structured Courses</span>
                <strong>{pendingCareer.courses.length} Courses</strong>
              </div>
              <div className="cs-confirm-stat">
                <span>Detailed Modules</span>
                <strong>{totalMods} Modules</strong>
              </div>
              <div className="cs-confirm-stat">
                <span>Projects &amp; Capstone</span>
                <strong>{pendingCareer.courses.length} Projects + 1 Capstone</strong>
              </div>
            </div>

            <div className="cs-confirm-block">
              <h3>Required Skills You Will Acquire</h3>
              <div className="cs-landing-skills">
                {pendingCareer.coreSkills.map((sk) => (
                  <span key={sk}>{sk}</span>
                ))}
              </div>
            </div>

            <div className="cs-confirm-block">
              <h3>Training Overview</h3>
              <ul className="cs-confirm-overview-list">
                {pendingCareer.courses.map((c, idx) => (
                  <li key={c.id}>
                    <strong>Course {idx + 1}: {c.title}</strong> ({c.modules.length} modules • {c.duration}) → Linked Project: <em>{c.project?.title}</em>
                  </li>
                ))}
                <li>
                  <strong>Final Capstone:</strong> {pendingCareer.capstone.title}
                </li>
              </ul>
            </div>

            <div className="cs-confirm-actions">
              <button
                type="button"
                className="cs-btn-secondary"
                onClick={() => setIsConfirmingCareer(false)}
              >
                <ArrowLeft size={15} />
                <span>Change Selection</span>
              </button>
              <button
                type="button"
                className="cs-btn-primary cs-start-journey-btn"
                onClick={() => {
                  setIsConfirmingCareer(false);
                  setSelectedCourseId(null);
                  setSelectedModuleId(null);
                  setSelectedProjectId(null);
                  onSelectCareer(pendingCareer.id);
                }}
              >
                <Play size={15} />
                <span>Start My Career Journey</span>
              </button>
            </div>
          </section>
        </div>
      );
    }

    return (
      <div className="cs-page cs-landing">
        <section className="cs-landing-hero">
          <span className="cs-landing-kicker">
            <Compass size={14} /> Third-Year Career Studio • Training Platform
          </span>
          <h1 className="cs-landing-title">What Do You Want to Become?</h1>
          <p className="cs-landing-desc">
            Choose your career goal and CraffixLMS will create a personalized learning journey for you.
          </p>
        </section>

        {pendingCareer && (
          <div className="np-card cs-selection-bar" role="region" aria-label="Selected Career Bar">
            <div className="cs-selection-bar-left">
              <CheckCircle2 size={20} className="cs-selection-check" />
              <div>
                <span className="cs-selection-label">Selected Career Goal</span>
                <strong className="cs-selection-name">{pendingCareer.title}</strong>
              </div>
            </div>
            <button
              type="button"
              className="cs-btn-primary"
              onClick={() => setIsConfirmingCareer(true)}
            >
              <span>Continue</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}

        <section className="cs-landing-grid" aria-label="Career Domains">
          {CAREER_OPTIONS.map((career) => {
            const totalMods = career.courses.reduce((s, c) => s + c.modules.length, 0);
            const doneMods = career.courses.reduce(
              (s, c) => s + c.modules.filter((m) => completedModuleSet.has(m.id)).length,
              0
            );
            const isSelected = pendingCareerId === career.id;

            return (
              <article
                key={career.id}
                className={`np-card cs-landing-card ${isSelected ? 'selected' : ''}`}
              >
                <div className="cs-landing-card-top">
                  <span className="cs-landing-duration">{career.estimatedDuration}</span>
                  <div className="cs-landing-card-badges">
                    {doneMods > 0 && (
                      <span className="cs-landing-saved">
                        {doneMods}/{totalMods} modules done
                      </span>
                    )}
                    {isSelected && (
                      <span className="cs-selected-pill">
                        <CheckCircle2 size={13} /> Selected
                      </span>
                    )}
                  </div>
                </div>

                <h2>{career.title}</h2>
                <p className="cs-landing-card-desc">{career.tagline}</p>

                <div className="cs-landing-skills-wrap">
                  <span className="cs-landing-skills-label">Required Skills</span>
                  <div className="cs-landing-skills">
                    {career.coreSkills.map((sk) => (
                      <span key={sk}>{sk}</span>
                    ))}
                  </div>
                </div>

                <div className="cs-landing-skills-wrap">
                  <span className="cs-landing-skills-label">Technologies Used</span>
                  <div className="cs-landing-techs">
                    {(career.technologies || []).slice(0, 6).map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>

                <div className="cs-landing-card-footer">
                  <span className="cs-landing-count">
                    {career.courses.length} Courses • {totalMods} Modules
                  </span>
                  <button
                    type="button"
                    className={`cs-select-career-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => setPendingCareerId(career.id)}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 size={15} />
                        <span>Selected</span>
                      </>
                    ) : (
                      <span>Select This Career</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  // =========================================================
  // VIEW 4: MODULE LEARNING INTERFACE
  // =========================================================
  if (activeCourse && activeModule) {
    const content = getModuleLearningContent(
      activeModule.title,
      activeCourse.title,
      activeCareer.title
    );
    const modDone = completedModuleSet.has(activeModule.id);
    const exerciseDone = completedExerciseSet.has(activeModule.id);
    const savedQuizScore = careerState.quizScores?.[activeModule.id];

    const quizCorrectCount = content.quiz.filter(
      (q, idx) => quizAnswers[idx] === q.correctIndex
    ).length;
    const computedScore = Math.round(
      (quizCorrectCount / Math.max(1, content.quiz.length)) * 100
    );

    return (
      <div className="cs-page">
        <div className="cs-nav-row">
          <button
            type="button"
            className="cs-back-btn"
            onClick={() => setSelectedModuleId(null)}
          >
            <ArrowLeft size={16} />
            <span>Back to {activeCourse.title}</span>
          </button>

          <nav className="cs-breadcrumbs" aria-label="Breadcrumb">
            <button type="button" onClick={onClearCareerView}>
              Career Studio
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => {
                setSelectedCourseId(null);
                setSelectedModuleId(null);
              }}
            >
              {activeCareer.shortTitle}
            </button>
            <span>/</span>
            <button type="button" onClick={() => setSelectedModuleId(null)}>
              {activeCourse.title}
            </button>
            <span>/</span>
            <strong>{activeModule.title}</strong>
          </nav>
        </div>

        <header className="cs-module-hero">
          <div className="cs-module-hero-top">
            <span className="cs-hero-kicker">{activeCourse.title}</span>
            <button
              type="button"
              className={`cs-btn-status ${modDone ? 'completed' : ''}`}
              onClick={() => onToggleModuleComplete(activeCourse, activeModule)}
            >
              {modDone ? (
                <>
                  <CheckCircle2 size={14} /> Module Completed
                </>
              ) : (
                <>
                  <Circle size={14} /> Mark Module Complete
                </>
              )}
            </button>
          </div>
          <h1>{activeModule.title}</h1>
          <div className="cs-module-objectives">
            <strong>Learning Objectives:</strong>
            <ul>
              {content.objectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
        </header>

        {/* Step-by-Step Lessons & Code Demonstrations */}
        <section className="np-card cs-learn-section">
          <h2>
            <BookOpen size={17} /> Step-by-Step Lessons &amp; Examples
          </h2>
          <div className="cs-lessons-list">
            {content.lessons.map((lesson) => {
              const lessonKey = `${activeModule.id}:${lesson.id}`;
              const isRead = completedLessonSet.has(lessonKey);
              return (
                <article key={lesson.id} className="cs-lesson-card">
                  <div className="cs-lesson-head">
                    <h3>{lesson.title}</h3>
                    <button
                      type="button"
                      className={`cs-btn-status ${isRead ? 'completed' : ''}`}
                      onClick={() =>
                        onToggleLesson(
                          activeCareer.id,
                          activeCourse.id,
                          activeModule.id,
                          lesson.id
                        )
                      }
                    >
                      {isRead ? (
                        <>
                          <CheckCircle2 size={13} /> Lesson Completed
                        </>
                      ) : (
                        <>
                          <Circle size={13} /> Mark Lesson Read
                        </>
                      )}
                    </button>
                  </div>
                  <p>{lesson.explanation}</p>
                  {lesson.code && (
                    <pre className="cs-code-block">
                      <code>{lesson.code}</code>
                    </pre>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Hands-On Practical Exercise */}
        <section className="np-card cs-learn-section">
          <div className="cs-section-head-inline">
            <h2>
              <Terminal size={17} /> Practical Exercise: {content.exercise.title}
            </h2>
            {exerciseDone && (
              <span className="cs-landing-saved">Exercise Completed</span>
            )}
          </div>
          <p className="cs-exercise-prompt">{content.exercise.prompt}</p>
          <textarea
            rows={5}
            className="cs-exercise-editor"
            value={exerciseCode}
            onChange={(e) => setExerciseCode(e.target.value)}
            aria-label="Practice code editor"
          />
          <div className="cs-exercise-footer">
            <span className="cs-expected-out">
              <strong>Expected Output:</strong> {content.exercise.expectedOutput}
            </span>
            <div className="cs-action-group">
              <button
                type="button"
                className="cs-btn-secondary"
                onClick={() => onNavigate?.('/ide')}
              >
                <Code2 size={14} /> Open in Coding Arena
              </button>
              <button
                type="button"
                className="cs-btn-primary"
                onClick={() => onCompleteExercise(activeCourse, activeModule)}
              >
                <CheckCircle2 size={14} />
                <span>{exerciseDone ? 'Exercise Completed' : 'Complete Exercise'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Mini Assessment / Module Quiz */}
        <section className="np-card cs-learn-section">
          <div className="cs-section-head-inline">
            <h2>
              <HelpCircle size={17} /> Module Quiz
            </h2>
            {typeof savedQuizScore === 'number' && (
              <span className="cs-landing-duration">Best Score: {savedQuizScore}%</span>
            )}
          </div>

          <div className="cs-quiz-list">
            {content.quiz.map((q, qIdx) => (
              <div key={q.question} className="cs-quiz-item">
                <p>
                  <strong>Q{qIdx + 1}:</strong> {q.question}
                </p>
                <div className="cs-quiz-options">
                  {q.options.map((opt, oIdx) => {
                    const checked = quizAnswers[qIdx] === oIdx;
                    return (
                      <label
                        key={opt}
                        className={`cs-quiz-opt ${checked ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`quiz-${activeModule.id}-${qIdx}`}
                          checked={checked}
                          onChange={() =>
                            setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                          }
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="cs-quiz-footer">
            {quizSubmitted && (
              <span className="cs-quiz-result">
                Score: <strong>{computedScore}%</strong> ({quizCorrectCount}/
                {content.quiz.length} correct)
              </span>
            )}
            <button
              type="button"
              className="cs-btn-primary"
              onClick={() => {
                setQuizSubmitted(true);
                onSaveQuizScore(activeCourse, activeModule, computedScore);
              }}
            >
              Submit Quiz
            </button>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================
  // VIEW 5: COURSE-LINKED PROJECT WORKSPACE
  // =========================================================
  if (activeProject) {
    const { project, course } = activeProject;
    const isSubmitted = completedProjectSet.has(project.id);

    return (
      <div className="cs-page">
        <div className="cs-nav-row">
          <button
            type="button"
            className="cs-back-btn"
            onClick={() => setSelectedProjectId(null)}
          >
            <ArrowLeft size={16} />
            <span>Back to {activeCareer.shortTitle} Roadmap</span>
          </button>

          <nav className="cs-breadcrumbs" aria-label="Breadcrumb">
            <button type="button" onClick={onClearCareerView}>
              Career Studio
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => {
                setSelectedProjectId(null);
                setSelectedCourseId(null);
              }}
            >
              {activeCareer.shortTitle}
            </button>
            <span>/</span>
            <strong>{project.title}</strong>
          </nav>
        </div>

        <header className="cs-hero-card">
          <div className="cs-hero-left">
            <span className="cs-hero-kicker">
              Course-Linked Project • {course.title}
            </span>
            <h1>{project.title}</h1>
            <p>{project.problemStatement}</p>
            <div className="cs-hero-skills">
              {project.requiredTechnologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
          <div className="cs-readiness-box">
            <div className="cs-readiness-head">
              <span>Difficulty</span>
              <strong>{project.difficulty}</strong>
            </div>
            <div className="cs-readiness-sub">
              Status: <strong>{isSubmitted ? 'Submitted to Portfolio' : 'In Progress'}</strong>
            </div>
          </div>
        </header>

        <div className="cs-bottom-grid">
          <section className="np-card cs-panel">
            <h2>Project Objectives &amp; Prerequisites</h2>
            <p className="cs-node-desc">
              <strong>Why it matters:</strong> {project.relevance}
            </p>
            <div>
              <strong>Objectives:</strong>
              <ul className="cs-bullet-list">
                {project.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
            <div>
              <strong>Prerequisite Modules:</strong>
              <ul className="cs-bullet-list">
                {project.prerequisiteModules.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="np-card cs-panel">
            <h2>Implementation Steps &amp; Expected Output</h2>
            <ol className="cs-num-list">
              {project.implementationSteps.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
            <div className="cs-expand-box">
              <strong>Expected Output:</strong> {project.expectedOutput}
            </div>
          </section>

          <section className="np-card cs-panel cs-panel-span">
            <h2>Milestones &amp; Project Submission</h2>
            <div className="cs-milestones-list">
              {(project.milestones || []).map((ms, idx) => {
                const key = `${project.id}-${idx}`;
                return (
                  <label key={key} className="cs-milestone-item">
                    <input
                      type="checkbox"
                      checked={Boolean(checkedMilestones[key]) || isSubmitted}
                      onChange={() =>
                        setCheckedMilestones((p) => ({ ...p, [key]: !p[key] }))
                      }
                    />
                    <span>{ms}</span>
                  </label>
                );
              })}
            </div>

            <div className="cs-submit-row">
              <input
                type="url"
                className="cs-repo-input"
                placeholder="GitHub repository or demo URL (optional)"
                value={projectRepoUrl}
                onChange={(e) => setProjectRepoUrl(e.target.value)}
              />
              <button
                type="button"
                className={`cs-btn-primary`}
                onClick={() => onSubmitProject(project, projectRepoUrl)}
              >
                <Sparkles size={15} />
                <span>
                  {isSubmitted ? 'Update Portfolio Submission' : 'Submit Project to Portfolio'}
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW 3: COURSE SYLLABUS & MODULES VIEW
  // =========================================================
  if (activeCourse) {
    const doneMods = activeCourse.modules.filter((m) =>
      completedModuleSet.has(m.id)
    ).length;
    const coursePct = Math.round(
      (doneMods / Math.max(1, activeCourse.modules.length)) * 100
    );

    return (
      <div className="cs-page">
        <div className="cs-nav-row">
          <button
            type="button"
            className="cs-back-btn"
            onClick={() => setSelectedCourseId(null)}
          >
            <ArrowLeft size={16} />
            <span>Back to {activeCareer.shortTitle} Roadmap</span>
          </button>

          <nav className="cs-breadcrumbs" aria-label="Breadcrumb">
            <button type="button" onClick={onClearCareerView}>
              Career Studio
            </button>
            <span>/</span>
            <button type="button" onClick={() => setSelectedCourseId(null)}>
              {activeCareer.shortTitle}
            </button>
            <span>/</span>
            <strong>{activeCourse.title}</strong>
          </nav>
        </div>

        <header className="cs-hero-card">
          <div className="cs-hero-left">
            <span className="cs-hero-kicker">{activeCourse.sourceType}</span>
            <h1>{activeCourse.title}</h1>
            <p>{activeCourse.description}</p>
            <div className="cs-hero-skills">
              {activeCourse.skillsGained.map((sk) => (
                <span key={sk}>{sk}</span>
              ))}
            </div>
          </div>

          <div className="cs-readiness-box">
            <div className="cs-readiness-head">
              <span>Course Progress</span>
              <strong>{coursePct}%</strong>
            </div>
            <div className="cs-readiness-bar">
              <div style={{ width: `${coursePct}%` }} />
            </div>
            <div className="cs-readiness-sub">
              {doneMods}/{activeCourse.modules.length} modules completed • {activeCourse.duration}
            </div>
            {activeCourse.internalRoute && (
              <button
                type="button"
                className="cs-resume-btn"
                onClick={() => onNavigate?.(activeCourse.internalRoute)}
              >
                <BookOpen size={14} /> Open Linked CraffixLMS Course
              </button>
            )}
          </div>
        </header>

        <section className="np-card cs-learn-section">
          <h2>
            <Layers size={17} /> Course Modules ({activeCourse.modules.length})
          </h2>
          <div className="cs-syllabus-grid">
            {activeCourse.modules.map((mod, idx) => {
              const isDone = completedModuleSet.has(mod.id);
              const exDone = completedExerciseSet.has(mod.id);
              const qScore = careerState.quizScores?.[mod.id];
              return (
                <div key={mod.id} className={`cs-syllabus-card ${isDone ? 'done' : ''}`}>
                  <div className="cs-syllabus-top">
                    <span className="cs-mod-badge">Module {idx + 1}</span>
                    {isDone && (
                      <span className="cs-landing-saved">Completed</span>
                    )}
                  </div>
                  <h3>{mod.title}</h3>
                  <div className="cs-syllabus-meta">
                    <span>{exDone ? 'Exercise Done' : 'Exercise Pending'}</span>
                    <span>•</span>
                    <span>{typeof qScore === 'number' ? `Quiz: ${qScore}%` : 'Quiz Pending'}</span>
                  </div>
                  <button
                    type="button"
                    className="cs-btn-primary"
                    onClick={() => openModule(activeCourse, mod)}
                  >
                    <Play size={14} />
                    <span>{isDone ? 'Review Module' : 'Start Module'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {activeCourse.project && (
          <section className="np-card cs-learn-section">
            <div className="cs-section-head-inline">
              <h2>
                <FolderGit2 size={17} /> Course-Linked Project: {activeCourse.project.title}
              </h2>
              <button
                type="button"
                className="cs-btn-primary"
                onClick={() => openProject(activeCourse.project.id)}
              >
                <span>Open Project Workspace</span>
                <ArrowRight size={14} />
              </button>
            </div>
            <p className="cs-node-desc">{activeCourse.project.problemStatement}</p>
          </section>
        )}
      </div>
    );
  }

  // =========================================================
  // VIEW 2: CAREER TRAINING DASHBOARD (SELECTED CAREER)
  // =========================================================
  return (
    <div className="cs-page">
      <div className="cs-nav-row">
        <button type="button" className="cs-back-btn" onClick={onClearCareerView}>
          <ArrowLeft size={16} />
          <span>Back to Career Selection</span>
        </button>

        <nav className="cs-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onClearCareerView}>
            Career Studio
          </button>
          <span>/</span>
          <strong>{activeCareer.title}</strong>
        </nav>
      </div>

      {/* Career Overview + Overall Progress */}
      <section className="cs-hero-card">
        <div className="cs-hero-left">
          <span className="cs-hero-kicker">Career Training Programme</span>
          <h1>{activeCareer.title}</h1>
          <p>{activeCareer.tagline}</p>
          <div className="cs-hero-skills">
            {activeCareer.coreSkills.map((sk) => (
              <span key={sk}>{sk}</span>
            ))}
          </div>
        </div>

        <div className="cs-readiness-box">
          <div className="cs-readiness-head">
            <span>Overall Career Progress</span>
            <strong>{metrics.overallPct}%</strong>
          </div>
          <div className="cs-readiness-bar">
            <div style={{ width: `${metrics.overallPct}%` }} />
          </div>
          <div className="cs-readiness-sub">
            {metrics.doneModules}/{metrics.totalModules} modules • {metrics.doneExercises}/
            {metrics.totalExercises} exercises • Avg Quiz: {metrics.avgQuizScore}%
          </div>
          <button
            type="button"
            className="cs-resume-btn"
            onClick={handleResumeLastLesson}
          >
            <Play size={14} />
            <span>Resume Training</span>
          </button>
        </div>
      </section>

      {/* Career Progress Tracker */}
      <div className="cs-metrics-grid">
        <div className="cs-metric-card">
          <span>Courses Completed</span>
          <strong>
            {metrics.doneCourses} / {metrics.totalCourses}
          </strong>
          <small>
            {metrics.doneModules}/{metrics.totalModules} modules completed
          </small>
        </div>
        <div className="cs-metric-card">
          <span>Lessons &amp; Exercises</span>
          <strong>
            {metrics.doneLessons} / {metrics.totalLessons}
          </strong>
          <small>
            {metrics.doneExercises}/{metrics.totalExercises} exercises done
          </small>
        </div>
        <div className="cs-metric-card">
          <span>Projects Submitted</span>
          <strong>
            {metrics.doneProjects} / {metrics.totalProjects}
          </strong>
          <small>Auto-synced to Portfolio</small>
        </div>
        <div className="cs-metric-card">
          <span>Skills &amp; Certifications</span>
          <strong>{metrics.acquiredSkillsCount} Skills</strong>
          <small>
            {metrics.doneCerts}/{metrics.totalCerts} certs earned
          </small>
        </div>
      </div>

      {/* Course-wise Training Curriculum + Linked Projects */}
      <section className="cs-timeline-section" aria-label="Complete Training Curriculum">
        <div className="cs-section-title-row">
          <h2>
            <Target size={18} /> Complete Training Curriculum &amp; Linked Projects
          </h2>
          <span>Open any course to study its modules, exercises, and quizzes, then build its linked project.</span>
        </div>

        <div className="cs-timeline">
          {activeCareer.courses.map((course, index) => {
            const doneMods = course.modules.filter((m) =>
              completedModuleSet.has(m.id)
            ).length;
            const courseDone =
              completedCourseSet.has(course.id) ||
              (course.modules.length > 0 && doneMods === course.modules.length);
            const proj = course.project;
            const projDone = proj && completedProjectSet.has(proj.id);

            return (
              <div key={course.id} className="cs-timeline-step">
                <div className="cs-step-rail">
                  <div
                    className={`cs-step-node ${
                      courseDone && projDone ? 'done' : doneMods > 0 ? 'partial' : ''
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="cs-step-line" />
                </div>

                <div className="cs-step-pair">
                  {/* Course Card */}
                  <div className={`np-card cs-node-card ${courseDone ? 'done' : ''}`}>
                    <div className="cs-node-top">
                      <div className="cs-node-badges">
                        <span className="cs-type-badge course">
                          <BookOpen size={12} /> Course {index + 1}
                        </span>
                        <span
                          className={`cs-source-badge ${
                            course.sourceType === 'Recommended External Resource'
                              ? 'external'
                              : 'internal'
                          }`}
                        >
                          {course.sourceType}
                        </span>
                      </div>
                      <span className="cs-duration-tag">
                        <Clock size={12} /> {course.duration}
                      </span>
                    </div>

                    <h3>{course.title}</h3>
                    <p className="cs-node-desc">{course.description}</p>

                    <div className="cs-node-topics">
                      {course.modules.slice(0, 5).map((m) => (
                        <span key={m.id}>{m.title}</span>
                      ))}
                      {course.modules.length > 5 && (
                        <span>+{course.modules.length - 5} more modules</span>
                      )}
                    </div>

                    <div className="cs-node-actions">
                      <span className="cs-duration-tag">
                        {doneMods}/{course.modules.length} modules completed
                      </span>
                      <div className="cs-action-group">
                        <button
                          type="button"
                          className="cs-btn-primary"
                          onClick={() => openCourse(course.id)}
                        >
                          <Play size={13} /> Open Course ({course.modules.length} Modules)
                        </button>
                        <button
                          type="button"
                          className={`cs-btn-status ${courseDone ? 'completed' : ''}`}
                          onClick={() => onToggleCourseComplete(course)}
                        >
                          {courseDone ? 'Completed' : 'Mark Complete'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Connector */}
                  <div className="cs-pair-connector" aria-hidden="true">
                    <ArrowRight size={16} />
                    <span>Linked Project</span>
                  </div>

                  {/* Linked Project Card */}
                  {proj && (
                    <div className={`np-card cs-node-card project ${projDone ? 'done' : ''}`}>
                      <div className="cs-node-top">
                        <div className="cs-node-badges">
                          <span className="cs-type-badge project">
                            <FolderGit2 size={12} /> Course Project
                          </span>
                          <span className="cs-diff-badge">{proj.difficulty}</span>
                        </div>
                      </div>

                      <h3>{proj.title}</h3>
                      <p className="cs-node-desc">{proj.problemStatement}</p>

                      <div className="cs-node-topics">
                        {proj.requiredTechnologies.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>

                      <div className="cs-node-actions">
                        <span className="cs-duration-tag">
                          {proj.milestones?.length || 3} milestones
                        </span>
                        <button
                          type="button"
                          className={`cs-btn-primary`}
                          onClick={() => openProject(proj.id)}
                        >
                          <span>{projDone ? 'Submitted • View' : 'Open Project'}</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Final Capstone */}
          <div className="cs-timeline-step">
            <div className="cs-step-rail">
              <div className={`cs-step-node capstone ${metrics.capstoneDone ? 'done' : ''}`}>
                <Award size={15} />
              </div>
            </div>

            <div className={`np-card cs-capstone-card ${metrics.capstoneDone ? 'done' : ''}`}>
              <div className="cs-node-top">
                <span className="cs-type-badge capstone">Final Capstone Project</span>
                <button
                  type="button"
                  className={`cs-btn-status ${metrics.capstoneDone ? 'completed' : ''}`}
                  onClick={() => onSubmitCapstone(activeCareer.capstone)}
                >
                  {metrics.capstoneDone ? (
                    <>
                      <CheckCircle2 size={14} /> Capstone Submitted to Portfolio
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} /> Submit Capstone Project
                    </>
                  )}
                </button>
              </div>
              <h3>{activeCareer.capstone.title}</h3>
              <p className="cs-node-desc">{activeCareer.capstone.problemStatement}</p>
              <div className="cs-node-topics">
                {activeCareer.capstone.requiredTechnologies.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Preparation Panels */}
      <div className="cs-bottom-grid">
        <section className="np-card cs-panel">
          <div className="cs-panel-head">
            <h2>
              <Award size={17} /> Recommended Certifications
            </h2>
            <button
              type="button"
              className="cs-link-btn"
              onClick={() => onNavigate?.('/profile')}
            >
              View in Portfolio
            </button>
          </div>
          <div className="cs-panel-list">
            {activeCareer.recommendedCertifications.map((cert) => {
              const earned = completedCertSet.has(cert.id);
              return (
                <div key={cert.id} className="cs-panel-item">
                  <div>
                    <strong>{cert.title}</strong>
                    <span>{cert.issuer}</span>
                  </div>
                  <button
                    type="button"
                    className={`cs-btn-status ${earned ? 'completed' : ''}`}
                    onClick={() => onToggleCertComplete(cert)}
                  >
                    {earned ? 'Earned' : 'Mark Earned'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="np-card cs-panel">
          <div className="cs-panel-head">
            <h2>
              <Code2 size={17} /> Assessments, Resume &amp; Placement Prep
            </h2>
          </div>
          <div className="cs-panel-list">
            {activeCareer.assessments.map((as) => (
              <div key={as.id} className="cs-panel-item">
                <div>
                  <strong>{as.title}</strong>
                  <span>{as.type}</span>
                </div>
                <button
                  type="button"
                  className="cs-btn-secondary"
                  onClick={() => onNavigate?.(as.route)}
                >
                  Open <ArrowRight size={13} />
                </button>
              </div>
            ))}
            <div className="cs-panel-item">
              <div>
                <strong>Portfolio &amp; Resume Builder</strong>
                <span>
                  {portfolio?.resumeFile?.name
                    ? `Resume ready: ${portfolio.resumeFile.name}`
                    : 'Upload resume in View Profile & Portfolio'}
                </span>
              </div>
              <button
                type="button"
                className="cs-btn-secondary"
                onClick={() => onNavigate?.('/profile')}
              >
                <FileText size={13} /> Portfolio
              </button>
            </div>
            <div className="cs-panel-item">
              <div>
                <strong>Company Specific Tests</strong>
                <span>Prepare for technical &amp; aptitude rounds</span>
              </div>
              <button
                type="button"
                className="cs-btn-secondary"
                onClick={() => onNavigate?.('/tests')}
              >
                <UserCheck size={13} /> Practice
              </button>
            </div>
          </div>
        </section>

        <section className="np-card cs-panel cs-panel-span">
          <div className="cs-panel-head">
            <h2>
              <Briefcase size={17} /> Internship Preparation ({activeCareer.shortTitle})
            </h2>
            <button
              type="button"
              className="cs-link-btn"
              onClick={() => onNavigate?.('/profile')}
            >
              All Opportunities in Portfolio
            </button>
          </div>
          <div className="cs-intern-grid">
            {careerInternships.map((intern) => (
              <div key={intern.id} className="cs-intern-card">
                <div className="cs-intern-top">
                  <strong>
                    {intern.company} — {intern.role}
                  </strong>
                  <span
                    className={`cs-elig-pill ${
                      intern.eligibility.eligible ? 'eligible' : 'ineligible'
                    }`}
                  >
                    {intern.eligibility.eligible ? 'Eligible' : 'Not Eligible'}
                  </span>
                </div>
                <span className="cs-intern-sub">
                  {intern.duration} • Deadline: {intern.deadline} • Sample Demo
                </span>
                <button
                  type="button"
                  className="cs-btn-secondary"
                  onClick={() => onNavigate?.(`/internships/${intern.id}`)}
                >
                  View Details <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
