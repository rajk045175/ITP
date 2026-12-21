import React, { useState } from 'react';
import { Cpu, HardDrive, Plus, Play, CheckCircle2 } from 'lucide-react';

function runCpuSchedule(processes, algo, quantum = 2) {
  const list = processes.map((p) => ({ ...p, remaining: p.burst }));
  const timeline = [];
  const completion = {};
  let time = 0;

  if (algo === 'fcfs') {
    const sorted = [...list].sort((a, b) => a.arrival - b.arrival);
    sorted.forEach((p) => {
      if (time < p.arrival) time = p.arrival;
      timeline.push({ id: p.id, start: time, end: time + p.burst });
      time += p.burst;
      completion[p.id] = time;
    });
  } else if (algo === 'sjf') {
    const done = new Set();
    while (done.size < list.length) {
      const ready = list
        .filter((p) => !done.has(p.id) && p.arrival <= time)
        .sort((a, b) => a.burst - b.burst);
      if (ready.length === 0) {
        time += 1;
        continue;
      }
      const p = ready[0];
      timeline.push({ id: p.id, start: time, end: time + p.burst });
      time += p.burst;
      completion[p.id] = time;
      done.add(p.id);
    }
  } else {
    // Round Robin
    const q = Math.max(1, Number(quantum) || 2);
    const queue = [];
    const arrived = new Set();
    const sorted = [...list].sort((a, b) => a.arrival - b.arrival);
    while (Object.keys(completion).length < list.length) {
      sorted.forEach((p) => {
        if (!arrived.has(p.id) && p.arrival <= time) {
          arrived.add(p.id);
          queue.push(p);
        }
      });
      if (queue.length === 0) {
        time += 1;
        continue;
      }
      const curr = queue.shift();
      const slice = Math.min(q, curr.remaining);
      timeline.push({ id: curr.id, start: time, end: time + slice });
      time += slice;
      curr.remaining -= slice;
      sorted.forEach((p) => {
        if (!arrived.has(p.id) && p.arrival <= time) {
          arrived.add(p.id);
          queue.push(p);
        }
      });
      if (curr.remaining > 0) queue.push(curr);
      else completion[curr.id] = time;
    }
  }

  let totalWait = 0;
  let totalTurn = 0;
  list.forEach((p) => {
    const tat = (completion[p.id] || 0) - p.arrival;
    const wt = tat - p.burst;
    totalTurn += tat;
    totalWait += wt;
  });

  return {
    timeline,
    avgWait: (totalWait / list.length).toFixed(2),
    avgTurn: (totalTurn / list.length).toFixed(2),
    totalTime: time,
  };
}

function runPageReplacement(refStr, frameCount, algo) {
  const pages = refStr
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !Number.isNaN(n));
  const frames = [];
  const lastUsed = {};
  let faults = 0;
  let hits = 0;
  const trace = [];

  pages.forEach((pg, idx) => {
    if (frames.includes(pg)) {
      hits += 1;
      lastUsed[pg] = idx;
      trace.push({ page: pg, frames: [...frames], status: 'HIT' });
    } else {
      faults += 1;
      if (frames.length < frameCount) {
        frames.push(pg);
      } else if (algo === 'fifo') {
        frames.shift();
        frames.push(pg);
      } else {
        // LRU
        let lruIdx = 0;
        let minTime = Infinity;
        frames.forEach((f, fi) => {
          const t = lastUsed[f] ?? -1;
          if (t < minTime) {
            minTime = t;
            lruIdx = fi;
          }
        });
        frames[lruIdx] = pg;
      }
      lastUsed[pg] = idx;
      trace.push({ page: pg, frames: [...frames], status: 'FAULT' });
    }
  });

  return { faults, hits, total: pages.length, trace };
}

const PROC_COLORS = ['#2563eb', '#0d9488', '#7c3aed', '#ea580c', '#db2777'];

export default function OsControlLab({
  completedMissions = [],
  onCompleteMission,
}) {
  const [osTab, setOsTab] = useState('cpu'); // 'cpu' | 'memory'
  const [processes, setProcesses] = useState([
    { id: 'P1', arrival: 0, burst: 6 },
    { id: 'P2', arrival: 1, burst: 3 },
    { id: 'P3', arrival: 2, burst: 8 },
    { id: 'P4', arrival: 3, burst: 4 },
  ]);
  const [algo, setAlgo] = useState('fcfs');
  const [quantum, setQuantum] = useState(2);
  const [algosTested, setAlgosTested] = useState(['fcfs']);

  // Memory / Page replacement state
  const [refString, setRefString] = useState('7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3');
  const [frameCount, setFrameCount] = useState(3);
  const [pageAlgo, setPageAlgo] = useState('fifo');
  const [memAllocMode, setMemAllocMode] = useState('first-fit');

  const schedule = runCpuSchedule(processes, algo, quantum);
  const fcfsBench = runCpuSchedule(processes, 'fcfs', quantum);
  const sjfBench = runCpuSchedule(processes, 'sjf', quantum);
  const pageSim = runPageReplacement(refString, frameCount, pageAlgo);

  function handleSelectAlgo(nextAlgo) {
    setAlgo(nextAlgo);
    const updated = algosTested.includes(nextAlgo)
      ? algosTested
      : [...algosTested, nextAlgo];
    setAlgosTested(updated);
    if (
      updated.includes('fcfs') &&
      (updated.includes('sjf') || updated.includes('rr')) &&
      !completedMissions.includes('mission-05')
    ) {
      onCompleteMission('mission-05');
    }
  }

  function handleSelectPageAlgo(nextPageAlgo) {
    setPageAlgo(nextPageAlgo);
    if (nextPageAlgo === 'lru' && !completedMissions.includes('mission-06')) {
      onCompleteMission('mission-06');
    }
  }

  const memoryBlocks = [100, 500, 200, 300, 600];
  const processRequest = 212;
  const allocatedBlockIdx =
    memAllocMode === 'first-fit'
      ? memoryBlocks.findIndex((b) => b >= processRequest)
      : memoryBlocks.reduce(
          (bestIdx, b, i) =>
            b >= processRequest && (bestIdx === -1 || b < memoryBlocks[bestIdx])
              ? i
              : bestIdx,
          -1
        );

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${osTab === 'cpu' ? 'active' : ''}`}
            onClick={() => setOsTab('cpu')}
          >
            <Cpu size={15} /> CPU Scheduling &amp; Gantt
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${osTab === 'memory' ? 'active' : ''}`}
            onClick={() => setOsTab('memory')}
          >
            <HardDrive size={15} /> Memory &amp; Page Replacement
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('mission-05') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 05: Schedule {completedMissions.includes('mission-05') ? '✓' : '(Compare 2 Algos)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('mission-06') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 06: LRU Memory {completedMissions.includes('mission-06') ? '✓' : '(Run LRU)'}
          </span>
        </div>
      </div>

      {osTab === 'cpu' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="fy-tabs-row">
              {[
                { id: 'fcfs', label: 'FCFS' },
                { id: 'sjf', label: 'Shortest Job First (SJF)' },
                { id: 'rr', label: 'Round Robin' },
              ].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`fy-tab-btn ${algo === a.id ? 'active' : ''}`}
                  onClick={() => handleSelectAlgo(a.id)}
                >
                  {a.label}
                </button>
              ))}
            </div>

            {algo === 'rr' && (
              <div className="cx-input-group">
                <label>Time Quantum</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={quantum}
                  onChange={(e) => setQuantum(Number(e.target.value) || 2)}
                  className="cx-text-input"
                  style={{ width: 70 }}
                />
              </div>
            )}
          </div>

          {/* Process Table */}
          <div className="cx-proc-grid">
            {processes.map((p, idx) => (
              <div key={p.id} className="cx-proc-chip" style={{ borderTop: `3px solid ${PROC_COLORS[idx % PROC_COLORS.length]}` }}>
                <strong>{p.id}</strong>
                <label>
                  Burst:
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={p.burst}
                    onChange={(e) => {
                      const v = Math.max(1, Number(e.target.value) || 1);
                      setProcesses((prev) =>
                        prev.map((item) => (item.id === p.id ? { ...item, burst: v } : item))
                      );
                    }}
                  />
                </label>
                <label>
                  Arrival:
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={p.arrival}
                    onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value) || 0);
                      setProcesses((prev) =>
                        prev.map((item) => (item.id === p.id ? { ...item, arrival: v } : item))
                      );
                    }}
                  />
                </label>
              </div>
            ))}
          </div>

          {/* Live Gantt Timeline */}
          <div style={{ marginTop: 10 }}>
            <span className="pf-section-label" style={{ color: '#cbd5e1' }}>
              Execution Gantt Chart (Total Time: {schedule.totalTime}ms)
            </span>
            <div className="cx-gantt-bar">
              {schedule.timeline.map((seg, i) => {
                const pIdx = processes.findIndex((p) => p.id === seg.id);
                const widthPct = ((seg.end - seg.start) / Math.max(1, schedule.totalTime)) * 100;
                return (
                  <div
                    key={`${seg.id}-${i}`}
                    className="cx-gantt-seg"
                    style={{
                      width: `${widthPct}%`,
                      background: PROC_COLORS[pIdx % PROC_COLORS.length],
                    }}
                    title={`${seg.id}: ${seg.start} → ${seg.end}`}
                  >
                    <strong>{seg.id}</strong>
                    <span>
                      {seg.start}–{seg.end}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="fy-grid-2" style={{ marginTop: 12 }}>
            <div className="fy-feedback-box info">
              <strong>Current ({algo.toUpperCase()}):</strong> Avg Wait ={' '}
              <strong>{schedule.avgWait}ms</strong> | Avg Turnaround ={' '}
              <strong>{schedule.avgTurn}ms</strong>
            </div>
            <div className="fy-feedback-box success">
              <strong>Comparison:</strong> FCFS Avg Wait ({fcfsBench.avgWait}ms) vs SJF Avg Wait (
              {sjfBench.avgWait}ms)
            </div>
          </div>
        </div>
      )}

      {osTab === 'memory' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group">
              <label>Page Reference String</label>
              <input
                type="text"
                value={refString}
                onChange={(e) => setRefString(e.target.value)}
                className="cx-text-input"
              />
            </div>
            <div className="cx-input-group">
              <label>Frames</label>
              <input
                type="number"
                min={2}
                max={5}
                value={frameCount}
                onChange={(e) => setFrameCount(Math.max(2, Math.min(5, Number(e.target.value) || 3)))}
                className="cx-text-input"
                style={{ width: 65 }}
              />
              <button
                type="button"
                className={`fy-tab-btn ${pageAlgo === 'fifo' ? 'active' : ''}`}
                onClick={() => handleSelectPageAlgo('fifo')}
              >
                FIFO
              </button>
              <button
                type="button"
                className={`fy-tab-btn ${pageAlgo === 'lru' ? 'active' : ''}`}
                onClick={() => handleSelectPageAlgo('lru')}
              >
                LRU (Mission 06)
              </button>
            </div>
          </div>

          <div className="fy-feedback-box info" style={{ marginBottom: 12 }}>
            <strong>Simulation Metrics ({pageAlgo.toUpperCase()}):</strong> Page Faults:{' '}
            <strong>{pageSim.faults}</strong> | Page Hits: <strong>{pageSim.hits}</strong> | Hit
            Ratio: <strong>{Math.round((pageSim.hits / Math.max(1, pageSim.total)) * 100)}%</strong>
          </div>

          <div className="cx-page-trace">
            {pageSim.trace.map((step, i) => (
              <div
                key={i}
                className={`cx-page-col ${step.status === 'HIT' ? 'hit' : 'fault'}`}
              >
                <strong>{step.page}</strong>
                <span>{step.status}</span>
                <small>[{step.frames.join(', ')}]</small>
              </div>
            ))}
          </div>

          {/* Memory Allocation Fit Visualizer */}
          <div style={{ marginTop: 14, borderTop: '1px solid #334155', paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600 }}>
                Memory Partition Allocation (Process Request: {processRequest} KB)
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className={`fy-tab-btn ${memAllocMode === 'first-fit' ? 'active' : ''}`}
                  onClick={() => setMemAllocMode('first-fit')}
                >
                  First-Fit
                </button>
                <button
                  type="button"
                  className={`fy-tab-btn ${memAllocMode === 'best-fit' ? 'active' : ''}`}
                  onClick={() => setMemAllocMode('best-fit')}
                >
                  Best-Fit
                </button>
              </div>
            </div>
            <div className="cx-mem-blocks">
              {memoryBlocks.map((blk, i) => (
                <div
                  key={i}
                  className={`cx-mem-block ${allocatedBlockIdx === i ? 'allocated' : ''}`}
                >
                  <strong>{blk} KB</strong>
                  <span>{allocatedBlockIdx === i ? `Allocated (${processRequest} KB)` : 'Free'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
