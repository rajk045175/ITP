import React from 'react';
import { AlertTriangle, Wifi, WifiOff, Maximize2, Minimize2, Send } from 'lucide-react';
import craffixLogo from '../../../assets/craffixweb-logo.png';
import ExamTimer from './ExamTimer';

export default function ExamHeader({
  test,
  endTime,
  isSubmitted,
  violationCount,
  maxWarnings,
  isOnline,
  isFullscreen,
  onToggleFullscreen,
  onTimeWarning,
  onTimeExpired,
  onOpenSubmitModal,
}) {
  return (
    <header className="ce-exam-header">
      <div className="ce-exam-brand">
        <div className="ce-exam-logo">
          <img src={craffixLogo} alt="NeoPAT" />
          <span>NeoPAT</span>
        </div>
        <div className="ce-exam-title-meta">
          <h1>{test.title}</h1>
          <span>
            {test.companyName} Company Prep • {test.category}
          </span>
        </div>
      </div>

      <div className="ce-exam-controls">
        <ExamTimer
          endTime={endTime}
          isSubmitted={isSubmitted}
          onTimeWarning={onTimeWarning}
          onTimeExpired={onTimeExpired}
        />

        <div
          className={`ce-warn-pill ${violationCount > 0 ? 'danger' : ''}`}
          title="Tab-switch and focus violation counter"
        >
          <AlertTriangle size={14} />
          <span>
            {violationCount} / {maxWarnings} Tab Switch Warning
          </span>
        </div>

        <div className={`ce-conn-pill ${isOnline ? 'online' : 'offline'}`}>
          {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
          <span>{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        <button
          type="button"
          className="np-btn-outline"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          style={{ padding: '6px 10px' }}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>

        <button
          type="button"
          className="ce-submit-btn"
          onClick={onOpenSubmitModal}
        >
          <Send size={13} />
          <span>Submit Test</span>
        </button>
      </div>
    </header>
  );
}
