import React from 'react';
import {
  ArrowLeft,
  Calendar,
  Server,
  ShieldAlert,
  Target,
  FileSearch,
  Clock,
  Zap,
  Play,
  CheckCircle2,
} from 'lucide-react';
import { MYSTERY_CATEGORIES } from '../../../data/techDetectiveData';

export default function InvestigationReport({
  caseItem,
  status,
  investigatedCount,
  onBack,
  onBeginInvestigation,
}) {
  if (!caseItem) return null;
  const cat = MYSTERY_CATEGORIES.find((c) => c.id === caseItem.category);

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <button type="button" className="td-btn td-btn-secondary" onClick={onBack}>
          <ArrowLeft size={15} /> Back to Mystery Cases
        </button>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="td-badge td-badge-blue">{caseItem.caseNumber}</span>
          <span className="td-badge td-badge-purple">{cat?.name || caseItem.category}</span>
          <span className="td-badge td-badge-cyan">{caseItem.difficulty}</span>
          {status === 'completed' && (
            <span className="td-badge td-badge-green">
              <CheckCircle2 size={12} /> Solved
            </span>
          )}
        </div>
      </div>

      {/* Main Incident Dossier Header */}
      <div className="td-card" style={{ marginBottom: 20, borderColor: 'rgba(34, 211, 238, 0.36)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ flex: '1 1 500px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#22d3ee', letterSpacing: 0.8, marginBottom: 6 }}>
              OFFICIAL INVESTIGATION REPORT
            </div>
            <h1 className="td-welcome-title" style={{ fontSize: 24, margin: '0 0 10px' }}>
              {caseItem.caseNumber} – {caseItem.title.toUpperCase()}
            </h1>
            <p style={{ fontSize: 14.5, color: '#cbd5e1', lineHeight: 1.65, margin: 0 }}>
              {caseItem.incidentOverview}
            </p>
          </div>

          <div
            style={{
              background: 'rgba(5, 11, 24, 0.72)',
              border: '1px solid rgba(56, 189, 248, 0.2)',
              borderRadius: 12,
              padding: 16,
              minWidth: 250,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div className="td-meta-item" style={{ fontSize: 12.5, color: '#cbd5e1' }}>
              <Calendar size={14} color="#22d3ee" />
              <span><strong>Reported:</strong> {caseItem.reportedDate}</span>
            </div>
            <div className="td-meta-item" style={{ fontSize: 12.5, color: '#cbd5e1' }}>
              <Server size={14} color="#93c5fd" />
              <span><strong>System:</strong> {caseItem.affectedSystem}</span>
            </div>
            <div className="td-meta-item" style={{ fontSize: 12.5, color: '#cbd5e1' }}>
              <Clock size={14} color="#a855f7" />
              <span><strong>Est. Time:</strong> {caseItem.estimatedTime}</span>
            </div>
            <div className="td-meta-item" style={{ fontSize: 12.5, color: '#fcd34d', fontWeight: 700 }}>
              <Zap size={14} />
              <span>Reward: +{caseItem.xpReward} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Problem Description + Objectives */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 20 }}>
        <div className="td-card">
          <h2 className="td-section-title" style={{ marginBottom: 10 }}>
            <ShieldAlert size={18} color="#f59e0b" /> Problem Description &amp; Mission
          </h2>
          <p style={{ fontSize: 13.5, color: '#cbd5e1', lineHeight: 1.6, marginBottom: 12 }}>
            {caseItem.shortDescription}
          </p>
          <div
            style={{
              background: 'rgba(34, 211, 238, 0.08)',
              borderLeft: '3px solid #22d3ee',
              padding: '10px 14px',
              borderRadius: '0 8px 8px 0',
              fontSize: 13.5,
              color: '#e0f2fe',
              lineHeight: 1.55,
            }}
          >
            <strong>Your Mission:</strong> {caseItem.mission}
          </div>
        </div>

        <div className="td-card">
          <h2 className="td-section-title" style={{ marginBottom: 12 }}>
            <Target size={18} color="#22d3ee" /> Investigation Objectives
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {caseItem.objectives.map((obj, idx) => (
              <li
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  fontSize: 13.5,
                  color: '#cbd5e1',
                  lineHeight: 1.45,
                }}
              >
                <span
                  className="td-badge td-badge-blue"
                  style={{ minWidth: 24, justifyContent: 'center', marginTop: 1 }}
                >
                  {idx + 1}
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Available Evidence Preview */}
      <div className="td-card" style={{ marginBottom: 22 }}>
        <div className="td-section-head">
          <div>
            <h2 className="td-section-title">
              <FileSearch size={18} color="#93c5fd" /> Available Evidence ({caseItem.clues.length} Clues)
            </h2>
            <p className="td-section-sub">
              Examine each clue on the interactive Evidence Board before submitting your root-cause report.
            </p>
          </div>
          {status === 'active' && (
            <span className="td-badge td-badge-cyan">
              {investigatedCount} / {caseItem.clues.length} Investigated
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {caseItem.clues.map((clue) => (
            <div
              key={clue.id}
              style={{
                background: 'rgba(5, 11, 24, 0.72)',
                border: '1px solid rgba(56, 189, 248, 0.18)',
                borderRadius: 10,
                padding: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="td-badge td-badge-cyan">{clue.code}</span>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>{clue.type}</span>
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#ffffff', marginBottom: 4 }}>
                {clue.title}
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.45 }}>
                {clue.summary}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Begin Investigation CTA */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button
          type="button"
          className="td-btn td-btn-primary"
          style={{ padding: '12px 26px', fontSize: 14 }}
          onClick={onBeginInvestigation}
        >
          <Play size={16} />
          {status === 'active'
            ? 'Continue Investigation on Evidence Board'
            : status === 'completed'
            ? 'Open Evidence Board (Review)'
            : 'Begin Investigation'}
        </button>
      </div>
    </div>
  );
}
