import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  BarChart2,
  Search,
  Layers,
} from 'lucide-react';

function buildSortSteps(arrInput, algo) {
  const arr = [...arrInput];
  const steps = [
    {
      arr: [...arr],
      active: [],
      sorted: [],
      desc: `Initial array: [${arr.join(', ')}]`,
    },
  ];
  const n = arr.length;
  const sortedSet = new Set();

  if (algo === 'bubble') {
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n - i - 1; j += 1) {
        steps.push({
          arr: [...arr],
          active: [j, j + 1],
          sorted: [...sortedSet],
          desc: `Comparing index ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})`,
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push({
            arr: [...arr],
            active: [j, j + 1],
            sorted: [...sortedSet],
            desc: `Swapped ${arr[j + 1]} and ${arr[j]}`,
          });
        }
      }
      sortedSet.add(n - i - 1);
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < n; i += 1) {
      let minIdx = i;
      for (let j = i + 1; j < n; j += 1) {
        steps.push({
          arr: [...arr],
          active: [minIdx, j],
          sorted: [...sortedSet],
          desc: `Checking if ${arr[j]} < current min ${arr[minIdx]}`,
        });
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      }
      sortedSet.add(i);
      steps.push({
        arr: [...arr],
        active: [i],
        sorted: [...sortedSet],
        desc: `Placed ${arr[i]} at index ${i}`,
      });
    }
  } else {
    // insertion
    sortedSet.add(0);
    for (let i = 1; i < n; i += 1) {
      const key = arr[i];
      let j = i - 1;
      steps.push({
        arr: [...arr],
        active: [i],
        sorted: [...sortedSet],
        desc: `Inserting ${key} into sorted prefix`,
      });
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        j -= 1;
        steps.push({
          arr: [...arr],
          active: [j + 1],
          sorted: [...sortedSet],
          desc: `Shifting ${arr[j + 2]} right`,
        });
      }
      arr[j + 1] = key;
      sortedSet.add(i);
    }
  }

  steps.push({
    arr: [...arr],
    active: [],
    sorted: arr.map((_, idx) => idx),
    done: true,
    desc: `Sort complete: [${arr.join(', ')}]`,
  });
  return steps;
}

function buildSearchSteps(rawArr, target, mode) {
  const arr = mode === 'binary' ? [...rawArr].sort((a, b) => a - b) : [...rawArr];
  const steps = [];
  if (mode === 'linear') {
    for (let i = 0; i < arr.length; i += 1) {
      const found = arr[i] === target;
      steps.push({
        arr,
        active: [i],
        foundIdx: found ? i : -1,
        desc: found
          ? `Found target ${target} at index ${i}!`
          : `Checking index ${i} (${arr[i]} != ${target})`,
      });
      if (found) return steps;
    }
    steps.push({ arr, active: [], foundIdx: -1, desc: `Target ${target} not found in array.` });
    return steps;
  }

  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) {
      steps.push({
        arr,
        active: [mid],
        range: [low, high],
        foundIdx: mid,
        desc: `Binary Search found ${target} at sorted index ${mid}!`,
      });
      return steps;
    }
    steps.push({
      arr,
      active: [mid],
      range: [low, high],
      foundIdx: -1,
      desc:
        arr[mid] < target
          ? `mid=${mid} (${arr[mid]}) < ${target} → search right half [${mid + 1}..${high}]`
          : `mid=${mid} (${arr[mid]}) > ${target} → search left half [${low}..${mid - 1}]`,
    });
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  steps.push({ arr, active: [], foundIdx: -1, desc: `Target ${target} not in sorted array.` });
  return steps;
}

export default function DsaArenaLab({
  completedMissions = [],
  onCompleteMission,
}) {
  const [arenaTab, setArenaTab] = useState('sort'); // 'sort' | 'search' | 'structures'
  const [arrayText, setArrayText] = useState('42, 17, 8, 65, 29, 12');
  const [sortAlgo, setSortAlgo] = useState('bubble');
  const [searchMode, setSearchMode] = useState('binary');
  const [searchTarget, setSearchTarget] = useState('29');

  const parsedArr = arrayText
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !Number.isNaN(n))
    .slice(0, 12);
  const safeArr = parsedArr.length >= 3 ? parsedArr : [42, 17, 8, 65, 29, 12];

  const [steps, setSteps] = useState(() => buildSortSteps(safeArr, 'bubble'));
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Data structures sandbox state
  const [structType, setStructType] = useState('stack'); // 'stack' | 'queue' | 'list' | 'tree'
  const [structItems, setStructItems] = useState([12, 24, 36]);
  const [structInput, setStructInput] = useState('48');

  useEffect(() => {
    setPlaying(false);
    setStepIdx(0);
    if (arenaTab === 'sort') {
      setSteps(buildSortSteps(safeArr, sortAlgo));
    } else if (arenaTab === 'search') {
      setSteps(buildSearchSteps(safeArr, Number(searchTarget) || 29, searchMode));
    }
  }, [arenaTab, arrayText, sortAlgo, searchMode, searchTarget]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  const currentStep = steps[stepIdx] || steps[0];
  const maxVal = Math.max(...(currentStep?.arr || [10]), 1);

  // Mission checks
  useEffect(() => {
    if (
      arenaTab === 'sort' &&
      currentStep?.done &&
      safeArr.length >= 6 &&
      !completedMissions.includes('mission-01')
    ) {
      onCompleteMission('mission-01');
    }
    if (
      arenaTab === 'search' &&
      searchMode === 'binary' &&
      currentStep?.foundIdx >= 0 &&
      !completedMissions.includes('mission-02')
    ) {
      onCompleteMission('mission-02');
    }
  }, [stepIdx, arenaTab, searchMode]);

  function handleRandomize() {
    const rand = Array.from({ length: 7 }, () => Math.floor(Math.random() * 85) + 10);
    setArrayText(rand.join(', '));
  }

  function handleStructAdd() {
    const val = parseInt(structInput, 10);
    if (Number.isNaN(val)) return;
    setStructItems((prev) => [...prev.slice(-7), val]);
    setStructInput(String(val + 10));
  }

  function handleStructRemove() {
    if (structItems.length === 0) return;
    if (structType === 'stack') {
      setStructItems((prev) => prev.slice(0, -1));
    } else {
      setStructItems((prev) => prev.slice(1));
    }
  }

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${arenaTab === 'sort' ? 'active' : ''}`}
            onClick={() => setArenaTab('sort')}
          >
            <BarChart2 size={15} /> Sorting Arena
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${arenaTab === 'search' ? 'active' : ''}`}
            onClick={() => setArenaTab('search')}
          >
            <Search size={15} /> Searching Lab
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${arenaTab === 'structures' ? 'active' : ''}`}
            onClick={() => setArenaTab('structures')}
          >
            <Layers size={15} /> Data Structures Sandbox
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('mission-01') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 01: Sort {completedMissions.includes('mission-01') ? '✓' : '(Pending)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('mission-02') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 02: Binary Search {completedMissions.includes('mission-02') ? '✓' : '(Pending)'}
          </span>
        </div>
      </div>

      {(arenaTab === 'sort' || arenaTab === 'search') && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group">
              <label>Input Array</label>
              <input
                type="text"
                value={arrayText}
                onChange={(e) => setArrayText(e.target.value)}
                className="cx-text-input"
              />
              <button type="button" className="fy-btn fy-btn-secondary" onClick={handleRandomize}>
                <Shuffle size={14} /> Random
              </button>
            </div>

            {arenaTab === 'sort' ? (
              <div className="cx-input-group">
                <label>Algorithm</label>
                <select
                  value={sortAlgo}
                  onChange={(e) => setSortAlgo(e.target.value)}
                  className="cx-select"
                >
                  <option value="bubble">Bubble Sort</option>
                  <option value="selection">Selection Sort</option>
                  <option value="insertion">Insertion Sort</option>
                </select>
              </div>
            ) : (
              <div className="cx-input-group">
                <label>Mode &amp; Target</label>
                <select
                  value={searchMode}
                  onChange={(e) => setSearchMode(e.target.value)}
                  className="cx-select"
                >
                  <option value="binary">Binary Search</option>
                  <option value="linear">Linear Search</option>
                </select>
                <input
                  type="number"
                  value={searchTarget}
                  onChange={(e) => setSearchTarget(e.target.value)}
                  className="cx-text-input"
                  style={{ width: 80 }}
                />
              </div>
            )}
          </div>

          <div className="cx-playback-row">
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              disabled={stepIdx >= steps.length - 1}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.min(steps.length - 1, s + 1));
              }}
            >
              <SkipForward size={14} /> Step
            </button>
            <button
              type="button"
              className="fy-btn fy-btn-secondary"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <span className="fy-badge fy-badge-blue" style={{ marginLeft: 'auto' }}>
              Step {stepIdx + 1} / {steps.length}
            </span>
          </div>

          {/* Visual Bar Arena */}
          <div className="cx-bars-stage">
            {(currentStep?.arr || []).map((val, idx) => {
              const isActive = currentStep?.active?.includes(idx);
              const isSorted = currentStep?.sorted?.includes(idx);
              const isFound = currentStep?.foundIdx === idx;
              const heightPct = Math.max(18, Math.round((val / maxVal) * 100));
              return (
                <div key={`${idx}-${val}`} className="cx-bar-col">
                  <div
                    className={`cx-bar ${isFound ? 'found' : isActive ? 'active' : isSorted ? 'sorted' : ''}`}
                    style={{ height: `${heightPct}%` }}
                  >
                    <span>{val}</span>
                  </div>
                  <small>[{idx}]</small>
                </div>
              );
            })}
          </div>

          <div className="fy-feedback-box info">
            <strong>Live Trace:</strong> {currentStep?.desc}
          </div>
        </div>
      )}

      {arenaTab === 'structures' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="fy-tabs-row">
              {[
                { id: 'stack', label: 'Stack (LIFO)' },
                { id: 'queue', label: 'Queue (FIFO)' },
                { id: 'list', label: 'Linked List' },
                { id: 'tree', label: 'Binary Tree & Graph' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={`fy-tab-btn ${structType === st.id ? 'active' : ''}`}
                  onClick={() => setStructType(st.id)}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {structType !== 'tree' && (
              <div className="cx-input-group">
                <input
                  type="number"
                  value={structInput}
                  onChange={(e) => setStructInput(e.target.value)}
                  className="cx-text-input"
                  style={{ width: 85 }}
                />
                <button type="button" className="fy-btn fy-btn-primary" onClick={handleStructAdd}>
                  {structType === 'stack' ? 'Push' : structType === 'queue' ? 'Enqueue' : 'Append Node'}
                </button>
                <button type="button" className="fy-btn fy-btn-secondary" onClick={handleStructRemove}>
                  {structType === 'stack' ? 'Pop' : structType === 'queue' ? 'Dequeue' : 'Remove Head'}
                </button>
              </div>
            )}
          </div>

          {structType !== 'tree' ? (
            <div className="cx-struct-stage">
              {structItems.length === 0 ? (
                <span style={{ color: '#94a3b8' }}>Structure is empty. Push or Enqueue a value.</span>
              ) : (
                structItems.map((val, i) => (
                  <div key={`${i}-${val}`} className="cx-struct-node">
                    <strong>{val}</strong>
                    {structType === 'list' && i < structItems.length - 1 && (
                      <span className="cx-arrow">→</span>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="cx-tree-stage">
              <svg viewBox="0 0 420 190" className="cx-tree-svg">
                <line x1="210" y1="36" x2="120" y2="96" stroke="#60a5fa" strokeWidth="2.5" />
                <line x1="210" y1="36" x2="300" y2="96" stroke="#60a5fa" strokeWidth="2.5" />
                <line x1="120" y1="96" x2="70" y2="155" stroke="#60a5fa" strokeWidth="2.5" />
                <line x1="120" y1="96" x2="170" y2="155" stroke="#60a5fa" strokeWidth="2.5" />
                <line x1="300" y1="96" x2="350" y2="155" stroke="#60a5fa" strokeWidth="2.5" />
                {[
                  { x: 210, y: 36, v: 50 },
                  { x: 120, y: 96, v: 30 },
                  { x: 300, y: 96, v: 70 },
                  { x: 70, y: 155, v: 20 },
                  { x: 170, y: 155, v: 40 },
                  { x: 350, y: 155, v: 85 },
                ].map((n) => (
                  <g key={n.v}>
                    <circle cx={n.x} cy={n.y} r="20" fill="#2563eb" />
                    <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
                      {n.v}
                    </text>
                  </g>
                ))}
              </svg>
              <div style={{ fontSize: 13, color: '#cbd5e1' }}>
                In-Order Traversal: <strong>20 → 30 → 40 → 50 → 70 → 85</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
