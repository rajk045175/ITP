import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FileText,
  Award,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Ban,
  CopyX,
  MousePointerClick,
  MonitorX,
  Maximize2,
  Timer,
  WifiOff,
  Activity,
} from 'lucide-react';
import './CompanyExam.css';

export default function TestInstructions({ test, company, onBack, onProceed }) {
  const [accepted, setAccepted] = useState(false);

  if (!test) {
    return (
      <div className="ce-flow-page">
        <div className="ce-flow-body" style={{ gridTemplateColumns: '1fr' }}>
          <div className="ce-main-card">
            <h2>Test Not Found</h2>
            <p style={{ color: 'var(--text-muted)' }}>
              The requested examination could not be located.
            </p>
            <button type="button" className="np-btn-primary" onClick={onBack}>
              Back to Company Prep
            </button>
          </div>
        </div>
      </div>
    );
  }

  const restrictions = [
    { icon: Ban, title: 'Tab Switching', desc: 'Not Allowed' },
    { icon: CopyX, title: 'Copy / Paste', desc: 'Disabled' },
    { icon: MousePointerClick, title: 'Right Click', desc: 'Disabled' },
    { icon: MonitorX, title: 'Multiple Windows', desc: 'Focus Monitored' },
    { icon: Maximize2, title: 'Fullscreen Mode', desc: 'Recommended' },
    { icon: Timer, title: 'Time Limit', desc: 'Auto-Submits at 00:00' },
    { icon: Activity, title: 'Inactivity Alert', desc: `After ${test.inactivityTimeoutSeconds || 120}s idle` },
    { icon: WifiOff, title: 'Network Drop', desc: 'Saved Locally' },
  ];

  return (
    <div className="ce-flow-page">
      <div className="ce-flow-topbar">
        <div>
          <button type="button" className="ce-back-link" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Tests
          </button>
          <h1 className="ce-flow-title">{test.title}</h1>
        </div>
        <div className="ce-company-pill">
          <span
            className="ce-company-badge"
            style={{ background: company?.color || '#2563eb' }}
          >
            {company?.initials || test.companyName.slice(0, 2).toUpperCase()}
          </span>
          <span>{test.companyName} Company Prep</span>
        </div>
      </div>

      <div className="ce-flow-body">
        {/* Stepper */}
        <aside className="ce-stepper-card" aria-label="Examination steps">
          <div className="ce-step-item active">
            <span className="ce-step-num">1</span>
            <span>Instructions</span>
          </div>
          <div className="ce-step-item">
            <span className="ce-step-num">2</span>
            <span>System Check</span>
          </div>
          <div className="ce-step-item">
            <span className="ce-step-num">3</span>
            <span>Start Test</span>
          </div>
        </aside>

        {/* Main Instructions Card */}
        <main className="ce-main-card">
          <div className="ce-card-head">
            <div>
              <h2>Test Instructions & Examination Rules</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                Category: <strong>{test.category}</strong> • Difficulty: <strong>{test.difficulty}</strong>
              </p>
            </div>
            <span className="pf-badge-pill pf-pill-blue">
              Max Warnings: {test.maxWarnings || 3}
            </span>
          </div>

          <div className="ce-stat-strip">
            <div className="ce-stat-tile">
              <div className="ce-stat-tile-icon">
                <FileText size={18} />
              </div>
              <div>
                <div className="ce-stat-tile-label">Total Questions</div>
                <div className="ce-stat-tile-value">{test.questions.length}</div>
              </div>
            </div>
            <div className="ce-stat-tile">
              <div className="ce-stat-tile-icon">
                <Clock size={18} />
              </div>
              <div>
                <div className="ce-stat-tile-label">Duration</div>
                <div className="ce-stat-tile-value">{test.durationMinutes} Minutes</div>
              </div>
            </div>
            <div className="ce-stat-tile">
              <div className="ce-stat-tile-icon">
                <Award size={18} />
              </div>
              <div>
                <div className="ce-stat-tile-label">Total Marks</div>
                <div className="ce-stat-tile-value">{test.totalMarks}</div>
              </div>
            </div>
            <div className="ce-stat-tile">
              <div className="ce-stat-tile-icon" style={{ background: '#f3e8ff', color: '#7c3aed' }}>
                <AlertCircle size={18} />
              </div>
              <div>
                <div className="ce-stat-tile-label">Negative Marking</div>
                <div className="ce-stat-tile-value">
                  {test.negativeMarking > 0 ? `-${test.negativeMarking} / wrong` : 'None'}
                </div>
              </div>
            </div>
          </div>

          <div className="ce-guidelines-box">
            <h3>
              <CheckCircle2 size={16} color="#16a34a" />
              Important Guidelines & System Requirements
            </h3>
            <ul className="ce-guidelines-list">
              <li>
                <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>The test runs in a monitored browser session with tab-switch detection.</span>
              </li>
              <li>
                <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>On the {test.maxWarnings || 3}rd tab-switch violation, the test auto-submits immediately.</span>
              </li>
              <li>
                <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Your answers and remaining timer are preserved locally across accidental refreshes.</span>
              </li>
              <li>
                <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>The examination auto-submits automatically when the countdown reaches 00:00:00.</span>
              </li>
              <li>
                <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Requires a modern desktop/mobile browser with JavaScript & localStorage enabled.</span>
              </li>
              <li>
                <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Once submitted, the attempt is locked and cannot be reopened or edited.</span>
              </li>
            </ul>
          </div>

          <div className="ce-restrictions-box">
            <h3>
              <ShieldAlert size={16} />
              Restrictions During Test
            </h3>
            <div className="ce-restrictions-grid">
              {restrictions.map((r) => {
                const Icon = r.icon;
                return (
                  <div key={r.title} className="ce-restriction-tile">
                    <Icon size={18} color="#dc2626" />
                    <strong>{r.title}</strong>
                    <span>{r.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ce-consent-bar">
            <label className="ce-consent-label">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <span>I have read and agree to the examination instructions and restrictions.</span>
            </label>

            <button
              type="button"
              className="np-btn-primary"
              disabled={!accepted}
              style={{
                opacity: accepted ? 1 : 0.5,
                cursor: accepted ? 'pointer' : 'not-allowed',
                padding: '10px 20px',
              }}
              onClick={onProceed}
            >
              Proceed to System Check <ArrowRight size={15} />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
