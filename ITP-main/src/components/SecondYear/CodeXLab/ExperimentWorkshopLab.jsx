import React, { useState } from 'react';
import {
  FlaskConical,
  Plus,
  Play,
  Save,
  CheckCircle2,
  AlertCircle,
  Send,
} from 'lucide-react';
import { WORKSHOP_TEMPLATES } from '../../../data/codexLabData';
import { executeCode } from '../../../utils/codeRunner';

export default function ExperimentWorkshopLab({
  customExperiments = [],
  completedMissions = [],
  onSaveExperiment,
  onSubmitExperiment,
  onNotify,
}) {
  const [expId, setExpId] = useState(`exp-${Date.now()}`);
  const [title, setTitle] = useState(WORKSHOP_TEMPLATES[0].title);
  const [language, setLanguage] = useState(WORKSHOP_TEMPLATES[0].language);
  const [instructions, setInstructions] = useState(WORKSHOP_TEMPLATES[0].instructions);
  const [code, setCode] = useState(WORKSHOP_TEMPLATES[0].code);
  const [runResult, setRunResult] = useState(null);
  const [msg, setMsg] = useState(null);

  function loadTemplate(tpl) {
    setExpId(`exp-${Date.now()}`);
    setTitle(tpl.title);
    setLanguage(tpl.language);
    setInstructions(tpl.instructions);
    setCode(tpl.code);
    setRunResult(null);
    setMsg(null);
  }

  function handleCreateNew() {
    setExpId(`exp-${Date.now()}`);
    setTitle('Custom Engineering Experiment');
    setLanguage('javascript');
    setInstructions('Write and test your own algorithm or simulation.');
    setCode(`// Custom Experiment\nconsole.log("Experiment running!");\n`);
    setRunResult(null);
    setMsg(null);
  }

  function handleResume(exp) {
    setExpId(exp.id);
    setTitle(exp.title);
    setLanguage(exp.language);
    setInstructions(exp.instructions);
    setCode(exp.code);
    setRunResult(null);
    setMsg({ ok: true, text: `Resumed "${exp.title}".` });
  }

  function handleRunTest() {
    const res = executeCode(language, code);
    setRunResult(res);
    if (res.status === 'success') {
      setMsg({ ok: true, text: 'Experiment executed cleanly! Ready to save or submit.' });
    } else {
      setMsg({ ok: false, text: 'Fix the runtime/syntax error before submitting.' });
    }
  }

  function handleSaveDraft() {
    onSaveExperiment({
      id: expId,
      title: title.trim() || 'Untitled Experiment',
      language,
      instructions,
      code,
      status: 'draft',
      updatedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
    setMsg({ ok: true, text: 'Experiment saved to your workspace!' });
    onNotify?.('Saved experiment draft.');
  }

  function handleSubmit() {
    const res = executeCode(language, code);
    setRunResult(res);
    if (res.status !== 'success') {
      setMsg({ ok: false, text: 'Test failed. Fix errors before submitting.' });
      return;
    }
    onSubmitExperiment({
      id: expId,
      title: title.trim() || 'Untitled Experiment',
      language,
      instructions,
      code,
      status: 'submitted',
      updatedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
    setMsg({
      ok: true,
      text: 'Experiment submitted! Mission 07 completed (+100 XP).',
    });
  }

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          {WORKSHOP_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              className="fy-tab-btn"
              onClick={() => loadTemplate(tpl)}
            >
              <FlaskConical size={14} /> {tpl.title}
            </button>
          ))}
          <button type="button" className="fy-btn fy-btn-primary" onClick={handleCreateNew}>
            <Plus size={14} /> Create New Experiment
          </button>
        </div>

        <span className={`fy-badge ${completedMissions.includes('mission-07') ? 'fy-badge-green' : 'fy-badge-amber'}`}>
          Mission 07: Custom Build {completedMissions.includes('mission-07') ? '✓' : '(Pending)'}
        </span>
      </div>

      <div className="cx-net-grid">
        <div className="cx-sim-box">
          <div className="cx-controls-row" style={{ marginBottom: 10 }}>
            <input
              type="text"
              className="cx-text-input"
              style={{ flex: 1, minWidth: 200 }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Experiment Title"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="cx-select"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="c">C</option>
              <option value="java">Java</option>
            </select>
          </div>

          <input
            type="text"
            className="cx-text-input"
            style={{ width: '100%', marginBottom: 10 }}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Experiment objective / instructions"
          />

          <textarea
            className="pf-code-editor"
            rows={10}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
          />

          <div className="pf-editor-actions">
            <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunTest}>
              <Play size={14} /> Run &amp; Test
            </button>
            <button type="button" className="fy-btn fy-btn-secondary" onClick={handleSaveDraft}>
              <Save size={14} /> Save Draft
            </button>
            <button type="button" className="fy-btn fy-btn-success" onClick={handleSubmit}>
              <Send size={14} /> Submit Experiment
            </button>
          </div>

          {runResult && (
            <div className="pf-console-box">
              <div className="pf-console-title">Test Output ({runResult.runtime})</div>
              <pre className="pf-console-lines">{runResult.outputLines.join('\n')}</pre>
            </div>
          )}

          {msg && (
            <div className={`fy-feedback-box ${msg.ok ? 'success' : 'error'}`} style={{ marginTop: 10 }}>
              {msg.ok ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              {msg.text}
            </div>
          )}
        </div>

        {/* Saved & Completed Experiment History */}
        <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 className="fy-card-title">Experiment History</h3>
          {customExperiments.length === 0 ? (
            <p className="fy-card-sub">
              No saved experiments yet. Save a draft or submit your first experiment!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {customExperiments.map((exp) => (
                <div
                  key={exp.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 9,
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 13 }}>{exp.title}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {exp.language.toUpperCase()} • {exp.updatedAt} •{' '}
                      <span style={{ color: exp.status === 'submitted' ? '#16a34a' : '#d97706', fontWeight: 600 }}>
                        {exp.status === 'submitted' ? 'Submitted' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="fy-btn fy-btn-secondary"
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => handleResume(exp)}
                  >
                    Resume
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
