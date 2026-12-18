import React, { useState, useEffect } from 'react';
import {
  Terminal,
  CheckCircle2,
  Play,
  Lightbulb,
  Award,
  BookOpen,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { FUNDAMENTALS_LANGUAGES } from '../../../data/fundamentalsData';
import { executeCode } from '../../../utils/codeRunner';
import './ProgrammingFundamentalsPage.css';

export default function ProgrammingFundamentalsPage({
  progress,
  onCompleteTopic,
  onSaveAssessment,
  onNotify,
}) {
  const [selectedLangId, setSelectedLangId] = useState(FUNDAMENTALS_LANGUAGES[0].id);
  const activeLang =
    FUNDAMENTALS_LANGUAGES.find((l) => l.id === selectedLangId) ||
    FUNDAMENTALS_LANGUAGES[0];

  const [selectedTopicId, setSelectedTopicId] = useState(activeLang.topics[0].id);
  const activeTopic =
    activeLang.topics.find((t) => t.id === selectedTopicId) || activeLang.topics[0];

  const [codeDraft, setCodeDraft] = useState(activeTopic.starterCode);
  const [runResult, setRunResult] = useState(null);
  const [validationMsg, setValidationMsg] = useState(null);
  const [showHint, setShowHint] = useState(false);

  // Assessment state
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setSelectedTopicId(activeLang.topics[0].id);
    setShowQuiz(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [selectedLangId]);

  useEffect(() => {
    setCodeDraft(activeTopic.starterCode);
    setRunResult(null);
    setValidationMsg(null);
    setShowHint(false);
  }, [activeTopic.id]);

  const completedTopics = progress?.fundamentalsCompleted || [];
  const totalTopicsAll = FUNDAMENTALS_LANGUAGES.reduce(
    (sum, l) => sum + l.topics.length,
    0
  );
  const langCompletedCount = activeLang.topics.filter((t) =>
    completedTopics.includes(t.id)
  ).length;
  const langPct = Math.round((langCompletedCount / activeLang.topics.length) * 100);

  function handleRunAndValidate() {
    if (activeLang.runnerLang === 'html') {
      const missing = (activeTopic.expectedSubstrings || []).filter(
        (sub) => !codeDraft.toLowerCase().includes(sub.toLowerCase())
      );
      if (missing.length === 0) {
        setRunResult({
          status: 'success',
          outputLines: ['HTML/CSS structure validated successfully!'],
        });
        setValidationMsg({
          ok: true,
          text: `Great job! "${activeTopic.title}" validated and marked complete (+25 XP).`,
        });
        onCompleteTopic(activeTopic.id);
      } else {
        setRunResult({
          status: 'error',
          outputLines: [`Missing expected code: ${missing.join(', ')}`],
        });
        setValidationMsg({
          ok: false,
          text: `Almost there! Make sure your code includes: ${missing.join(', ')}`,
        });
      }
      return;
    }

    const res = executeCode(activeLang.runnerLang, codeDraft);
    setRunResult(res);

    const outputText = res.outputLines.join('\n').trim();
    if (res.status === 'success' && outputText.includes(activeTopic.expectedOutput)) {
      setValidationMsg({
        ok: true,
        text: `Output matched "${activeTopic.expectedOutput}"! Topic completed (+25 XP).`,
      });
      onCompleteTopic(activeTopic.id);
    } else if (res.status === 'success') {
      setValidationMsg({
        ok: false,
        text: `Expected output "${activeTopic.expectedOutput}", but got "${outputText}". Try adjusting your code.`,
      });
    } else {
      setValidationMsg({
        ok: false,
        text: 'Fix the error shown in the output panel and run again.',
      });
    }
  }

  function handleSubmitQuiz() {
    let score = 0;
    activeLang.assessment.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIdx) score += 1;
    });
    const total = activeLang.assessment.length;
    const passed = score >= Math.ceil(total * 0.66);
    setQuizSubmitted(true);
    onSaveAssessment(activeLang.id, { score, total, passed });
    onNotify(
      passed
        ? `${activeLang.name} Assessment passed (${score}/${total})!`
        : `${activeLang.name} Assessment scored ${score}/${total}. Review explanations and retry.`
    );
  }

  const savedAssessment = progress?.fundamentalsAssessments?.[activeLang.id];

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Terminal size={22} /> Programming Fundamentals
          </h1>
          <p className="fy-hero-sub">
            Learn C at your own pace with beginner-friendly explanations, live runnable exercises, and topic-wise progress tracking.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {completedTopics.length} / {totalTopicsAll}
            </strong>
            <span>Topics Mastered</span>
          </div>
          <div className="fy-stat-chip">
            <strong>{FUNDAMENTALS_LANGUAGES.length}</strong>
            <span>Language</span>
          </div>
        </div>
      </div>

      {/* Language Selector Tabs */}
      <div className="fy-tabs-row" role="tablist" aria-label="Programming Language">
        {FUNDAMENTALS_LANGUAGES.map((lang) => {
          const done = lang.topics.filter((t) => completedTopics.includes(t.id)).length;
          return (
            <button
              key={lang.id}
              type="button"
              role="tab"
              aria-selected={selectedLangId === lang.id}
              className={`fy-tab-btn ${selectedLangId === lang.id ? 'active' : ''}`}
              onClick={() => setSelectedLangId(lang.id)}
            >
              <span>{lang.name}</span>
              <span className="pf-lang-count">
                {done}/{lang.topics.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Language Progress Banner */}
      <div className="fy-card pf-lang-banner">
        <div className="pf-lang-banner-left">
          <h2 className="fy-card-title">{activeLang.name}</h2>
          <p className="fy-card-sub">{activeLang.tagline}</p>
        </div>
        <div className="pf-lang-banner-right">
          <div className="pf-progress-meta">
            <span>
              {langCompletedCount} of {activeLang.topics.length} topics completed ({langPct}%)
            </span>
            {savedAssessment?.passed && (
              <span className="fy-badge fy-badge-green">
                <Award size={12} /> Assessment Passed ({savedAssessment.score}/{savedAssessment.total})
              </span>
            )}
          </div>
          <div className="fy-progress-bar">
            <div className="fy-progress-fill" style={{ width: `${langPct}%` }} />
          </div>
        </div>
      </div>

      {/* Main Split: Topic List + Interactive Workspace */}
      <div className="pf-workspace-grid">
        <aside className="fy-card pf-topic-sidebar">
          <h3 className="pf-sidebar-heading">Topics</h3>
          <div className="pf-topic-list">
            {activeLang.topics.map((topic, idx) => {
              const isDone = completedTopics.includes(topic.id);
              const isActive = !showQuiz && activeTopic.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  className={`pf-topic-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                  onClick={() => {
                    setShowQuiz(false);
                    setSelectedTopicId(topic.id);
                  }}
                >
                  <span className="pf-topic-num">{idx + 1}</span>
                  <span className="pf-topic-name">{topic.title}</span>
                  {isDone && <CheckCircle2 size={15} className="pf-done-icon" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`pf-quiz-trigger ${showQuiz ? 'active' : ''}`}
            onClick={() => setShowQuiz(true)}
          >
            <Award size={16} />
            <span>{activeLang.shortName} Mini Assessment</span>
          </button>
        </aside>

        <section className="fy-card pf-lesson-pane">
          {showQuiz ? (
            <div className="pf-quiz-container">
              <div className="pf-lesson-head">
                <div>
                  <span className="fy-badge fy-badge-purple">Quick Check</span>
                  <h2 className="pf-lesson-title">{activeLang.name} Assessment</h2>
                </div>
              </div>
              <div className="pf-quiz-list">
                {activeLang.assessment.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div key={q.id} className="pf-quiz-card">
                      <p className="pf-quiz-q">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="pf-quiz-options">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = quizSubmitted && optIdx === q.correctIdx;
                          const isWrong =
                            quizSubmitted && isSelected && optIdx !== q.correctIdx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={quizSubmitted}
                              className={`pf-quiz-opt ${isSelected ? 'selected' : ''} ${
                                isCorrect ? 'correct' : ''
                              } ${isWrong ? 'wrong' : ''}`}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <p className="pf-quiz-exp">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="pf-quiz-actions">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    className="fy-btn fy-btn-primary"
                    disabled={
                      Object.keys(quizAnswers).length < activeLang.assessment.length
                    }
                    onClick={handleSubmitQuiz}
                  >
                    Submit Assessment
                  </button>
                ) : (
                  <button
                    type="button"
                    className="fy-btn fy-btn-secondary"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                  >
                    <RotateCcw size={14} /> Retake Assessment
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="pf-lesson-head">
                <div>
                  <span className="fy-badge fy-badge-blue">
                    <BookOpen size={12} /> {activeLang.name}
                  </span>
                  <h2 className="pf-lesson-title">{activeTopic.title}</h2>
                </div>
                {completedTopics.includes(activeTopic.id) && (
                  <span className="fy-badge fy-badge-green">
                    <CheckCircle2 size={13} /> Completed
                  </span>
                )}
              </div>

              <p className="pf-explanation">{activeTopic.explanation}</p>

              <div className="pf-example-wrap">
                <span className="pf-section-label">Simple Example</span>
                <pre className="fy-code-block">{activeTopic.example}</pre>
              </div>

              <div className="pf-exercise-wrap">
                <div className="pf-exercise-head">
                  <span className="pf-section-label">Interactive Coding Exercise</span>
                  <button
                    type="button"
                    className="pf-hint-btn"
                    onClick={() => setShowHint((h) => !h)}
                  >
                    <Lightbulb size={14} /> {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                </div>
                <p className="pf-exercise-prompt">{activeTopic.exercisePrompt}</p>
                {showHint && (
                  <div className="fy-feedback-box info" style={{ marginBottom: 10 }}>
                    <strong>Hint:</strong> {activeTopic.hint}
                  </div>
                )}

                <textarea
                  className="pf-code-editor"
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  rows={8}
                  spellCheck={false}
                  aria-label="Exercise code editor"
                />

                <div className="pf-editor-actions">
                  <button
                    type="button"
                    className="fy-btn fy-btn-primary"
                    onClick={handleRunAndValidate}
                  >
                    <Play size={14} /> Run &amp; Validate
                  </button>
                  <button
                    type="button"
                    className="fy-btn fy-btn-secondary"
                    onClick={() => {
                      setCodeDraft(activeTopic.starterCode);
                      setRunResult(null);
                      setValidationMsg(null);
                    }}
                  >
                    <RotateCcw size={14} /> Reset
                  </button>
                </div>

                {runResult && (
                  <div className="pf-console-box">
                    <div className="pf-console-title">Console Output</div>
                    <pre className="pf-console-lines">
                      {runResult.outputLines.join('\n')}
                    </pre>
                  </div>
                )}

                {activeLang.runnerLang === 'html' && (
                  <div className="pf-html-preview">
                    <div className="pf-console-title">Live HTML/CSS Preview</div>
                    <iframe
                      title="HTML CSS Live Preview"
                      className="pf-preview-frame"
                      srcDoc={`<!doctype html><html><head><style>body{font-family:Inter,sans-serif;padding:12px;margin:0;}${
                        codeDraft.includes('{') && !codeDraft.includes('<') ? codeDraft : ''
                      }</style></head><body>${
                        codeDraft.includes('<') ? codeDraft : '<div class="title badge grid">Preview Element</div>'
                      }</body></html>`}
                    />
                  </div>
                )}

                {validationMsg && (
                  <div
                    className={`fy-feedback-box ${validationMsg.ok ? 'success' : 'error'}`}
                    style={{ marginTop: 10 }}
                  >
                    {validationMsg.ok ? (
                      <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    ) : (
                      <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    )}
                    {validationMsg.text}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
