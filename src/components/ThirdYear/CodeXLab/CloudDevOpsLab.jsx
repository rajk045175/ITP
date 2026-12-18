import React, { useState } from 'react';
import { Cloud, Container, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';

export default function CloudDevOpsLab({ completedMissions, onCompleteMission }) {
  const [tab, setTab] = useState('pipeline');
  const [region, setRegion] = useState('ap-south-1');
  const [replicas, setReplicas] = useState(1);
  const [portFixed, setPortFixed] = useState(false);
  const [envFixed, setEnvFixed] = useState(false);
  const [stages, setStages] = useState([
    { name: 'Build', status: 'Pending', log: 'Waiting to run Vite production build...' },
    { name: 'Test', status: 'Pending', log: 'Waiting to execute 42 unit tests...' },
    { name: 'Deploy', status: 'Pending', log: 'Waiting for Docker & Kubernetes rollout...' },
    { name: 'Monitor', status: 'Pending', log: 'Waiting for healthcheck telemetry...' },
  ]);

  function handleRunPipeline() {
    const buildOk = true;
    const testOk = true;
    const deployOk = portFixed && envFixed;
    const monitorOk = deployOk && replicas >= 2;

    setStages([
      { name: 'Build', status: buildOk ? 'Passed' : 'Failed', log: 'Bundle compiled cleanly (0 errors).' },
      { name: 'Test', status: testOk ? 'Passed' : 'Failed', log: '42/42 integration & unit tests passed.' },
      {
        name: 'Deploy',
        status: deployOk ? 'Passed' : 'Failed',
        log: deployOk
          ? `Rolled out ${replicas} replica(s) to ${region} on port 8080.`
          : !portFixed
          ? 'ERROR: Container EXPOSE 3000 mismatches healthcheck port 8080.'
          : 'ERROR: Missing DATABASE_URL secret in deployment spec.',
      },
      {
        name: 'Monitor',
        status: monitorOk ? 'Healthy' : deployOk ? 'Degraded' : 'Blocked',
        log: monitorOk
          ? `${replicas} healthy pods serving traffic (0 restarts).`
          : deployOk
          ? 'Single replica warning: scale to >= 2 replicas for HA.'
          : 'Blocked by Deploy stage failure.',
      },
    ]);

    if (deployOk && !completedMissions.includes('y3-m5')) onCompleteMission('y3-m5');
    if (deployOk && replicas >= 3 && !completedMissions.includes('y3-m6')) onCompleteMission('y3-m6');
  }

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setTab('pipeline')}
          >
            <Cloud size={15} /> CI/CD Pipeline
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'docker' ? 'active' : ''}`}
            onClick={() => setTab('docker')}
          >
            <Container size={15} /> Docker &amp; Replicas
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'troubleshoot' ? 'active' : ''}`}
            onClick={() => setTab('troubleshoot')}
          >
            <AlertTriangle size={15} /> Troubleshoot Failures
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('y3-m5') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 05: Fix Pipeline {completedMissions.includes('y3-m5') ? '✓' : '(Pass Deploy)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('y3-m6') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 06: Scale {completedMissions.includes('y3-m6') ? '✓' : '(3+ Replicas)'}
          </span>
        </div>
      </div>

      <div className="cx-sim-box">
        <div className="cx-controls-row">
          <div className="cx-input-group">
            <label>Region:</label>
            <select
              className="cx-select"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <option value="ap-south-1">ap-south-1 (Mumbai)</option>
              <option value="us-east-1">us-east-1 (N. Virginia)</option>
            </select>
            <label>Replicas ({replicas}):</label>
            <input
              type="range"
              min={1}
              max={5}
              value={replicas}
              onChange={(e) => setReplicas(Number(e.target.value))}
            />
          </div>
          <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunPipeline}>
            <RefreshCw size={14} /> Execute Pipeline
          </button>
        </div>

        {tab === 'troubleshoot' && (
          <div className="y3-feature-row">
            <label className="y3-dark-check">
              <input
                type="checkbox"
                checked={portFixed}
                onChange={(e) => setPortFixed(e.target.checked)}
              />
              <span>Fix Dockerfile: EXPOSE 8080</span>
            </label>
            <label className="y3-dark-check">
              <input
                type="checkbox"
                checked={envFixed}
                onChange={(e) => setEnvFixed(e.target.checked)}
              />
              <span>Inject DATABASE_URL secret</span>
            </label>
          </div>
        )}

        {tab === 'docker' && (
          <pre className="y3-console">
{`FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE ${portFixed ? '8080' : '3000'}
# Replicas configured: ${replicas} | DATABASE_URL: ${envFixed ? 'CONFIGURED' : 'MISSING'}`}
          </pre>
        )}

        <div className="y3-pipeline-grid">
          {stages.map((s) => (
            <div
              key={s.name}
              className={`y3-stage-card ${
                s.status === 'Passed' || s.status === 'Healthy'
                  ? 'ok'
                  : s.status === 'Failed' || s.status === 'Blocked'
                  ? 'err'
                  : ''
              }`}
            >
              <div className="y3-stage-top">
                <strong>{s.name}</strong>
                <span>
                  {s.status === 'Passed' || s.status === 'Healthy' ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <AlertTriangle size={14} />
                  )}{' '}
                  {s.status}
                </span>
              </div>
              <p>{s.log}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
