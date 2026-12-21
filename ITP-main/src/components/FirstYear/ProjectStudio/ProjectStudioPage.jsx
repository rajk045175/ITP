import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Lock,
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Award,
  Clock,
} from 'lucide-react';
import {
  PROJECT_STAGES,
  PROJECT_STUDIO_CATALOG,
} from '../../../data/projectStudioData';
import './ProjectStudioPage.css';

export default function ProjectStudioPage({
  progress,
  onUpdateProjectState,
  onNotify,
}) {
  const [selectedProjId, setSelectedProjId] = useState(PROJECT_STUDIO_CATALOG[0].id);
  const project =
    PROJECT_STUDIO_CATALOG.find((p) => p.id === selectedProjId) ||
    PROJECT_STUDIO_CATALOG[0];

  const projState = progress?.projectStudio?.[project.id] || {
    stage: 0,
    completedModules: [],
    submitted: false,
    codeByModule: {},
  };

  const [activeStage, setActiveStage] = useState(projState.stage || 0);
  const [activeModIdx, setActiveModIdx] = useState(0);
  const [codeDraft, setCodeDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [checkpointMsg, setCheckpointMsg] = useState(null);
  const [testChecked, setTestChecked] = useState(false);

  const activeModule = project.modules[activeModIdx] || project.modules[0];

  useEffect(() => {
    setActiveStage(projState.stage || 0);
    setActiveModIdx(0);
    setCheckpointMsg(null);
    setShowHint(false);
  }, [project.id]);

  useEffect(() => {
    if (activeModule) {
      setCodeDraft(
        projState.codeByModule?.[activeModule.id] ?? activeModule.starterCode
      );
      setCheckpointMsg(null);
      setShowHint(false);
    }
  }, [activeModule?.id, project.id]);

  const completedMods = projState.completedModules || [];
  const allModulesDone = completedMods.length >= project.modules.length;
  const pct = Math.round((completedMods.length / project.modules.length) * 100);

  function goToStage(nextStage) {
    setActiveStage(nextStage);
    onUpdateProjectState(project.id, {
      ...projState,
      stage: nextStage,
    });
  }

  function handleValidateModule() {
    const missing = (activeModule.requiredTokens || []).filter(
      (tok) => !codeDraft.toLowerCase().includes(tok.toLowerCase())
    );

    if (missing.length > 0) {
      setCheckpointMsg({
        ok: false,
        text: `Validation checkpoint failed. Your implementation is missing: ${missing.join(', ')}`,
      });
      return;
    }

    const updatedMods = completedMods.includes(activeModule.id)
      ? completedMods
      : [...completedMods, activeModule.id];

    onUpdateProjectState(project.id, {
      ...projState,
      stage: activeStage,
      completedModules: updatedMods,
      codeByModule: {
        ...(projState.codeByModule || {}),
        [activeModule.id]: codeDraft,
      },
    });

    setCheckpointMsg({
      ok: true,
      text: `Module "${activeModule.title}" passed checkpoint! (+40 XP)`,
    });
    onNotify(`Validated ${activeModule.title}`);
  }

  function handleSubmitProject() {
    if (!allModulesDone) {
      onNotify('Complete all modules before submitting your project.');
      return;
    }
    onUpdateProjectState(project.id, {
      ...projState,
      stage: 7,
      submitted: true,
    });
    onNotify(`Project "${project.title}" submitted! Super Badge & +100 XP unlocked.`);
  }

  const submittedCount = Object.values(progress?.projectStudio || {}).filter(
    (s) => s?.submitted
  ).length;

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <FolderKanban size={22} /> Project Studio — Guided Builds
          </h1>
          <p className="fy-hero-sub">
            Build real-world applications step by step through 8 structured engineering stages — from requirements and planning to modular coding and final submission.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {submittedCount} / {PROJECT_STUDIO_CATALOG.length}
            </strong>
            <span>Projects Submitted</span>
          </div>
          <div className="fy-stat-chip">
            <strong>{pct}%</strong>
            <span>Active Project</span>
          </div>
        </div>
      </div>

      {/* Stage Stepper */}
      <div className="fy-card ps-stepper-card">
        <div className="ps-stepper">
          {PROJECT_STAGES.map((stageName, idx) => {
            const isCurrent = idx === activeStage;
            const isPast = idx < activeStage || projState.submitted;
            const locked = idx === 6 && !allModulesDone;
            return (
              <button
                key={stageName}
                type="button"
                disabled={locked}
                className={`ps-step-pill ${isCurrent ? 'active' : ''} ${
                  isPast ? 'done' : ''
                }`}
                onClick={() => goToStage(idx)}
              >
                <span className="ps-step-num">{idx + 1}</span>
                <span>{stageName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Content */}
      {activeStage === 0 && (
        <div className="fy-grid-3">
          {PROJECT_STUDIO_CATALOG.map((p) => {
            const st = progress?.projectStudio?.[p.id];
            const doneMods = st?.completedModules?.length || 0;
            const pPct = Math.round((doneMods / p.modules.length) * 100);
            const isSelected = p.id === project.id;
            return (
              <div
                key={p.id}
                className={`fy-card ps-proj-card ${isSelected ? 'selected' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span className="fy-badge fy-badge-blue">{p.difficulty}</span>
                  <span className="fy-badge fy-badge-purple">
                    <Clock size={11} /> {p.duration}
                  </span>
                </div>
                <h3 className="fy-card-title" style={{ marginTop: 10 }}>
                  {p.title}
                </h3>
                <p className="fy-card-sub" style={{ flex: 1 }}>
                  {p.description}
                </p>
                <div className="ps-tech-row">
                  {p.technologies.map((t) => (
                    <span key={t} className="ps-tech-chip">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="fy-progress-bar">
                  <div className="fy-progress-fill" style={{ width: `${pPct}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {doneMods}/{p.modules.length} modules {st?.submitted ? '• Submitted' : ''}
                  </span>
                  <button
                    type="button"
                    className="fy-btn fy-btn-primary"
                    onClick={() => {
                      setSelectedProjId(p.id);
                      goToStage(1);
                    }}
                  >
                    {doneMods > 0 ? 'Continue' : 'Start Project'} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeStage === 1 && (
        <div className="fy-card ps-stage-card">
          <span className="fy-badge fy-badge-blue">Stage 2 • Project Introduction</span>
          <h2 className="pf-lesson-title">{project.title}</h2>
          <p className="pf-explanation">{project.introduction}</p>
          <h3 className="ps-subhead">Learning Objectives</h3>
          <ul className="ps-list">
            {project.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
          <div className="ps-stage-nav">
            <button type="button" className="fy-btn fy-btn-secondary" onClick={() => goToStage(0)}>
              <ArrowLeft size={14} /> Change Project
            </button>
            <button type="button" className="fy-btn fy-btn-primary" onClick={() => goToStage(2)}>
              Next: Requirements <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {activeStage === 2 && (
        <div className="fy-card ps-stage-card">
          <span className="fy-badge fy-badge-blue">Stage 3 • Understanding Requirements</span>
          <h2 className="pf-lesson-title">{project.title} — Functional Requirements</h2>
          <ul className="ps-list">
            {project.requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="ps-stage-nav">
            <button type="button" className="fy-btn fy-btn-secondary" onClick={() => goToStage(1)}>
              <ArrowLeft size={14} /> Back
            </button>
            <button type="button" className="fy-btn fy-btn-primary" onClick={() => goToStage(3)}>
              Next: Prerequisites <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {activeStage === 3 && (
        <div className="fy-card ps-stage-card">
          <span className="fy-badge fy-badge-blue">Stage 4 • Prerequisite Learning</span>
          <h2 className="pf-lesson-title">Concepts You Will Use</h2>
          <ul className="ps-list">
            {project.prerequisites.map((pr) => (
              <li key={pr}>{pr}</li>
            ))}
          </ul>
          <div className="ps-stage-nav">
            <button type="button" className="fy-btn fy-btn-secondary" onClick={() => goToStage(2)}>
              <ArrowLeft size={14} /> Back
            </button>
            <button type="button" className="fy-btn fy-btn-primary" onClick={() => goToStage(4)}>
              Next: Project Plan <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {activeStage === 4 && (
        <div className="fy-card ps-stage-card">
          <span className="fy-badge fy-badge-blue">Stage 5 • Project Planning</span>
          <h2 className="pf-lesson-title">Module-Wise Roadmap</h2>
          <ol className="ps-list">
            {project.planSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <div className="ps-stage-nav">
            <button type="button" className="fy-btn fy-btn-secondary" onClick={() => goToStage(3)}>
              <ArrowLeft size={14} /> Back
            </button>
            <button type="button" className="fy-btn fy-btn-primary" onClick={() => goToStage(5)}>
              Start Coding Modules <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {activeStage === 5 && (
        <div className="pf-workspace-grid">
          <aside className="fy-card pf-topic-sidebar">
            <h3 className="pf-sidebar-heading">Modules ({completedMods.length}/{project.modules.length})</h3>
            <div className="pf-topic-list">
              {project.modules.map((mod, idx) => {
                const isDone = completedMods.includes(mod.id);
                const prevDone = idx === 0 || completedMods.includes(project.modules[idx - 1].id);
                const isLocked = !prevDone && !isDone;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    disabled={isLocked}
                    className={`pf-topic-item ${activeModIdx === idx ? 'active' : ''}`}
                    onClick={() => setActiveModIdx(idx)}
                  >
                    <span className="pf-topic-num">{idx + 1}</span>
                    <span className="pf-topic-name">{mod.title.replace(/^\d+\.\s*/, '')}</span>
                    {isDone ? (
                      <CheckCircle2 size={15} className="pf-done-icon" />
                    ) : isLocked ? (
                      <Lock size={14} />
                    ) : null}
                  </button>
                );
              })}
            </div>
            {allModulesDone && (
              <button
                type="button"
                className="fy-btn fy-btn-success"
                onClick={() => goToStage(6)}
              >
                Proceed to Testing <ArrowRight size={14} />
              </button>
            )}
          </aside>

          <section className="fy-card pf-lesson-pane">
            <div className="pf-lesson-head">
              <div>
                <span className="fy-badge fy-badge-blue">Stage 6 • Module Implementation</span>
                <h2 className="pf-lesson-title">{activeModule.title}</h2>
              </div>
              {completedMods.includes(activeModule.id) && (
                <span className="fy-badge fy-badge-green">
                  <CheckCircle2 size={13} /> Checkpoint Passed
                </span>
              )}
            </div>

            <p className="pf-explanation">{activeModule.concept}</p>

            <div>
              <span className="pf-section-label">Small Reference Example</span>
              <pre className="fy-code-block">{activeModule.example}</pre>
            </div>

            <div>
              <div className="pf-exercise-head">
                <span className="pf-section-label">Your Independent Coding Task</span>
                <button
                  type="button"
                  className="pf-hint-btn"
                  onClick={() => setShowHint((h) => !h)}
                >
                  <Lightbulb size={14} /> {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
              </div>
              <p className="pf-exercise-prompt">{activeModule.task}</p>
              {showHint && (
                <div className="fy-feedback-box info" style={{ marginBottom: 10 }}>
                  <strong>Guidance:</strong> {activeModule.hint}
                </div>
              )}
              <textarea
                className="pf-code-editor"
                rows={7}
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value)}
                spellCheck={false}
              />
              <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="fy-btn fy-btn-primary"
                  onClick={handleValidateModule}
                >
                  Validate Checkpoint
                </button>
                {completedMods.includes(activeModule.id) &&
                  activeModIdx < project.modules.length - 1 && (
                    <button
                      type="button"
                      className="fy-btn fy-btn-secondary"
                      onClick={() => setActiveModIdx((i) => i + 1)}
                    >
                      Next Module <ArrowRight size={14} />
                    </button>
                  )}
              </div>

              {checkpointMsg && (
                <div
                  className={`fy-feedback-box ${checkpointMsg.ok ? 'success' : 'error'}`}
                  style={{ marginTop: 12 }}
                >
                  {checkpointMsg.ok ? (
                    <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  ) : (
                    <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  )}
                  {checkpointMsg.text}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {activeStage === 6 && (
        <div className="fy-card ps-stage-card">
          <span className="fy-badge fy-badge-amber">Stage 7 • Testing &amp; Debugging</span>
          <h2 className="pf-lesson-title">Pre-Submission Verification</h2>
          <p className="pf-explanation">
            Confirm each quality check below before submitting your completed {project.title}.
          </p>
          <ul className="ps-list">
            {project.submissionChecklist.map((item) => (
              <li key={item}>✓ {item}</li>
            ))}
          </ul>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={testChecked}
              onChange={(e) => setTestChecked(e.target.checked)}
            />
            I have tested all modules and verified there are no syntax or logic errors.
          </label>
          <div className="ps-stage-nav">
            <button type="button" className="fy-btn fy-btn-secondary" onClick={() => goToStage(5)}>
              <ArrowLeft size={14} /> Back to Modules
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              disabled={!testChecked}
              onClick={() => goToStage(7)}
            >
              Continue to Final Submission <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {activeStage === 7 && (
        <div className="fy-card ps-stage-card">
          <span className="fy-badge fy-badge-green">Stage 8 • Final Completion &amp; Submission</span>
          <h2 className="pf-lesson-title">{project.title}</h2>
          <p className="pf-explanation">
            Completed Modules: <strong>{completedMods.length} / {project.modules.length}</strong>
          </p>
          {projState.submitted ? (
            <div className="fy-feedback-box success">
              <Award size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Project Submitted!</strong> You earned the &ldquo;First Project Builder&rdquo; Super Badge (+100 XP).
            </div>
          ) : (
            <button
              type="button"
              className="fy-btn fy-btn-success"
              disabled={!allModulesDone}
              onClick={handleSubmitProject}
            >
              <Award size={15} /> Submit Final Project
            </button>
          )}
        </div>
      )}
    </div>
  );
}
