import React, { useState, useMemo } from 'react';
import {
  History as HistoryIcon,
  X,
  Save,
  RotateCcw,
  GitCompare,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { computeSideBySideDiff } from './versionDiff';
import './VersionHistoryPanel.css';

function formatTimestamp(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

function getShortPreview(code) {
  const lines = (code || '')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);
  if (lines.length === 0) return '(empty file)';
  const snippet = lines.slice(0, 2).join('\n');
  return snippet.length > 120 ? `${snippet.slice(0, 120)}...` : snippet;
}

export default function VersionHistoryPanel({
  isOpen,
  onClose,
  ideTheme,
  languageLabel,
  versions,
  onSaveVersion,
  onRestoreVersion,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [pendingRestore, setPendingRestore] = useState(null);

  // Versions sorted newest first
  const sortedVersions = useMemo(
    () => [...versions].sort((a, b) => b.versionNumber - a.versionNumber),
    [versions]
  );

  const comparePair = useMemo(() => {
    if (selectedIds.length !== 2) return null;
    const first = versions.find((v) => v.id === selectedIds[0]);
    const second = versions.find((v) => v.id === selectedIds[1]);
    if (!first || !second) return null;
    // Older version on left, newer version on right
    return first.versionNumber <= second.versionNumber
      ? { left: first, right: second }
      : { left: second, right: first };
  }, [selectedIds, versions]);

  const diffRows = useMemo(() => {
    if (!comparePair) return [];
    return computeSideBySideDiff(comparePair.left.code, comparePair.right.code);
  }, [comparePair]);

  const diffSummary = useMemo(() => {
    let added = 0;
    let removed = 0;
    let modified = 0;
    diffRows.forEach((r) => {
      if (r.type === 'added') added += 1;
      else if (r.type === 'removed') removed += 1;
      else if (r.type === 'modified') modified += 1;
    });
    return { added, removed, modified };
  }, [diffRows]);

  if (!isOpen) return null;

  function handleToggleCompare(versionId) {
    setSelectedIds((prev) => {
      if (prev.includes(versionId)) {
        return prev.filter((id) => id !== versionId);
      }
      if (prev.length >= 2) {
        return [prev[1], versionId];
      }
      return [...prev, versionId];
    });
  }

  function handleConfirmRestore() {
    if (!pendingRestore) return;
    onRestoreVersion(pendingRestore);
    setPendingRestore(null);
  }

  return (
    <>
      <div
        className={`vh-drawer-backdrop ${ideTheme === 'light' ? 'theme-light' : ''}`}
        onClick={onClose}
        role="presentation"
      >
        <aside
          className="vh-drawer"
          onClick={(e) => e.stopPropagation()}
          aria-label="Code Version History"
        >
          <div className="vh-drawer-head">
            <div className="vh-title-group">
              <HistoryIcon size={17} />
              <h3>Version History</h3>
              <span className="vh-lang-tag">{languageLabel}</span>
            </div>
            <button
              type="button"
              className="vh-close-btn"
              onClick={onClose}
              aria-label="Close Version History"
            >
              <X size={16} />
            </button>
          </div>

          <div className="vh-toolbar">
            <button
              type="button"
              className="vh-save-btn"
              onClick={onSaveVersion}
            >
              <Save size={14} />
              <span>Save Version</span>
            </button>

            <button
              type="button"
              className="vh-compare-launch-btn"
              disabled={!comparePair}
              onClick={() => setShowCompareModal(true)}
            >
              <GitCompare size={14} />
              <span>
                {comparePair
                  ? `Compare v${comparePair.left.versionNumber} & v${comparePair.right.versionNumber}`
                  : `Compare (${selectedIds.length}/2)`}
              </span>
            </button>
          </div>

          <div className="vh-list-wrap">
            {sortedVersions.length === 0 ? (
              <div className="vh-empty-state">
                <HistoryIcon size={28} />
                <h4>No saved versions yet</h4>
                <p>
                  Snapshots for <strong>{languageLabel}</strong> are saved automatically as
                  you edit, or you can click <strong>Save Version</strong> anytime.
                </p>
              </div>
            ) : (
              sortedVersions.map((ver) => {
                const isSelected = selectedIds.includes(ver.id);
                return (
                  <div
                    key={ver.id}
                    className={`vh-version-card ${isSelected ? 'selected' : ''}`}
                  >
                    <div className="vh-card-top">
                      <div className="vh-card-meta">
                        <span className="vh-ver-badge">v{ver.versionNumber}</span>
                        <span className="vh-ver-lang">{ver.languageLabel}</span>
                        <span className={`vh-source-tag ${ver.source}`}>
                          {ver.source === 'manual' ? 'Manual' : 'Auto'}
                        </span>
                      </div>
                      <span className="vh-time">
                        <Clock size={11} />
                        {formatTimestamp(ver.timestamp)}
                      </span>
                    </div>

                    <pre className="vh-code-preview">{getShortPreview(ver.code)}</pre>

                    <div className="vh-card-actions">
                      <button
                        type="button"
                        className={`vh-action-btn ${isSelected ? 'active' : ''}`}
                        onClick={() => handleToggleCompare(ver.id)}
                      >
                        <GitCompare size={13} />
                        <span>{isSelected ? 'Selected' : 'Compare'}</span>
                      </button>

                      <button
                        type="button"
                        className="vh-action-btn restore"
                        onClick={() => setPendingRestore(ver)}
                      >
                        <RotateCcw size={13} />
                        <span>Restore</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>

      {/* Restore Confirmation Dialog */}
      {pendingRestore && (
        <div
          className={`vh-modal-backdrop ${ideTheme === 'light' ? 'theme-light' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="vh-restore-title"
          onClick={() => setPendingRestore(null)}
        >
          <div className="vh-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vh-confirm-head">
              <AlertTriangle size={18} className="vh-warn-icon" />
              <h4 id="vh-restore-title">Restore Version v{pendingRestore.versionNumber}?</h4>
            </div>
            <p className="vh-confirm-copy">
              This will load the <strong>{pendingRestore.languageLabel}</strong> code from{' '}
              <strong>{formatTimestamp(pendingRestore.timestamp)}</strong> into the editor.
              Your current editor content will be preserved as a new saved version first.
            </p>
            <div className="vh-confirm-actions">
              <button
                type="button"
                className="vh-btn-secondary"
                onClick={() => setPendingRestore(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="vh-btn-primary"
                onClick={handleConfirmRestore}
              >
                Confirm Restore
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Diff Comparison Modal */}
      {showCompareModal && comparePair && (
        <div
          className={`vh-modal-backdrop ${ideTheme === 'light' ? 'theme-light' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="vh-compare-title"
          onClick={() => setShowCompareModal(false)}
        >
          <div className="vh-compare-modal" onClick={(e) => e.stopPropagation()}>
            <div className="vh-compare-head">
              <div>
                <h4 id="vh-compare-title">
                  Compare Versions: v{comparePair.left.versionNumber} vs v
                  {comparePair.right.versionNumber}
                </h4>
                <div className="vh-diff-summary">
                  <span className="sum-add">+{diffSummary.added} added</span>
                  <span className="sum-rem">-{diffSummary.removed} removed</span>
                  <span className="sum-mod">~{diffSummary.modified} modified</span>
                </div>
              </div>
              <button
                type="button"
                className="vh-close-btn"
                onClick={() => setShowCompareModal(false)}
                aria-label="Close comparison"
              >
                <X size={16} />
              </button>
            </div>

            <div className="vh-diff-col-headers">
              <div>
                <strong>v{comparePair.left.versionNumber}</strong>{' '}
                <span>({formatTimestamp(comparePair.left.timestamp)})</span>
              </div>
              <div>
                <strong>v{comparePair.right.versionNumber}</strong>{' '}
                <span>({formatTimestamp(comparePair.right.timestamp)})</span>
              </div>
            </div>

            <div className="vh-diff-body">
              {diffRows.map((row, idx) => (
                <div key={idx} className={`vh-diff-row ${row.type}`}>
                  <div className="vh-diff-cell left">
                    <span className="vh-diff-ln">{row.leftNo ?? ''}</span>
                    <code className="vh-diff-code">{row.left}</code>
                  </div>
                  <div className="vh-diff-cell right">
                    <span className="vh-diff-ln">{row.rightNo ?? ''}</span>
                    <code className="vh-diff-code">{row.right}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
