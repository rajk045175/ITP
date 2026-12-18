import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Code2,
  Download,
  Play,
  Square,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Trash2,
  Wand2,
  FolderPlus,
  FilePlus,
  FileCode,
  Folder,
  Pencil,
  RefreshCw,
  Terminal,
  Bug,
  CheckCircle2,
  AlertCircle,
  Columns2,
  History as HistoryIcon,
} from 'lucide-react';
import {
  COMPILER_MODES,
  LANGUAGES,
  FRONTEND_TECHS,
  SINGLE_FILE_TEMPLATES,
  INITIAL_MULTI_FILES,
  INITIAL_WEB_CODE,
  FRONTEND_TECH_TEMPLATES,
} from '../../data/ideTemplates';
import { renderHighlightedCode } from './syntaxHighlight';
import VersionHistoryPanel from './VersionHistoryPanel';
import { executeCode } from '../../utils/codeRunner';
import './OpenIdePage.css';

const PLAYGROUND_EXERCISES = [
  {
    id: 'pg-1',
    title: '1. Greeting & Variables (Python)',
    language: 'python',
    prompt: 'Print "Hello, First-Year Coder!" using Python.',
    expectedOutput: 'Hello, First-Year Coder!',
    starter: `# Beginner Exercise 1\nmessage = "Hello, First-Year Coder!"\nprint(message)\n`,
  },
  {
    id: 'pg-2',
    title: '2. Sum of Two Numbers (C)',
    language: 'c',
    prompt: 'Compute 14 + 28 in C and print 42.',
    expectedOutput: '42',
    starter: `#include <stdio.h>\n\nint main() {\n    int a = 14, b = 28;\n    printf("%d\\n", a + b);\n    return 0;\n}\n`,
  },
  {
    id: 'pg-3',
    title: '3. Even or Odd Check (Java)',
    language: 'java',
    prompt: 'Check if num = 18 is even and print "Even".',
    expectedOutput: 'Even',
    starter: `public class Main {\n    public static void main(String[] args) {\n        int num = 18;\n        if (num % 2 == 0) {\n            System.out.println("Even");\n        } else {\n            System.out.println("Odd");\n        }\n    }\n}\n`,
  },
  {
    id: 'pg-4',
    title: '4. Factorial Loop (JavaScript)',
    language: 'javascript',
    prompt: 'Calculate 5! (1 * 2 * 3 * 4 * 5) and log 120.',
    expectedOutput: '120',
    starter: `let fact = 1;\nfor (let i = 1; i <= 5; i++) {\n  fact = fact * i;\n}\nconsole.log(fact);\n`,
  },
];

export default function OpenIdePage({
  onNotify,
  student,
  exerciseId = 'open-ide',
  playgroundMode = false,
  solvedExercises = [],
  onSolveExercise,
}) {
  const [selectedPgExId, setSelectedPgExId] = useState(PLAYGROUND_EXERCISES[0].id);
  const [compilerMode, setCompilerMode] = useState('Single File Compiler');
  const [language, setLanguage] = useState('javascript');
  const [frontendTech, setFrontendTech] = useState('vanilla');
  const [ideTheme, setIdeTheme] = useState('dark'); // 'dark' | 'light'
  const [workspaceTab, setWorkspaceTab] = useState('Program'); // 'Program' | 'Debug' | 'Debug Result'
  const [isExpanded, setIsExpanded] = useState(false);
  const [splitWideEditor, setSplitWideEditor] = useState(false);

  // Single File state
  const [singleCodeByLang, setSingleCodeByLang] = useState(SINGLE_FILE_TEMPLATES);

  // Multi File state
  const [multiFiles, setMultiFiles] = useState(INITIAL_MULTI_FILES);
  const [folders, setFolders] = useState(['src']);
  const [activeFileId, setActiveFileId] = useState('f-1');
  const [renamingFileId, setRenamingFileId] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');

  // Web / Frontend Tech state
  const [webCode, setWebCode] = useState(INITIAL_WEB_CODE);
  const [activeWebTab, setActiveWebTab] = useState('html');
  const [previewKey, setPreviewKey] = useState(0);

  // Execution & Console state
  const [stdinText, setStdinText] = useState('');
  const [execStatus, setExecStatus] = useState('idle'); // 'idle' | 'running' | 'success' | 'error'
  const [outputLines, setOutputLines] = useState([
    'NeoPAT Open IDE ready. Click Run to execute JavaScript or preview HTML/CSS/JS.',
  ]);
  const [debugInfo, setDebugInfo] = useState(null);
  const stopFlagRef = useRef(false);
  const highlightRef = useRef(null);
  const textareaRef = useRef(null);
  const hasEditedRef = useRef(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);

  const activeLangObj =
    LANGUAGES.find((l) => l.id === language) || LANGUAGES[0];

  const activeMultiFile =
    multiFiles.find((f) => f.id === activeFileId) || multiFiles[0];

  const isWebMode =
    compilerMode === 'HTML/CSS/JS' || compilerMode === 'Frontend Technology';

  // Determine current editor text & setter
  let currentCode = '';
  if (compilerMode === 'Single File Compiler') {
    currentCode = singleCodeByLang[language] ?? '';
  } else if (compilerMode === 'Multi File Compiler') {
    currentCode = activeMultiFile?.content ?? '';
  } else {
    currentCode = webCode[activeWebTab] ?? '';
  }

  const studentId = student?.registerNumber || 'guest';
  const historyLangKey = isWebMode
    ? activeWebTab
    : compilerMode === 'Multi File Compiler'
    ? `multi_${activeMultiFile?.name || language}`
    : language;
  const historyStorageKey = `neopat_ide_history_${studentId}_${exerciseId}_${historyLangKey}`;

  const [versions, setVersions] = useState(() => {
    try {
      const raw = localStorage.getItem(historyStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(historyStorageKey);
      setVersions(raw ? JSON.parse(raw) : []);
    } catch {
      setVersions([]);
    }
    hasEditedRef.current = false;
  }, [historyStorageKey]);

  const saveSnapshot = useCallback(
    (codeToSave, source = 'auto', silent = false) => {
      if (typeof codeToSave !== 'string') return false;
      const latest = versions[versions.length - 1];
      if (latest && latest.code === codeToSave) {
        if (!silent && onNotify) {
          onNotify('No changes since the last saved version.');
        }
        return false;
      }

      const nextNum =
        versions.reduce((max, v) => Math.max(max, v.versionNumber || 0), 0) + 1;
      const entry = {
        id: `ver-${Date.now()}-${nextNum}`,
        versionNumber: nextNum,
        language: historyLangKey,
        languageLabel: isWebMode ? activeWebTab.toUpperCase() : activeLangObj.name,
        timestamp: new Date().toISOString(),
        code: codeToSave,
        source,
      };
      const nextList = [...versions, entry];
      setVersions(nextList);
      try {
        localStorage.setItem(historyStorageKey, JSON.stringify(nextList));
      } catch {
        // Ignore storage quota errors
      }
      if (!silent && onNotify) {
        onNotify(`Saved v${nextNum} (${entry.languageLabel}).`);
      }
      return true;
    },
    [versions, historyStorageKey, historyLangKey, isWebMode, activeWebTab, activeLangObj.name, onNotify]
  );

  // Periodic automatic snapshot every 15s when code has been edited
  useEffect(() => {
    const timer = setInterval(() => {
      if (hasEditedRef.current) {
        saveSnapshot(currentCode, 'auto', true);
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [currentCode, saveSnapshot]);

  function updateCurrentCode(nextVal) {
    hasEditedRef.current = true;
    if (compilerMode === 'Single File Compiler') {
      setSingleCodeByLang((prev) => ({ ...prev, [language]: nextVal }));
    } else if (compilerMode === 'Multi File Compiler' && activeMultiFile) {
      setMultiFiles((prev) =>
        prev.map((f) => (f.id === activeMultiFile.id ? { ...f, content: nextVal } : f))
      );
    } else {
      setWebCode((prev) => ({ ...prev, [activeWebTab]: nextVal }));
    }
  }

  function handleRestoreVersion(version) {
    if (!version) return;
    if (currentCode.trim().length > 0) {
      saveSnapshot(currentCode, 'auto', true);
    }
    updateCurrentCode(version.code);
    if (onNotify) {
      onNotify(`Restored v${version.versionNumber} (${version.languageLabel}) into editor.`);
    }
  }

  function handleLanguageChange(nextLang) {
    setLanguage(nextLang);
    setExecStatus('idle');
    const langMeta = LANGUAGES.find((l) => l.id === nextLang);
    if (langMeta && onNotify) {
      onNotify(`Switched editor to ${langMeta.name} (.${langMeta.ext})`);
    }
  }

  function handleEditorScroll(e) {
    if (highlightRef.current) {
      highlightRef.current.scrollTop = e.target.scrollTop;
      highlightRef.current.scrollLeft = e.target.scrollLeft;
    }
  }

  function handleFrontendTechChange(nextTech) {
    setFrontendTech(nextTech);
    const tpl = FRONTEND_TECH_TEMPLATES[nextTech];
    if (tpl) {
      setWebCode(tpl);
      setPreviewKey((k) => k + 1);
    }
  }

  function handleEditorKeyDown(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated =
        currentCode.substring(0, start) + '  ' + currentCode.substring(end);
      updateCurrentCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  }

  function handleFormatCode() {
    const formatted = currentCode
      .split('\n')
      .map((line) => line.replace(/\s+$/g, ''))
      .join('\n')
      .trimEnd()
      .concat('\n');
    updateCurrentCode(formatted);
    onNotify('Code formatted.');
  }

  function handleClearEditor() {
    updateCurrentCode('');
    onNotify('Editor cleared.');
  }

  function handleDownloadCode() {
    let filename = 'solution.js';
    let content = currentCode;

    if (compilerMode === 'Single File Compiler') {
      const langObj = LANGUAGES.find((l) => l.id === language);
      filename = `Main.${langObj?.ext || 'txt'}`;
    } else if (compilerMode === 'Multi File Compiler' && activeMultiFile) {
      filename = activeMultiFile.name;
    } else {
      filename = 'index.html';
      content = `<!doctype html>\n<html>\n<head>\n<style>\n${webCode.css}\n</style>\n</head>\n<body>\n${webCode.html}\n<script>\n${webCode.js}\n</script>\n</body>\n</html>`;
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${filename}`);
  }

  function handleRun() {
    stopFlagRef.current = false;

    if (isWebMode) {
      setPreviewKey((k) => k + 1);
      setExecStatus('success');
      setOutputLines(['Live preview refreshed.']);
      return;
    }

    const activeLang =
      compilerMode === 'Multi File Compiler'
        ? activeMultiFile?.name.endsWith('.js')
          ? 'javascript'
          : 'other'
        : language;

    if (!['javascript', 'python', 'c', 'java'].includes(activeLang)) {
      setExecStatus('error');
      setOutputLines([
        `Client-side browser runtime cannot compile ${activeLang.toUpperCase()} natively.`,
        'Switch to C, Python, Java, JavaScript, or HTML/CSS/JS for live execution.',
      ]);
      return;
    }

    setExecStatus('running');
    const res = executeCode(activeLang, currentCode, stdinText);
    if (stopFlagRef.current) return;

    setExecStatus(res.status);
    setOutputLines(res.outputLines);
    setDebugInfo({
      runtime: res.runtime,
      durationMs: `${res.elapsedMs} ms`,
      stdinBytes: stdinText.length,
      linesExecuted: currentCode.split('\n').length,
      status: res.status === 'success' ? 'Exited cleanly (0)' : res.outputLines[0],
    });

    if (playgroundMode && res.status === 'success' && onSolveExercise) {
      const activeEx = PLAYGROUND_EXERCISES.find((e) => e.id === selectedPgExId);
      const outText = res.outputLines.join('\n').trim();
      if (activeEx && outText.includes(activeEx.expectedOutput)) {
        onSolveExercise(activeEx.id);
        onNotify?.(`Exercise "${activeEx.title}" validated! (+35 XP)`);
      }
    }
  }

  function handleStop() {
    stopFlagRef.current = true;
    setExecStatus('idle');
    setOutputLines((prev) => [...prev, '[Execution stopped by user]']);
  }

  // Multi-file explorer actions
  function handleCreateFile() {
    const newId = `f-${Date.now()}`;
    const newFile = {
      id: newId,
      name: `file_${multiFiles.length + 1}.js`,
      folder: folders[0] || 'root',
      content: `// New file\nconsole.log("Running new file");\n`,
    };
    setMultiFiles((prev) => [...prev, newFile]);
    setActiveFileId(newId);
  }

  function handleCreateFolder() {
    const folderName = `folder_${folders.length + 1}`;
    setFolders((prev) => [...prev, folderName]);
    onNotify(`Created folder "${folderName}"`);
  }

  function handleDeleteFile(id) {
    if (multiFiles.length <= 1) {
      onNotify('At least one file must remain open.');
      return;
    }
    const nextFiles = multiFiles.filter((f) => f.id !== id);
    setMultiFiles(nextFiles);
    if (activeFileId === id && nextFiles[0]) {
      setActiveFileId(nextFiles[0].id);
    }
  }

  function commitRename(id) {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      setMultiFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, name: trimmed } : f))
      );
    }
    setRenamingFileId(null);
  }

  const lineCount = Math.max(1, currentCode.split('\n').length);

  const webSrcDoc = `<!doctype html>
<html>
<head>
<style>${webCode.css}</style>
</head>
<body>
${webCode.html}
<script>
try {
${webCode.js}
} catch (e) {
  document.body.insertAdjacentHTML('beforeend', '<pre style="color:#dc2626;padding:8px;">' + e.message + '</pre>');
}
</script>
</body>
</html>`;

  function handleLoadPlaygroundExercise(ex) {
    setSelectedPgExId(ex.id);
    setCompilerMode('Single File Compiler');
    setLanguage(ex.language);
    setSingleCodeByLang((prev) => ({ ...prev, [ex.language]: ex.starter }));
    setExecStatus('idle');
    setOutputLines([`Loaded exercise: ${ex.title}. Click Run to validate.`]);
  }

  return (
    <div
      className={`ide-shell ${ideTheme === 'light' ? 'theme-light' : 'theme-dark'} ${
        isExpanded ? 'expanded' : ''
      }`}
    >
      {playgroundMode && (
        <div
          style={{
            padding: '10px 14px',
            background: '#0f172a',
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            color: '#e2e8f0',
            fontSize: 12.5,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <strong style={{ color: '#93c5fd' }}>Beginner Exercises:</strong>
            {PLAYGROUND_EXERCISES.map((ex) => {
              const solved = solvedExercises.includes(ex.id);
              const active = selectedPgExId === ex.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleLoadPlaygroundExercise(ex)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: active ? '1px solid #3b82f6' : '1px solid #334155',
                    background: active ? '#1d4ed8' : '#1e293b',
                    color: '#ffffff',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  {ex.title} {solved ? '✓' : ''}
                </button>
              );
            })}
          </div>
          <span style={{ color: '#94a3b8' }}>
            {PLAYGROUND_EXERCISES.find((e) => e.id === selectedPgExId)?.prompt}
          </span>
        </div>
      )}

      {/* Top IDE Navigation Bar */}
      <div className="ide-top-bar">
        <div className="ide-top-left">
          <span className="ide-brand-badge">
            <Code2 size={17} />
          </span>
          <div>
            <h1 className="ide-title">{playgroundMode ? 'Coding Playground' : 'Open IDE'}</h1>
          </div>

          <select
            className="ide-select mode-select"
            value={compilerMode}
            onChange={(e) => setCompilerMode(e.target.value)}
            aria-label="Select compiler type"
          >
            {COMPILER_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="ide-top-right">
          <button
            type="button"
            className="ide-btn-ghost"
            onClick={handleDownloadCode}
          >
            <Download size={14} />
            <span>Code Download</span>
          </button>

          {!isWebMode && (
            <>
              <button
                type="button"
                className="ide-btn-run"
                onClick={handleRun}
              >
                <Play size={13} fill="currentColor" />
                <span>Run</span>
              </button>
              <button
                type="button"
                className="ide-btn-stop"
                onClick={handleStop}
                title="Stop Execution"
              >
                <Square size={12} fill="currentColor" />
                <span>Stop</span>
              </button>
            </>
          )}

          {isWebMode && (
            <button
              type="button"
              className="ide-btn-run"
              onClick={() => {
                setPreviewKey((k) => k + 1);
                setExecStatus('success');
              }}
            >
              <RefreshCw size={13} />
              <span>Refresh Preview</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Sub-Toolbar */}
      <div className="ide-sub-toolbar">
        <div className="ide-sub-tabs" role="tablist">
          {['Program', 'Debug', 'Debug Result'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={workspaceTab === tab}
              className={`ide-sub-tab ${workspaceTab === tab ? 'active' : ''}`}
              onClick={() => setWorkspaceTab(tab)}
            >
              {tab === 'Debug' && <Bug size={13} />}
              <span>{tab}</span>
            </button>
          ))}
        </div>

        <div className="ide-sub-controls">
          {(compilerMode === 'Single File Compiler' ||
            compilerMode === 'Multi File Compiler') && (
            <>
              <span className="ide-lang-pill" title="Active Language Mode">
                {activeLangObj.name} (.{activeLangObj.ext})
              </span>
              <select
                className="ide-select"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Programming language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </>
          )}

          {compilerMode === 'Frontend Technology' && (
            <select
              className="ide-select"
              value={frontendTech}
              onChange={(e) => handleFrontendTechChange(e.target.value)}
              aria-label="Frontend technology"
            >
              {FRONTEND_TECHS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="ide-icon-tool"
            onClick={() => setShowVersionHistory(true)}
            title="Code Version History"
          >
            <HistoryIcon size={14} />
            <span>History</span>
          </button>

          <button
            type="button"
            className="ide-icon-tool"
            onClick={handleFormatCode}
            title="Format Code"
          >
            <Wand2 size={14} />
            <span>Format</span>
          </button>

          <button
            type="button"
            className="ide-icon-tool"
            onClick={handleClearEditor}
            title="Clear Editor"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>

          <button
            type="button"
            className="ide-icon-tool"
            onClick={() => setSplitWideEditor((p) => !p)}
            title="Adjust Editor / Output Split"
          >
            <Columns2 size={14} />
          </button>

          <button
            type="button"
            className="ide-icon-tool"
            onClick={() => setIdeTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title="Toggle Light / Dark IDE Theme"
          >
            {ideTheme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button
            type="button"
            className="ide-icon-tool"
            onClick={() => setIsExpanded((p) => !p)}
            title={isExpanded ? 'Collapse Editor' : 'Expand Editor'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div
        className={`ide-workspace-grid ${
          compilerMode === 'Multi File Compiler' ? 'with-explorer' : ''
        } ${splitWideEditor ? 'wide-editor' : ''}`}
      >
        {/* Multi-File Explorer Sidebar */}
        {compilerMode === 'Multi File Compiler' && (
          <aside className="ide-explorer" aria-label="File Explorer">
            <div className="ide-explorer-head">
              <span>EXPLORER</span>
              <div className="ide-explorer-actions">
                <button
                  type="button"
                  onClick={handleCreateFile}
                  title="New File"
                  aria-label="New File"
                >
                  <FilePlus size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleCreateFolder}
                  title="New Folder"
                  aria-label="New Folder"
                >
                  <FolderPlus size={14} />
                </button>
              </div>
            </div>

            <div className="ide-explorer-tree">
              {folders.map((folder) => (
                <div key={folder} className="ide-folder-group">
                  <div className="ide-folder-row">
                    <Folder size={13} />
                    <span>{folder}</span>
                  </div>
                  {multiFiles
                    .filter((f) => f.folder === folder)
                    .map((file) => (
                      <div
                        key={file.id}
                        className={`ide-file-row ${
                          activeFileId === file.id ? 'active' : ''
                        }`}
                        onClick={() => setActiveFileId(file.id)}
                      >
                        <FileCode size={13} />
                        {renamingFileId === file.id ? (
                          <input
                            className="ide-rename-input"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => commitRename(file.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename(file.id);
                            }}
                            autoFocus
                          />
                        ) : (
                          <span className="ide-file-name">{file.name}</span>
                        )}
                        <div
                          className="ide-file-ops"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingFileId(file.id);
                              setRenameDraft(file.name);
                            }}
                            title="Rename"
                          >
                            <Pencil size={11} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFile(file.id)}
                            title="Delete"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ))}

              {multiFiles
                .filter((f) => !folders.includes(f.folder))
                .map((file) => (
                  <div
                    key={file.id}
                    className={`ide-file-row ${
                      activeFileId === file.id ? 'active' : ''
                    }`}
                    onClick={() => setActiveFileId(file.id)}
                  >
                    <FileCode size={13} />
                    <span className="ide-file-name">{file.name}</span>
                    <div
                      className="ide-file-ops"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => handleDeleteFile(file.id)}
                        title="Delete"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </aside>
        )}

        {/* Code Editor Pane */}
        <section className="ide-editor-pane">
          {isWebMode ? (
            <div className="ide-file-tabs">
              {[
                { id: 'html', label: 'index.html' },
                { id: 'css', label: 'styles.css' },
                { id: 'js', label: 'script.js' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`ide-file-tab ${activeWebTab === t.id ? 'active' : ''}`}
                  onClick={() => setActiveWebTab(t.id)}
                >
                  <FileCode size={13} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          ) : compilerMode === 'Multi File Compiler' ? (
            <div className="ide-file-tabs">
              {multiFiles.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  className={`ide-file-tab ${activeFileId === file.id ? 'active' : ''}`}
                  onClick={() => setActiveFileId(file.id)}
                >
                  <FileCode size={13} />
                  <span>{file.name}</span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="ide-code-surface">
            <div className="ide-gutter" aria-hidden="true">
              {Array.from({ length: lineCount }).map((_, idx) => (
                <span key={idx}>{idx + 1}</span>
              ))}
            </div>

            <div className="ide-editor-stack">
              <pre
                ref={highlightRef}
                className="ide-highlight-layer"
                aria-hidden="true"
              >
                {renderHighlightedCode(
                  currentCode,
                  isWebMode
                    ? activeWebTab === 'js'
                      ? 'javascript'
                      : 'javascript'
                    : compilerMode === 'Multi File Compiler'
                    ? activeMultiFile?.name.endsWith('.py')
                      ? 'python'
                      : activeMultiFile?.name.endsWith('.java')
                      ? 'java'
                      : activeMultiFile?.name.endsWith('.cpp')
                      ? 'cpp'
                      : activeMultiFile?.name.endsWith('.c')
                      ? 'c'
                      : 'javascript'
                    : language
                )}
                {'\n'}
              </pre>
              <textarea
                ref={textareaRef}
                className="ide-textarea has-highlight"
                value={currentCode}
                onChange={(e) => updateCurrentCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                aria-label="Code Editor"
              />
            </div>
          </div>
        </section>

        {/* Right Output / Live Preview Pane */}
        <section className="ide-output-pane">
          {isWebMode ? (
            <div className="ide-preview-wrap">
              <div className="ide-pane-header">
                <span>LIVE PREVIEW</span>
                <button
                  type="button"
                  className="ide-mini-action"
                  onClick={() => setPreviewKey((k) => k + 1)}
                >
                  <RefreshCw size={12} />
                  <span>Refresh</span>
                </button>
              </div>
              <iframe
                key={previewKey}
                title="Live HTML CSS JS Preview"
                srcDoc={webSrcDoc}
                sandbox="allow-scripts"
                className="ide-preview-iframe"
              />
            </div>
          ) : workspaceTab === 'Debug' || workspaceTab === 'Debug Result' ? (
            <div className="ide-console-wrap">
              <div className="ide-pane-header">
                <span>{workspaceTab.toUpperCase()}</span>
              </div>
              <div className="ide-debug-body">
                {debugInfo ? (
                  <div className="ide-debug-grid">
                    <div>
                      <label>Runtime</label>
                      <strong>{debugInfo.runtime}</strong>
                    </div>
                    <div>
                      <label>Execution Time</label>
                      <strong>{debugInfo.durationMs}</strong>
                    </div>
                    <div>
                      <label>Lines Scanned</label>
                      <strong>{debugInfo.linesExecuted}</strong>
                    </div>
                    <div>
                      <label>Status</label>
                      <strong>{debugInfo.status}</strong>
                    </div>
                  </div>
                ) : (
                  <p className="ide-debug-empty">
                    Run your program to inspect execution timing and debug status.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="ide-console-wrap">
              <div className="ide-stdin-box">
                <div className="ide-pane-header">
                  <span>INPUT (STDIN)</span>
                </div>
                <textarea
                  className="ide-stdin-input"
                  value={stdinText}
                  onChange={(e) => setStdinText(e.target.value)}
                  placeholder="Enter custom standard input..."
                  rows={3}
                />
              </div>

              <div className="ide-console-box">
                <div className="ide-pane-header">
                  <div className="ide-status-group">
                    <Terminal size={13} />
                    <span>OUTPUT CONSOLE</span>
                    {execStatus === 'success' && (
                      <span className="ide-exec-badge success">
                        <CheckCircle2 size={12} /> Success
                      </span>
                    )}
                    {execStatus === 'error' && (
                      <span className="ide-exec-badge error">
                        <AlertCircle size={12} /> Error
                      </span>
                    )}
                    {execStatus === 'running' && (
                      <span className="ide-exec-badge running">Running...</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="ide-mini-action"
                    onClick={() => {
                      setOutputLines([]);
                      setExecStatus('idle');
                    }}
                  >
                    Clear Output
                  </button>
                </div>

                <pre className="ide-console-output">
                  {outputLines.length > 0
                    ? outputLines.join('\n')
                    : 'Output cleared.'}
                </pre>
              </div>
            </div>
          )}
        </section>
      </div>

      <VersionHistoryPanel
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        ideTheme={ideTheme}
        languageLabel={isWebMode ? activeWebTab.toUpperCase() : activeLangObj.name}
        versions={versions}
        onSaveVersion={() => saveSnapshot(currentCode, 'manual', false)}
        onRestoreVersion={handleRestoreVersion}
      />
    </div>
  );
}
