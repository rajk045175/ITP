import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Terminal,
  Cpu,
  Monitor,
  X,
  Link2,
  Sparkles,
} from 'lucide-react';

export default function EvidenceBoard({
  caseItem,
  investigatedClueIds = [],
  onToggleClueInvestigated,
  onBackToReport,
  onProceedToSolution,
}) {
  const [selectedClue, setSelectedClue] = useState(null);

  if (!caseItem) return null;

  const totalClues = caseItem.clues.length;
  const investigatedSet = new Set(investigatedClueIds);
  const investigatedCount = caseItem.clues.filter((c) => investigatedSet.has(c.id)).length;
  const progressPct = Math.round((investigatedCount / totalClues) * 100);

  function getRelatedClues(clueId) {
    const links = caseItem.relatedClueLinks || [];
    const relatedIds = new Set();
    links.forEach(([a, b]) => {
      if (a === clueId) relatedIds.add(b);
      if (b === clueId) relatedIds.add(a);
    });
    return caseItem.clues.filter((c) => relatedIds.has(c.id));
  }

  function handleOpenClue(clue) {
    setSelectedClue(clue);
  }

  return (
    <div>
      {/* Top Navigation & Progress */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <button type="button" className="td-btn td-btn-secondary" onClick={onBackToReport}>
          <ArrowLeft size={15} /> Back to Incident Report
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="td-badge td-badge-blue">{caseItem.caseNumber}</span>
          <span className="td-badge td-badge-cyan">
            {investigatedCount} / {totalClues} Clues Investigated ({progressPct}%)
          </span>
          <button
            type="button"
            className="td-btn td-btn-primary"
            onClick={onProceedToSolution}
          >
            Submit Findings <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="td-card" style={{ padding: '14px 18px', marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong style={{ color: '#ffffff', fontSize: 15 }}>
              Interactive Evidence Board — {caseItem.title}
            </strong>
            <div style={{ fontSize: 12.5, color: '#94a3b8' }}>
              Click any evidence card to inspect logs, screenshots, and system telemetry, then mark it as investigated.
            </div>
          </div>
          {investigatedCount === totalClues && (
            <span className="td-badge td-badge-green">
              <Sparkles size={12} /> All Evidence Examined! Ready to Submit
            </span>
          )}
        </div>
        <div className="td-progress-track">
          <div className="td-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Evidence Board Grid */}
      <div className="td-evidence-board-wrap">
        {/* Investigative Relationship Banner */}
        {(caseItem.relatedClueLinks || []).length > 0 && (
          <div
            style={{
              marginBottom: 18,
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(15, 29, 56, 0.72)',
              border: '1px dashed rgba(34, 211, 238, 0.3)',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              fontSize: 12,
              color: '#bae6fd',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#22d3ee' }}>
              <Link2 size={14} /> Investigative Links:
            </span>
            {caseItem.relatedClueLinks.map(([aId, bId], idx) => {
              const a = caseItem.clues.find((c) => c.id === aId);
              const b = caseItem.clues.find((c) => c.id === bId);
              if (!a || !b) return null;
              return (
                <span key={idx} className="td-badge td-badge-purple">
                  {a.code} ──▶ {b.code}
                </span>
              );
            })}
          </div>
        )}

        <div className="td-clue-grid">
          {caseItem.clues.map((clue) => {
            const isInvestigated = investigatedSet.has(clue.id);
            const related = getRelatedClues(clue.id);

            return (
              <button
                key={clue.id}
                type="button"
                className={`td-clue-node ${isInvestigated ? 'investigated' : ''}`}
                onClick={() => handleOpenClue(clue)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="td-clue-pin" />
                    <span className="td-badge td-badge-cyan">{clue.code}</span>
                  </div>
                  {isInvestigated ? (
                    <span className="td-badge td-badge-green">
                      <CheckCircle2 size={11} /> Investigated
                    </span>
                  ) : (
                    <span className="td-badge td-badge-blue">{clue.type}</span>
                  )}
                </div>

                <div style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', marginBottom: 6 }}>
                  {clue.title}
                </div>
                <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5, margin: '0 0 12px' }}>
                  {clue.summary}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid rgba(56, 189, 248, 0.14)' }}>
                  <span style={{ fontSize: 11.5, color: '#67e8f9', display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
                    <Eye size={13} /> Inspect Evidence
                  </span>
                  {related.length > 0 && (
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>
                      Links: {related.map((r) => r.code).join(', ')}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontSize: 13, color: '#94a3b8' }}>
          Tip: Investigating all clues before submitting unlocks the <strong>Thorough Forensics</strong> badge.
        </div>
        <button
          type="button"
          className="td-btn td-btn-primary"
          onClick={onProceedToSolution}
        >
          Proceed to Solution Submission <ArrowRight size={15} />
        </button>
      </div>

      {/* Detailed Evidence Modal */}
      {selectedClue && (
        <div
          className="td-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedClue.code} Details`}
          onClick={() => setSelectedClue(null)}
        >
          <div className="td-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="td-badge td-badge-cyan">{selectedClue.code}</span>
                  <span className="td-badge td-badge-purple">{selectedClue.type}</span>
                  {investigatedSet.has(selectedClue.id) && (
                    <span className="td-badge td-badge-green">
                      <CheckCircle2 size={11} /> Investigated
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#ffffff', margin: 0 }}>
                  {selectedClue.title}
                </h2>
              </div>
              <button
                type="button"
                className="td-btn td-btn-secondary"
                style={{ padding: 8 }}
                onClick={() => setSelectedClue(null)}
                aria-label="Close evidence panel"
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.6, marginBottom: 16 }}>
              {selectedClue.fullDetails}
            </p>

            {/* System Info */}
            {selectedClue.systemInfo && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  background: 'rgba(37, 99, 235, 0.14)',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  borderRadius: 9,
                  fontSize: 12.5,
                  color: '#bfdbfe',
                  marginBottom: 14,
                }}
              >
                <Cpu size={15} />
                <span><strong>System Info:</strong> {selectedClue.systemInfo}</span>
              </div>
            )}

            {/* Error Log / Trace */}
            {selectedClue.logSnippet && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 6 }}>
                  <Terminal size={14} color="#22d3ee" /> ERROR LOG / DIAGNOSTIC TRACE
                </div>
                <div className="td-terminal-box">{selectedClue.logSnippet}</div>
              </div>
            )}

            {/* Visual Screenshot Mock */}
            {selectedClue.screenshotMock && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 6 }}>
                  <Monitor size={14} color="#a855f7" /> CAPTURED SCREENSHOT / TELEMETRY SNAPSHOT
                </div>
                <div className="td-screenshot-mock">
                  <div className="td-screenshot-bar">
                    <span>{selectedClue.screenshotMock.title}</span>
                    <span className="td-badge td-badge-red">{selectedClue.screenshotMock.status}</span>
                  </div>
                  <div className="td-screenshot-body">
                    {selectedClue.screenshotMock.lines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="td-btn td-btn-secondary"
                onClick={() => setSelectedClue(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="td-btn td-btn-primary"
                onClick={() => {
                  onToggleClueInvestigated(selectedClue.id);
                  setSelectedClue(null);
                }}
              >
                <CheckCircle2 size={15} />
                {investigatedSet.has(selectedClue.id)
                  ? 'Marked as Investigated (Undo)'
                  : 'Mark Clue as Investigated'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
