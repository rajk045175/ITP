import React, { useState } from 'react';
import { Cpu, BarChart2, Play, Sparkles } from 'lucide-react';

export default function AiMlStudioLab({ completedMissions, onCompleteMission }) {
  const [tab, setTab] = useState('supervised');
  const [dataset, setDataset] = useState('placement');
  const [model, setModel] = useState('random_forest');
  const [split, setSplit] = useState(80);
  const [features, setFeatures] = useState({
    cgpa: true,
    codingScore: true,
    attendance: true,
    projects: false,
  });
  const [trainingPct, setTrainingPct] = useState(0);
  const [runs, setRuns] = useState([]);
  const [clusterResult, setClusterResult] = useState(null);
  const [testInput, setTestInput] = useState({ cgpa: '8.6', coding: '84' });
  const [prediction, setPrediction] = useState(null);

  function toggleFeature(key) {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleTrain() {
    const activeCount = Object.values(features).filter(Boolean).length;
    if (activeCount === 0) return;

    setTrainingPct(35);
    setTimeout(() => setTrainingPct(75), 120);
    setTimeout(() => {
      setTrainingPct(100);
      const base =
        model === 'random_forest'
          ? 88.5
          : model === 'decision_tree'
          ? 85.2
          : 82.8;
      const featBonus = activeCount * 1.6;
      const dsBonus = dataset === 'placement' ? 0.9 : 0.4;
      const splitAdj = split >= 75 && split <= 85 ? 0.8 : -1.2;
      const accuracy = Math.min(98.4, Number((base + featBonus + dsBonus + splitAdj).toFixed(1)));
      const precision = Number((accuracy - 1.3).toFixed(1));
      const recall = Number((accuracy - 0.7).toFixed(1));

      const entry = {
        id: Date.now(),
        dataset: dataset === 'placement' ? 'Placement' : 'Engagement',
        model:
          model === 'random_forest'
            ? 'Random Forest'
            : model === 'decision_tree'
            ? 'Decision Tree'
            : 'Logistic Regression',
        featuresCount: activeCount,
        split: `${split}/${100 - split}`,
        accuracy,
        precision,
        recall,
      };
      setRuns((prev) => [entry, ...prev].slice(0, 5));
      if (accuracy >= 85 && !completedMissions.includes('y3-m1')) {
        onCompleteMission('y3-m1');
      }
    }, 260);
  }

  function handleCluster() {
    setClusterResult({
      silhouette: 0.76,
      inertia: 142.8,
      cohorts: [
        { label: 'Cohort A — High Readiness', count: 148, pct: 37 },
        { label: 'Cohort B — Consistent Learners', count: 184, pct: 46 },
        { label: 'Cohort C — Needs Practice', count: 68, pct: 17 },
      ],
    });
    if (!completedMissions.includes('y3-m2')) {
      onCompleteMission('y3-m2');
    }
  }

  function handlePredict() {
    const c = parseFloat(testInput.cgpa) || 0;
    const s = parseFloat(testInput.coding) || 0;
    const prob = Math.min(99, Math.max(12, Math.round(c * 6.5 + s * 0.42)));
    setPrediction({
      label: prob >= 70 ? 'Placed / High Readiness' : 'Needs Upskilling',
      confidence: prob,
    });
  }

  const latest = runs[0];

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'supervised' ? 'active' : ''}`}
            onClick={() => setTab('supervised')}
          >
            <Cpu size={15} /> Supervised Training
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'unsupervised' ? 'active' : ''}`}
            onClick={() => setTab('unsupervised')}
          >
            <BarChart2 size={15} /> Unsupervised Clustering
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'compare' ? 'active' : ''}`}
            onClick={() => setTab('compare')}
          >
            <Sparkles size={15} /> Compare &amp; Predict
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('y3-m1') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 01: Classifier {completedMissions.includes('y3-m1') ? '✓' : '(>= 85% Acc)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('y3-m2') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 02: K-Means {completedMissions.includes('y3-m2') ? '✓' : '(Run Clustering)'}
          </span>
        </div>
      </div>

      {tab === 'supervised' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group">
              <label htmlFor="ml-ds">Dataset:</label>
              <select
                id="ml-ds"
                className="cx-select"
                value={dataset}
                onChange={(e) => setDataset(e.target.value)}
              >
                <option value="placement">Student Placement (400 rows)</option>
                <option value="churn">Course Retention (1,200 rows)</option>
              </select>
              <label htmlFor="ml-model">Model:</label>
              <select
                id="ml-model"
                className="cx-select"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="logistic">Logistic Regression</option>
                <option value="decision_tree">Decision Tree</option>
                <option value="random_forest">Random Forest</option>
              </select>
              <label htmlFor="ml-split">Train Split ({split}%):</label>
              <input
                id="ml-split"
                type="range"
                min={60}
                max={90}
                step={5}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
              />
            </div>

            <button type="button" className="fy-btn fy-btn-primary" onClick={handleTrain}>
              <Play size={14} /> Train Model
            </button>
          </div>

          <div className="y3-feature-row">
            <span>Features:</span>
            {[
              ['cgpa', 'CGPA'],
              ['codingScore', 'Coding Score'],
              ['attendance', 'Attendance %'],
              ['projects', 'Projects Count'],
            ].map(([k, label]) => (
              <label key={k} className="y3-dark-check">
                <input
                  type="checkbox"
                  checked={features[k]}
                  onChange={() => toggleFeature(k)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          {trainingPct > 0 && (
            <div className="y3-progress-strip">
              <span>Training Progress: {trainingPct}%</span>
              <div className="y3-bar-track">
                <div className="y3-bar-fill" style={{ width: `${trainingPct}%` }} />
              </div>
            </div>
          )}

          {latest && (
            <div className="y3-dark-metrics">
              <div className="y3-dark-kpi">
                <span>Accuracy</span>
                <strong>{latest.accuracy}%</strong>
              </div>
              <div className="y3-dark-kpi">
                <span>Precision</span>
                <strong>{latest.precision}%</strong>
              </div>
              <div className="y3-dark-kpi">
                <span>Recall</span>
                <strong>{latest.recall}%</strong>
              </div>
              <div className="y3-dark-kpi">
                <span>Model</span>
                <strong>{latest.model}</strong>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'unsupervised' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group">
              <span>Algorithm: K-Means (k = 3) • Unlabeled Student Telemetry</span>
            </div>
            <button type="button" className="fy-btn fy-btn-primary" onClick={handleCluster}>
              <Play size={14} /> Run K-Means Clustering
            </button>
          </div>

          {clusterResult && (
            <div className="y3-output-stack">
              <div className="y3-dark-metrics">
                <div className="y3-dark-kpi">
                  <span>Silhouette Score</span>
                  <strong>{clusterResult.silhouette}</strong>
                </div>
                <div className="y3-dark-kpi">
                  <span>Inertia (SSE)</span>
                  <strong>{clusterResult.inertia}</strong>
                </div>
              </div>
              {clusterResult.cohorts.map((c) => (
                <div key={c.label} className="y3-bar-row" style={{ color: '#e2e8f0' }}>
                  <span>
                    {c.label} — {c.count} students ({c.pct}%)
                  </span>
                  <div className="y3-bar-track">
                    <div className="y3-bar-fill" style={{ width: `${c.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'compare' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group">
              <label>CGPA:</label>
              <input
                type="text"
                className="cx-text-input"
                style={{ width: 70 }}
                value={testInput.cgpa}
                onChange={(e) => setTestInput((p) => ({ ...p, cgpa: e.target.value }))}
              />
              <label>Coding Score:</label>
              <input
                type="text"
                className="cx-text-input"
                style={{ width: 70 }}
                value={testInput.coding}
                onChange={(e) => setTestInput((p) => ({ ...p, coding: e.target.value }))}
              />
              <button type="button" className="fy-btn fy-btn-primary" onClick={handlePredict}>
                Test Prediction
              </button>
            </div>
            {prediction && (
              <span className="fy-badge fy-badge-green">
                {prediction.label} ({prediction.confidence}% confidence)
              </span>
            )}
          </div>

          {runs.length > 0 && (
            <table className="y3-dark-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Dataset</th>
                  <th>Split</th>
                  <th>Accuracy</th>
                  <th>Precision</th>
                  <th>Recall</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td>{r.model}</td>
                    <td>{r.dataset}</td>
                    <td>{r.split}</td>
                    <td>{r.accuracy}%</td>
                    <td>{r.precision}%</td>
                    <td>{r.recall}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
