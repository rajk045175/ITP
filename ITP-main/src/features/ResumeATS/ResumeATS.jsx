import React, { useState } from 'react';
import {
  Upload,
  FileText,
  Download,
  Trash2,
  Pencil,
  ScanSearch,
  GitCompareArrows,
  CheckCircle2,
  XCircle,
  Info,
  Loader2,
  FileCheck2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  loadResumeVersions,
  addResumeVersion,
  updateResumeVersionText,
  deleteResumeVersion,
  renameResumeVersion,
  createResumeVersion,
  loadSavedAnalyses,
  saveAnalysis,
} from './resumeService';
import { analyzeResume } from './atsAnalyzer';
import { extractTextFromResumeFile } from './resumeParser';
import { validateAndDescribeFile } from '../../utils/featureStorage';
import './ResumeATS.css';

const TABS = ['Resume Versions', 'ATS Checker', 'Compare Versions'];

export default function ResumeATS({ student, onNotify }) {
  const registerNumber = student?.registerNumber;
  const [tab, setTab] = useState(TABS[0]);
  const [versions, setVersions] = useState(() => loadResumeVersions(registerNumber));
  const [analyses, setAnalyses] = useState(() => loadSavedAnalyses(registerNumber));
  const [activeVersionId, setActiveVersionId] = useState(() => loadResumeVersions(registerNumber)[0]?.id || '');

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function handleCheckVersionAts(version) {
    setActiveVersionId(version.id);
    setTab('ATS Checker');
  }

  return (
    <div className="ra-page">
      <div className="ra-header-row">
        <div>
          <h1 className="ra-heading">Resume &amp; ATS Checker</h1>
          <p className="ra-subheading">
            Upload your PDF or DOCX resume to extract text automatically, manage versions, and check your ATS compatibility score.
          </p>
        </div>
      </div>

      <div className="ra-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={`ra-tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Resume Versions' && (
        <ResumeVersionsTab
          registerNumber={registerNumber}
          versions={versions}
          setVersions={setVersions}
          analyses={analyses}
          onCheckAts={handleCheckVersionAts}
          notify={notify}
        />
      )}

      {tab === 'ATS Checker' && (
        <AtsCheckerTab
          registerNumber={registerNumber}
          versions={versions}
          setVersions={setVersions}
          analyses={analyses}
          setAnalyses={setAnalyses}
          selectedVersionId={activeVersionId}
          setSelectedVersionId={setActiveVersionId}
          notify={notify}
        />
      )}

      {tab === 'Compare Versions' && <CompareVersionsTab versions={versions} analyses={analyses} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 1: Resume Versions
// ---------------------------------------------------------------------------
function ResumeVersionsTab({ registerNumber, versions, setVersions, analyses, onCheckAts, notify }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const described = validateAndDescribeFile(file, 'document');
      let extractedText = '';
      let extractNote = '';
      try {
        const parsed = await extractTextFromResumeFile(file);
        extractedText = parsed.text;
        extractNote = ` (${parsed.format} text extracted)`;
      } catch (parseErr) {
        extractNote = ` — ${parseErr.message}`;
      }

      const name = `Version ${versions.length + 1}`;
      const version = createResumeVersion({
        name,
        fileName: described.name,
        fileUrl: described.objectUrl,
        fileType: described.type,
        resumeText: extractedText,
      });
      setVersions(addResumeVersion(registerNumber, version));
      notify(`Uploaded "${described.name}" as ${name}${extractNote}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function handleDelete(version) {
    setVersions(deleteResumeVersion(registerNumber, version.id));
    notify(`Deleted "${version.name}".`);
  }

  function startRename(version) {
    setRenamingId(version.id);
    setRenameValue(version.name);
  }

  function confirmRename(version) {
    if (renameValue.trim()) {
      setVersions(renameResumeVersion(registerNumber, version.id, renameValue.trim()));
    }
    setRenamingId(null);
  }

  return (
    <div className="ra-panel">
      <label className="ra-upload-box">
        {uploading ? <Loader2 size={18} className="ra-spin" /> : <Upload size={18} />}
        <span>
          {uploading
            ? 'Extracting text from resume...'
            : 'Click to upload a resume (PDF or DOCX, up to 8MB — text is extracted automatically)'}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </label>
      {error && <p className="ra-field-error">{error}</p>}

      {versions.length === 0 ? (
        <div className="ra-empty-state">
          <FileText size={30} strokeWidth={1.5} />
          <h3>No resume versions yet</h3>
          <p>Upload your PDF or DOCX resume to start tracking versions and checking ATS scores.</p>
        </div>
      ) : (
        <div className="ra-version-list">
          {versions.map((v) => {
            const savedScore = analyses[v.id]?.score;
            const hasText = Boolean(v.resumeText && v.resumeText.trim());
            return (
              <div className="ra-version-row" key={v.id}>
                <FileText size={18} className="ra-version-icon" />
                <div className="ra-version-info">
                  {renamingId === v.id ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={() => confirmRename(v)}
                      onKeyDown={(e) => e.key === 'Enter' && confirmRename(v)}
                    />
                  ) : (
                    <div className="ra-version-title-row">
                      <strong>{v.name}</strong>
                      {hasText && <span className="ra-badge-ready">PDF/DOCX Ready</span>}
                      {savedScore !== undefined && (
                        <span className="ra-badge-score">ATS: {savedScore}/100</span>
                      )}
                    </div>
                  )}
                  <span>
                    {v.fileName} &middot; Updated {new Date(v.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="ra-version-actions">
                  <button
                    type="button"
                    className="ra-check-btn"
                    onClick={() => onCheckAts(v)}
                    title="Open in ATS Checker"
                  >
                    <ScanSearch size={13} /> Check ATS
                  </button>
                  <button type="button" className="ra-icon-btn" onClick={() => startRename(v)} title="Rename">
                    <Pencil size={14} />
                  </button>
                  <a className="ra-icon-btn" href={v.fileUrl} download={v.fileName} title="Download">
                    <Download size={14} />
                  </a>
                  <button
                    type="button"
                    className="ra-icon-btn ra-icon-btn-danger"
                    onClick={() => handleDelete(v)}
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 2: ATS Checker (Direct PDF/DOCX Upload + Auto Analysis)
// ---------------------------------------------------------------------------
function AtsCheckerTab({
  registerNumber,
  versions,
  setVersions,
  analyses,
  setAnalyses,
  selectedVersionId,
  setSelectedVersionId,
  notify,
}) {
  const initialVersion = versions.find((v) => v.id === selectedVersionId) || versions[0];
  const [resumeText, setResumeText] = useState(() => initialVersion?.resumeText || '');
  const [uploadedFileMeta, setUploadedFileMeta] = useState(() =>
    initialVersion?.resumeText
      ? { fileName: initialVersion.fileName, format: 'Saved Version', pageCount: null }
      : null
  );
  const [jobDescription, setJobDescription] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [showExtractedText, setShowExtractedText] = useState(false);
  const [result, setResult] = useState(() =>
    initialVersion?.id ? analyses[initialVersion.id] || null : null
  );

  function handleVersionSelect(versionId) {
    setSelectedVersionId(versionId);
    setParseError('');
    const matched = versions.find((v) => v.id === versionId);
    if (matched) {
      if (matched.resumeText) {
        setResumeText(matched.resumeText);
        setUploadedFileMeta({
          fileName: matched.fileName,
          format: 'Saved Version',
          pageCount: null,
        });
        const analysis = analyzeResume(matched.resumeText, jobDescription);
        setResult(analysis);
        setAnalyses(saveAnalysis(registerNumber, matched.id, analysis));
      } else {
        setResumeText('');
        setUploadedFileMeta(null);
        setResult(analyses[matched.id] || null);
      }
    } else {
      setUploadedFileMeta(null);
      setResult(null);
    }
  }

  async function handleDirectPdfUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    setParseError('');

    try {
      const parsed = await extractTextFromResumeFile(file);
      setResumeText(parsed.text);
      setUploadedFileMeta({
        fileName: file.name,
        format: parsed.format,
        pageCount: parsed.pageCount,
      });

      // Save as a new version or attach extracted text to selected version
      let targetVersionId = selectedVersionId;
      if (targetVersionId) {
        setVersions(updateResumeVersionText(registerNumber, targetVersionId, parsed.text));
      } else {
        const described = validateAndDescribeFile(file, 'document');
        const newVersion = createResumeVersion({
          name: `Version ${versions.length + 1}`,
          fileName: described.name,
          fileUrl: described.objectUrl,
          fileType: described.type,
          resumeText: parsed.text,
        });
        setVersions(addResumeVersion(registerNumber, newVersion));
        targetVersionId = newVersion.id;
        setSelectedVersionId(newVersion.id);
      }

      // Automatically analyze and show ATS score immediately!
      const analysis = analyzeResume(parsed.text, jobDescription);
      setResult(analysis);
      if (targetVersionId) {
        setAnalyses(saveAnalysis(registerNumber, targetVersionId, analysis));
      }
      notify(`Extracted "${file.name}" — ATS Score: ${analysis.score}/100`);
    } catch (err) {
      setParseError(err.message);
    } finally {
      setParsing(false);
      e.target.value = '';
    }
  }

  function handleAnalyze() {
    if (!resumeText.trim()) return;
    const analysis = analyzeResume(resumeText, jobDescription);
    setResult(analysis);
    if (selectedVersionId) {
      setVersions(updateResumeVersionText(registerNumber, selectedVersionId, resumeText));
      setAnalyses(saveAnalysis(registerNumber, selectedVersionId, analysis));
    }
    notify(`ATS analysis complete — score ${analysis.score}/100.`);
  }

  return (
    <div className="ra-panel">
      <div className="ra-info-banner">
        <Info size={15} />
        <span>
          Upload your <strong>PDF or DOCX</strong> resume below to automatically extract text and
          calculate your ATS compatibility score right in the browser — no copy-pasting needed.
        </span>
      </div>

      {/* Direct PDF / DOCX Upload Box in ATS Checker */}
      <label className="ra-upload-box">
        {parsing ? <Loader2 size={18} className="ra-spin" /> : <Upload size={18} />}
        <div className="ra-upload-copy">
          <strong>
            {parsing
              ? 'Reading PDF & calculating ATS score...'
              : 'Upload PDF or DOCX Resume for Instant ATS Check'}
          </strong>
          <span>
            Supports text-based PDF, DOCX, and TXT files (up to 8MB). Automatically fills &amp; scores your resume.
          </span>
        </div>
        <input
          type="file"
          accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx,text/plain,.txt"
          onChange={handleDirectPdfUpload}
          disabled={parsing}
        />
      </label>

      {parseError && <p className="ra-field-error">{parseError}</p>}

      {uploadedFileMeta && (
        <div className="ra-extracted-pill">
          <FileCheck2 size={16} />
          <span>
            Loaded <strong>{uploadedFileMeta.fileName}</strong> ({uploadedFileMeta.format}
            {uploadedFileMeta.pageCount ? ` • ${uploadedFileMeta.pageCount} page(s)` : ''})
          </span>
          <button
            type="button"
            className="ra-toggle-preview-btn"
            onClick={() => setShowExtractedText((s) => !s)}
          >
            {showExtractedText ? (
              <>
                Hide Extracted Text <ChevronUp size={13} />
              </>
            ) : (
              <>
                View / Edit Extracted Text <ChevronDown size={13} />
              </>
            )}
          </button>
        </div>
      )}

      {versions.length > 0 && (
        <label className="ra-field">
          Link or load from saved resume version (optional)
          <select value={selectedVersionId} onChange={(e) => handleVersionSelect(e.target.value)}>
            <option value="">— Upload as new version —</option>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.fileName}) {v.resumeText ? '• Text Ready' : '• No text extracted yet'}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className={showExtractedText || !uploadedFileMeta ? 'ra-form-row' : 'ra-form-single'}>
        {(showExtractedText || !uploadedFileMeta) && (
          <label className="ra-field">
            Extracted / Pasted Resume Text *
            <textarea
              rows={9}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Upload a PDF/DOCX above to populate automatically, or paste plain text here..."
            />
          </label>
        )}

        <label className="ra-field">
          Paste job description (optional, for keyword matching)
          <textarea
            rows={showExtractedText || !uploadedFileMeta ? 9 : 4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description you're applying to, then click Run ATS Check to match keywords..."
          />
        </label>
      </div>

      <button
        type="button"
        className="ra-primary-btn"
        onClick={handleAnalyze}
        disabled={!resumeText.trim() || parsing}
      >
        <ScanSearch size={16} /> {result ? 'Re-Run ATS Check' : 'Run ATS Check'}
      </button>

      {result && <AnalysisReport result={result} />}
    </div>
  );
}

function AnalysisReport({ result }) {
  const scoreClass = result.score >= 75 ? 'good' : result.score >= 50 ? 'ok' : 'poor';
  return (
    <div className="ra-report">
      <div className={`ra-score-circle ra-score-${scoreClass}`}>
        <span className="ra-score-number">{result.score}</span>
        <span className="ra-score-label">/ 100</span>
      </div>

      <div className="ra-report-body">
        <p className="ra-disclaimer">{result.disclaimer}</p>

        <h4>Score Breakdown</h4>
        <div className="ra-breakdown-list">
          {result.breakdown.map((b) => (
            <div className="ra-breakdown-row" key={b.label}>
              <div className="ra-breakdown-top">
                <span>{b.label}</span>
                <strong>
                  {b.points}/{b.max}
                </strong>
              </div>
              <div className="ra-bar-track">
                <div className="ra-bar-fill" style={{ width: `${(b.points / b.max) * 100}%` }} />
              </div>
              <p>{b.detail}</p>
            </div>
          ))}
        </div>

        {result.formattingIssues.length > 0 && (
          <>
            <h4>Formatting &amp; Spelling Checks</h4>
            <ul className="ra-issue-list">
              {result.formattingIssues.map((issue, i) => (
                <li key={i}>
                  <XCircle size={14} /> {issue}
                </li>
              ))}
            </ul>
          </>
        )}

        {result.keywordMatch.missing.length > 0 && (
          <>
            <h4>Missing Keywords from Job Description</h4>
            <div className="ra-keyword-pills">
              {result.keywordMatch.missing.slice(0, 20).map((kw) => (
                <span key={kw} className="ra-kw-missing">
                  {kw}
                </span>
              ))}
            </div>
          </>
        )}

        {result.keywordMatch.matched.length > 0 && (
          <>
            <h4>Matched Keywords</h4>
            <div className="ra-keyword-pills">
              {result.keywordMatch.matched.slice(0, 20).map((kw) => (
                <span key={kw} className="ra-kw-matched">
                  <CheckCircle2 size={11} /> {kw}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab 3: Compare Versions
// ---------------------------------------------------------------------------
function CompareVersionsTab({ versions, analyses }) {
  const [leftId, setLeftId] = useState(versions[0]?.id || '');
  const [rightId, setRightId] = useState(versions[1]?.id || '');

  const left = versions.find((v) => v.id === leftId);
  const right = versions.find((v) => v.id === rightId);

  if (versions.length < 2) {
    return (
      <div className="ra-panel">
        <div className="ra-empty-state">
          <GitCompareArrows size={30} strokeWidth={1.5} />
          <h3>Need at least two versions to compare</h3>
          <p>Upload another resume version from the &ldquo;Resume Versions&rdquo; tab.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ra-panel">
      <div className="ra-compare-selectors">
        <select value={leftId} onChange={(e) => setLeftId(e.target.value)}>
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <GitCompareArrows size={18} />
        <select value={rightId} onChange={(e) => setRightId(e.target.value)}>
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      <div className="ra-compare-grid">
        {[left, right].map((v, idx) => {
          const score = v ? analyses[v.id]?.score : undefined;
          return (
            <div className="ra-compare-card" key={idx}>
              {v ? (
                <>
                  <h3>{v.name}</h3>
                  <p className="ra-compare-file">{v.fileName}</p>
                  <p className="ra-compare-date">
                    Updated {new Date(v.updatedAt).toLocaleDateString()}
                  </p>
                  {score !== undefined && (
                    <p className="ra-compare-score">ATS Score: {score}/100</p>
                  )}
                  <a className="ra-secondary-btn" href={v.fileUrl} download={v.fileName}>
                    <Download size={14} /> Download
                  </a>
                </>
              ) : (
                <p className="ra-compare-empty">Select a version</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
