import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Monitor,
  Wifi,
  Eye,
  Maximize2,
  Database,
  PlayCircle,
  RefreshCw,
  Video,
} from 'lucide-react';
import { loadExamSession } from '../../../utils/companyExamStorage';
import './CompanyExam.css';

function detectBrowserInfo() {
  const ua = navigator.userAgent;
  let name = 'Browser';
  let supported = true;

  if (ua.includes('Edg/')) {
    const m = ua.match(/Edg\/([\d.]+)/);
    name = `Microsoft Edge ${m ? m[1] : ''}`;
  } else if (ua.includes('Chrome/')) {
    const m = ua.match(/Chrome\/([\d.]+)/);
    name = `Google Chrome ${m ? m[1] : ''}`;
  } else if (ua.includes('Firefox/')) {
    const m = ua.match(/Firefox\/([\d.]+)/);
    name = `Mozilla Firefox ${m ? m[1] : ''}`;
  } else if (ua.includes('Safari/') && !ua.includes('Chrome/')) {
    name = 'Apple Safari';
  } else {
    supported = typeof window !== 'undefined' && typeof Promise !== 'undefined';
  }

  return { name, supported };
}

export default function SystemCheck({ test, company, studentId, onBack, onStartExam }) {
  const [checks, setChecks] = useState([]);

  const runChecks = useCallback(() => {
    const browser = detectBrowserInfo();
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const hasVisibility =
      typeof document !== 'undefined' && typeof document.visibilityState !== 'undefined';
    const hasFullscreen =
      typeof document !== 'undefined' &&
      Boolean(
        document.documentElement.requestFullscreen ||
          document.documentElement.webkitRequestFullscreen
      );

    let localStorageOk = false;
    try {
      const probeKey = '__neopat_probe__';
      localStorage.setItem(probeKey, '1');
      localStorageOk = localStorage.getItem(probeKey) === '1';
      localStorage.removeItem(probeKey);
    } catch {
      localStorageOk = false;
    }

    const existingSession = test ? loadExamSession(studentId, test.id) : null;
    const sessionReady =
      Boolean(test) && existingSession?.status !== 'completed';

    const list = [
      {
        id: 'browser',
        label: 'Supported Browser',
        icon: Monitor,
        mandatory: true,
        status: browser.supported ? 'passed' : 'failed',
        statusText: browser.supported ? 'Passed' : 'Failed',
        detail: browser.supported ? `${browser.name} (Supported)` : 'Unsupported browser',
      },
      {
        id: 'internet',
        label: 'Internet Connectivity',
        icon: Wifi,
        mandatory: false,
        status: isOnline ? 'passed' : 'warning',
        statusText: isOnline ? 'Passed' : 'Warning',
        detail: isOnline
          ? 'Stable connection detected'
          : 'Offline mode — answers will still save locally',
      },
      {
        id: 'visibility',
        label: 'Page Visibility Monitoring',
        icon: Eye,
        mandatory: true,
        status: hasVisibility ? 'passed' : 'failed',
        statusText: hasVisibility ? 'Passed' : 'Failed',
        detail: hasVisibility
          ? 'Tab & focus monitoring enabled'
          : 'Page Visibility API unavailable',
      },
      {
        id: 'fullscreen',
        label: 'Fullscreen API Availability',
        icon: Maximize2,
        mandatory: false,
        status: hasFullscreen ? 'passed' : 'warning',
        statusText: hasFullscreen ? 'Passed' : 'Warning',
        detail: hasFullscreen
          ? 'Fullscreen mode supported'
          : 'Fullscreen API restricted by browser',
      },
      {
        id: 'storage',
        label: 'Local Answer-Saving',
        icon: Database,
        mandatory: true,
        status: localStorageOk ? 'passed' : 'failed',
        statusText: localStorageOk ? 'Passed' : 'Failed',
        detail: localStorageOk
          ? 'localStorage read/write verified'
          : 'localStorage blocked or full',
      },
      {
        id: 'session',
        label: 'Test Session Initialization',
        icon: PlayCircle,
        mandatory: true,
        status: sessionReady ? 'passed' : 'failed',
        statusText: sessionReady ? 'Passed' : 'Failed',
        detail:
          existingSession?.status === 'completed'
            ? 'Attempt already completed & locked'
            : existingSession?.status === 'in_progress'
            ? 'Existing active session ready to resume'
            : 'Ready to initialize new exam session',
      },
    ];

    if (!test?.requireCamera) {
      list.push({
        id: 'camera',
        label: 'Camera & Microphone',
        icon: Video,
        mandatory: false,
        status: 'passed',
        statusText: 'Passed',
        detail: 'Not required for this test',
      });
    }

    setChecks(list);
  }, [test, studentId]);

  useEffect(() => {
    runChecks();
    window.addEventListener('online', runChecks);
    window.addEventListener('offline', runChecks);
    return () => {
      window.removeEventListener('online', runChecks);
      window.removeEventListener('offline', runChecks);
    };
  }, [runChecks]);

  const mandatoryFailed = checks.some((c) => c.mandatory && c.status === 'failed');

  function handleStartClick() {
    if (mandatoryFailed) return;
    // Request fullscreen politely if supported
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    onStartExam();
  }

  return (
    <div className="ce-flow-page">
      <div className="ce-flow-topbar">
        <div>
          <button type="button" className="ce-back-link" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Instructions
          </button>
          <h1 className="ce-flow-title">{test?.title || 'System Check'}</h1>
        </div>
        <div className="ce-company-pill">
          <span
            className="ce-company-badge"
            style={{ background: company?.color || '#2563eb' }}
          >
            {company?.initials || test?.companyName?.slice(0, 2).toUpperCase()}
          </span>
          <span>{test?.companyName} Company Prep</span>
        </div>
      </div>

      <div className="ce-flow-body">
        {/* Stepper */}
        <aside className="ce-stepper-card" aria-label="Examination steps">
          <div className="ce-step-item done">
            <span className="ce-step-num">✓</span>
            <span>Instructions</span>
          </div>
          <div className="ce-step-item active">
            <span className="ce-step-num">2</span>
            <span>System Check</span>
          </div>
          <div className="ce-step-item">
            <span className="ce-step-num">3</span>
            <span>Start Test</span>
          </div>
        </aside>

        <main className="ce-main-card">
          <div className="ce-card-head">
            <div>
              <h2>System Check</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                We’ll verify that your browser and local environment are ready for a secure test experience.
              </p>
            </div>
            <button type="button" className="np-btn-outline" onClick={runChecks}>
              <RefreshCw size={14} /> Re-run Checks
            </button>
          </div>

          <div className="ce-checks-grid">
            {checks.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.id} className={`ce-check-card ${c.status}`}>
                  <div className="ce-check-head">
                    <div className="ce-check-title">
                      <Icon size={16} />
                      <span>{c.label}</span>
                    </div>
                    <span
                      className={`pf-badge-pill ${
                        c.status === 'passed'
                          ? 'pf-pill-green'
                          : c.status === 'warning'
                          ? 'pf-pill-amber'
                          : 'pf-pill-red'
                      }`}
                    >
                      {c.status === 'passed' && <CheckCircle2 size={12} />}
                      {c.status === 'warning' && <AlertTriangle size={12} />}
                      {c.status === 'failed' && <XCircle size={12} />}
                      {c.statusText}
                    </span>
                  </div>
                  <div className="ce-check-detail">{c.detail}</div>
                </div>
              );
            })}
          </div>

          <div className={`ce-ready-banner ${mandatoryFailed ? 'blocked' : 'ok'}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {mandatoryFailed ? <XCircle size={20} /> : <CheckCircle2 size={20} />}
              <div>
                <strong>
                  {mandatoryFailed
                    ? 'Mandatory system check failed'
                    : 'Your system is ready!'}
                </strong>
                <div style={{ fontSize: 12.5 }}>
                  {mandatoryFailed
                    ? 'Resolve the failed mandatory check(s) above before starting the examination.'
                    : 'All mandatory checks passed. You can start the test now.'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="np-btn-primary"
              disabled={mandatoryFailed}
              style={{
                opacity: mandatoryFailed ? 0.5 : 1,
                cursor: mandatoryFailed ? 'not-allowed' : 'pointer',
                padding: '10px 22px',
              }}
              onClick={handleStartClick}
            >
              Start Test <ArrowRight size={15} />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
