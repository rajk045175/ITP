import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Database,
  Server,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import './ThirdYearStationLabs.css';

/* =========================================================
   LAB 01: AI & Machine Learning Studio
   ========================================================= */
export function AiMlStudioLab({ completedMissions, onCompleteMission }) {
  const [dataset, setDataset] = useState('placement');
  const [mode, setMode] = useState('supervised');
  const [algorithm, setAlgorithm] = useState('decision_tree');
  const [splitRatio, setSplitRatio] = useState(80);
  const [result, setResult] = useState(null);

  function handleTrainModel() {
    if (mode === 'supervised') {
      const baseAcc =
        algorithm === 'decision_tree'
          ? 89.4
          : algorithm === 'random_forest'
          ? 92.8
          : 86.2;
      const splitAdj = splitRatio >= 75 && splitRatio <= 85 ? 1.2 : -1.8;
      const accuracy = Math.min(98, Number((baseAcc + splitAdj).toFixed(1)));
      setResult({
        type: 'supervised',
        accuracy,
        precision: Number((accuracy - 1.4).toFixed(1)),
        recall: Number((accuracy - 0.8).toFixed(1)),
        bars: [
          { label: 'Train Accuracy', value: Math.min(99, accuracy + 3.1) },
          { label: 'Validation Accuracy', value: accuracy },
          { label: 'F1 Score', value: Number((accuracy - 1.1).toFixed(1)) },
        ],
      });
      if (accuracy >= 85 && !completedMissions.includes('y3-m1')) {
        onCompleteMission('y3-m1');
      }
    } else {
      setResult({
        type: 'unsupervised',
        clusters: 3,
        silhouette: 0.74,
        cohorts: [
          { name: 'Cluster A — High Practice & High CGPA', count: 142 },
          { name: 'Cluster B — Steady Weekly Learners', count: 198 },
          { name: 'Cluster C — Needs Guided Remediation', count: 60 },
        ],
      });
      if (!completedMissions.includes('y3-m2')) {
        onCompleteMission('y3-m2');
      }
    }
  }

  return (
    <div className="y3-lab-grid">
      <div className="fy-card y3-lab-panel">
        <h3>Model &amp; Dataset Configuration</h3>
        <div className="y3-form-stack">
          <label>
            Dataset
            <select value={dataset} onChange={(e) => setDataset(e.target.value)}>
              <option value="placement">Student Placement Telemetry (400 rows)</option>
              <option value="churn">Course Engagement &amp; Retention (1,200 rows)</option>
            </select>
          </label>

          <label>
            Learning Paradigm
            <select
              value={mode}
              onChange={(e) => {
                setMode(e.target.value);
                setAlgorithm(e.target.value === 'supervised' ? 'decision_tree' : 'kmeans');
                setResult(null);
              }}
            >
              <option value="supervised">Supervised Learning (Classification)</option>
              <option value="unsupervised">Unsupervised Learning (Clustering)</option>
            </select>
          </label>

          <label>
            Algorithm
            <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
              {mode === 'supervised' ? (
                <>
                  <option value="logistic">Logistic Regression</option>
                  <option value="decision_tree">Decision Tree Classifier</option>
                  <option value="random_forest">Random Forest Ensemble</option>
                </>
              ) : (
                <option value="kmeans">K-Means Clustering (k=3)</option>
              )}
            </select>
          </label>

          {mode === 'supervised' && (
            <label>
              Train / Test Split: {splitRatio}% / {100 - splitRatio}%
              <input
                type="range"
                min={60}
                max={90}
                step={5}
                value={splitRatio}
                onChange={(e) => setSplitRatio(Number(e.target.value))}
              />
            </label>
          )}

          <button type="button" className="fy-btn fy-btn-primary" onClick={handleTrainModel}>
            <Play size={14} /> {mode === 'supervised' ? 'Train & Evaluate Model' : 'Run K-Means Clustering'}
          </button>
        </div>
      </div>

      <div className="fy-card y3-lab-panel">
        <h3>Simulation Output &amp; Accuracy Visualization</h3>
        {!result ? (
          <p className="y3-lab-placeholder">
            Configure your dataset and algorithm on the left, then run the simulation to inspect metrics and complete Missions 01 &amp; 02.
          </p>
        ) : result.type === 'supervised' ? (
          <div className="y3-output-stack">
            <div className="y3-kpi-row">
              <div className="y3-kpi">
                <span>Accuracy</span>
                <strong>{result.accuracy}%</strong>
              </div>
              <div className="y3-kpi">
                <span>Precision</span>
                <strong>{result.precision}%</strong>
              </div>
              <div className="y3-kpi">
                <span>Recall</span>
                <strong>{result.recall}%</strong>
              </div>
            </div>
            <div className="y3-bars">
              {result.bars.map((b) => (
                <div key={b.label} className="y3-bar-row">
                  <span>
                    {b.label} ({b.value}%)
                  </span>
                  <div className="y3-bar-track">
                    <div className="y3-bar-fill" style={{ width: `${b.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="y3-output-stack">
            <div className="y3-kpi-row">
              <div className="y3-kpi">
                <span>Clusters (k)</span>
                <strong>{result.clusters}</strong>
              </div>
              <div className="y3-kpi">
                <span>Silhouette Score</span>
                <strong>{result.silhouette}</strong>
              </div>
            </div>
            <div className="y3-cluster-list">
              {result.cohorts.map((c) => (
                <div key={c.name} className="y3-cluster-item">
                  <span>{c.name}</span>
                  <strong>{c.count} students</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LAB 02: Full Stack Development Studio
   ========================================================= */
export function FullStackStudioLab({ completedMissions, onCompleteMission }) {
  const [endpoint, setEndpoint] = useState('GET /api/projects');
  const [jwtToken, setJwtToken] = useState('');
  const [payloadText, setPayloadText] = useState('{\n  "courseId": "pro-fullstack"\n}');
  const [response, setResponse] = useState(null);

  function handleIssueToken() {
    setJwtToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.craffix-y3-demo');
  }

  function handleSendRequest() {
    if (endpoint === 'POST /api/auth/login') {
      const tok = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.craffix-y3-demo';
      setJwtToken(tok);
      setResponse({
        status: 200,
        body: JSON.stringify({ authenticated: true, token: tok, role: 'student' }, null, 2),
      });
      return;
    }

    if (!jwtToken.trim()) {
      setResponse({
        status: 401,
        body: JSON.stringify({ error: 'Unauthorized: Missing Bearer JWT token' }, null, 2),
      });
      return;
    }

    if (endpoint === 'GET /api/projects') {
      setResponse({
        status: 200,
        body: JSON.stringify(
          {
            projects: [
              { id: 'p1', title: 'Placement Tracker', status: 'Deployed' },
              { id: 'p2', title: 'REST Library API', status: 'Verified' },
            ],
          },
          null,
          2
        ),
      });
      if (!completedMissions.includes('y3-m3')) {
        onCompleteMission('y3-m3');
      }
      return;
    }

    // POST /api/orders debug check
    try {
      const parsed = JSON.parse(payloadText);
      if (!parsed.courseId || !parsed.studentId) {
        setResponse({
          status: 400,
          body: JSON.stringify(
            { error: 'ValidationError: "studentId" is required in request body' },
            null,
            2
          ),
        });
        return;
      }
      setResponse({
        status: 201,
        body: JSON.stringify(
          { created: true, orderId: 'ORD-2026-884', ...parsed },
          null,
          2
        ),
      });
      if (!completedMissions.includes('y3-m4')) {
        onCompleteMission('y3-m4');
      }
    } catch {
      setResponse({
        status: 400,
        body: JSON.stringify({ error: 'Invalid JSON syntax in request body' }, null, 2),
      });
    }
  }

  return (
    <div className="y3-lab-grid">
      <div className="fy-card y3-lab-panel">
        <h3>REST API &amp; Auth Workflow Simulator</h3>
        <div className="y3-form-stack">
          <label>
            Endpoint
            <select value={endpoint} onChange={(e) => setEndpoint(e.target.value)}>
              <option value="POST /api/auth/login">POST /api/auth/login (Issue JWT)</option>
              <option value="GET /api/projects">GET /api/projects (Protected)</option>
              <option value="POST /api/orders">POST /api/orders (Debug Payload)</option>
            </select>
          </label>

          <label>
            Authorization: Bearer Token
            <div className="y3-inline-input">
              <input
                type="text"
                value={jwtToken}
                onChange={(e) => setJwtToken(e.target.value)}
                placeholder="Paste JWT or click Generate Token"
              />
              <button type="button" className="fy-btn fy-btn-secondary" onClick={handleIssueToken}>
                Generate JWT
              </button>
            </div>
          </label>

          {endpoint === 'POST /api/orders' && (
            <label>
              JSON Request Body (Hint: include &quot;studentId&quot;)
              <textarea
                rows={4}
                className="y3-code-textarea"
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
              />
            </label>
          )}

          <button type="button" className="fy-btn fy-btn-primary" onClick={handleSendRequest}>
            <Play size={14} /> Send API Request
          </button>
        </div>
      </div>

      <div className="fy-card y3-lab-panel">
        <h3>HTTP Response Inspector</h3>
        {!response ? (
          <p className="y3-lab-placeholder">
            Send a request to inspect HTTP status codes, JWT authorization, and payload validation.
          </p>
        ) : (
          <div className="y3-output-stack">
            <span
              className={`y3-http-pill ${response.status < 300 ? 'ok' : 'err'}`}
            >
              HTTP {response.status}
            </span>
            <pre className="y3-console">{response.body}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LAB 03: Cloud & DevOps Command Centre
   ========================================================= */
export function CloudDevOpsLab({ completedMissions, onCompleteMission }) {
  const [portFixed, setPortFixed] = useState(false);
  const [envFixed, setEnvFixed] = useState(false);
  const [replicas, setReplicas] = useState(1);
  const [pipelineLog, setPipelineLog] = useState([]);

  function handleRunPipeline() {
    const stages = [
      { stage: '1. Build & Lint', ok: true, msg: 'Vite production bundle built (0 errors).' },
      { stage: '2. Unit Tests', ok: true, msg: '42/42 tests passed.' },
      {
        stage: '3. Dockerize',
        ok: portFixed,
        msg: portFixed
          ? 'Dockerfile EXPOSE 8080 matches container healthcheck.'
          : 'FAILED: Container EXPOSE 3000 mismatches healthcheck port 8080.',
      },
      {
        stage: '4. Cloud Deploy',
        ok: portFixed && envFixed,
        msg:
          portFixed && envFixed
            ? `Deployed ${replicas} replica(s) cleanly with DATABASE_URL configured.`
            : !portFixed
            ? 'BLOCKED: Fix Dockerize port mismatch first.'
            : 'FAILED: Missing required DATABASE_URL environment variable.',
      },
    ];
    setPipelineLog(stages);

    if (portFixed && envFixed && !completedMissions.includes('y3-m5')) {
      onCompleteMission('y3-m5');
    }
    if (portFixed && envFixed && replicas >= 3 && !completedMissions.includes('y3-m6')) {
      onCompleteMission('y3-m6');
    }
  }

  return (
    <div className="y3-lab-grid">
      <div className="fy-card y3-lab-panel">
        <h3>CI/CD Pipeline &amp; Container Config</h3>
        <div className="y3-form-stack">
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={portFixed}
              onChange={(e) => setPortFixed(e.target.checked)}
            />
            <span>Patch Dockerfile: align EXPOSE 8080 with healthcheck</span>
          </label>

          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={envFixed}
              onChange={(e) => setEnvFixed(e.target.checked)}
            />
            <span>Inject secret: set DATABASE_URL in deployment manifest</span>
          </label>

          <label>
            Container Replicas: <strong>{replicas}</strong>
            <input
              type="range"
              min={1}
              max={5}
              value={replicas}
              onChange={(e) => setReplicas(Number(e.target.value))}
            />
          </label>

          <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunPipeline}>
            <RefreshCw size={14} /> Run CI/CD Pipeline
          </button>
        </div>
      </div>

      <div className="fy-card y3-lab-panel">
        <h3>Pipeline Execution Stages</h3>
        {pipelineLog.length === 0 ? (
          <p className="y3-lab-placeholder">
            Run the CI/CD pipeline to diagnose container failures, apply fixes, and scale replicas.
          </p>
        ) : (
          <div className="y3-output-stack">
            {pipelineLog.map((item) => (
              <div
                key={item.stage}
                className={`y3-stage-row ${item.ok ? 'ok' : 'err'}`}
              >
                {item.ok ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                <div>
                  <strong>{item.stage}</strong>
                  <span>{item.msg}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LAB 04: Cybersecurity Defence Centre
   ========================================================= */
export function CyberDefenceLab({ completedMissions, onCompleteMission }) {
  const [blockedIp, setBlockedIp] = useState('');
  const [patchedSql, setPatchedSql] = useState(false);
  const [bcryptEnabled, setBcryptEnabled] = useState(false);
  const [tlsEnabled, setTlsEnabled] = useState(false);
  const [auditResult, setAuditResult] = useState(null);

  const sampleLogs = [
    '10:14:02 INFO  GET /api/courses 200 (192.168.1.14)',
    '10:14:09 WARN  POST /api/login 401 (203.0.113.45) — 18 failed attempts',
    '10:14:12 ALERT GET /api/users?id=1 OR 1=1 (203.0.113.45) — SQLi probe',
  ].join('\n');

  function handleVerifyInvestigation() {
    const ipCorrect = blockedIp.trim() === '203.0.113.45';
    if (ipCorrect && patchedSql && !completedMissions.includes('y3-m7')) {
      onCompleteMission('y3-m7');
    }
    if (bcryptEnabled && tlsEnabled && !completedMissions.includes('y3-m8')) {
      onCompleteMission('y3-m8');
    }
    setAuditResult({
      threatMitigated: ipCorrect && patchedSql,
      cryptoHardened: bcryptEnabled && tlsEnabled,
    });
  }

  return (
    <div className="y3-lab-grid">
      <div className="fy-card y3-lab-panel">
        <h3>Gateway Threat Logs &amp; Remediation</h3>
        <pre className="y3-console">{sampleLogs}</pre>
        <div className="y3-form-stack">
          <label>
            Attacker IP to Block
            <input
              type="text"
              value={blockedIp}
              onChange={(e) => setBlockedIp(e.target.value)}
              placeholder="e.g. 203.0.113.45"
            />
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={patchedSql}
              onChange={(e) => setPatchedSql(e.target.checked)}
            />
            <span>Replace string-concatenated SQL with parameterized query</span>
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={bcryptEnabled}
              onChange={(e) => setBcryptEnabled(e.target.checked)}
            />
            <span>Enable bcrypt password hashing (cost 12)</span>
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={tlsEnabled}
              onChange={(e) => setTlsEnabled(e.target.checked)}
            />
            <span>Enforce HTTPS / TLS 1.3 transport</span>
          </label>
          <button
            type="button"
            className="fy-btn fy-btn-primary"
            onClick={handleVerifyInvestigation}
          >
            <ShieldCheck size={14} /> Verify Security Controls
          </button>
        </div>
      </div>

      <div className="fy-card y3-lab-panel">
        <h3>Security Audit Status</h3>
        {!auditResult ? (
          <p className="y3-lab-placeholder">
            Inspect the gateway logs, block the suspicious IP, and apply security patches to complete Missions 07 &amp; 08.
          </p>
        ) : (
          <div className="y3-output-stack">
            <div className={`y3-stage-row ${auditResult.threatMitigated ? 'ok' : 'err'}`}>
              <ShieldCheck size={15} />
              <div>
                <strong>Brute-Force &amp; SQLi Defense</strong>
                <span>
                  {auditResult.threatMitigated
                    ? 'Attacker IP blocked & parameterized queries active.'
                    : 'Block 203.0.113.45 and enable parameterized SQL.'}
                </span>
              </div>
            </div>
            <div className={`y3-stage-row ${auditResult.cryptoHardened ? 'ok' : 'err'}`}>
              <ShieldCheck size={15} />
              <div>
                <strong>Encryption &amp; Auth Hardening</strong>
                <span>
                  {auditResult.cryptoHardened
                    ? 'bcrypt hashing and TLS 1.3 verified.'
                    : 'Enable both bcrypt hashing and TLS 1.3.'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LAB 05: Database Engineering Lab
   ========================================================= */
export function DatabaseEngLab({ completedMissions, onCompleteMission }) {
  const [sqlText, setSqlText] = useState(
    'SELECT s.name, c.title, e.progress\nFROM enrollments e\nJOIN students s ON s.id = e.student_id\nJOIN courses c ON c.id = e.course_id\nWHERE s.register_no = \'19112022\';'
  );
  const [indexEnabled, setIndexEnabled] = useState(false);
  const [normalized3NF, setNormalized3NF] = useState(false);
  const [plan, setPlan] = useState(null);

  function handleAnalyzeQuery() {
    const latencyMs = indexEnabled ? 14 : 420;
    const scanType = indexEnabled ? 'Index Scan (idx_students_reg)' : 'Sequential Table Scan';
    setPlan({ latencyMs, scanType, rowsScanned: indexEnabled ? 4 : 120000 });

    if (indexEnabled && !completedMissions.includes('y3-m9')) {
      onCompleteMission('y3-m9');
    }
    if (normalized3NF && !completedMissions.includes('y3-m10')) {
      onCompleteMission('y3-m10');
    }
  }

  return (
    <div className="y3-lab-grid">
      <div className="fy-card y3-lab-panel">
        <h3>SQL Query &amp; Schema Optimization</h3>
        <div className="y3-form-stack">
          <textarea
            rows={5}
            className="y3-code-textarea"
            value={sqlText}
            onChange={(e) => setSqlText(e.target.value)}
          />
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={indexEnabled}
              onChange={(e) => setIndexEnabled(e.target.checked)}
            />
            <span>Create B-Tree Index: idx_students_reg(register_no)</span>
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={normalized3NF}
              onChange={(e) => setNormalized3NF(e.target.checked)}
            />
            <span>Decompose department attributes into 3NF reference table</span>
          </label>
          <button type="button" className="fy-btn fy-btn-primary" onClick={handleAnalyzeQuery}>
            <Database size={14} /> Run &amp; Explain Query
          </button>
        </div>
      </div>

      <div className="fy-card y3-lab-panel">
        <h3>Query Execution Plan</h3>
        {!plan ? (
          <p className="y3-lab-placeholder">
            Run the query with and without indexing to compare execution latency and complete Missions 09 &amp; 10.
          </p>
        ) : (
          <div className="y3-output-stack">
            <div className="y3-kpi-row">
              <div className="y3-kpi">
                <span>Execution Time</span>
                <strong>{plan.latencyMs} ms</strong>
              </div>
              <div className="y3-kpi">
                <span>Rows Scanned</span>
                <strong>{plan.rowsScanned.toLocaleString()}</strong>
              </div>
            </div>
            <div className={`y3-stage-row ${indexEnabled ? 'ok' : 'err'}`}>
              <Database size={15} />
              <div>
                <strong>{plan.scanType}</strong>
                <span>
                  {indexEnabled
                    ? 'Sub-25ms indexed lookup achieved.'
                    : 'Slow full scan detected — enable the B-Tree index to optimize.'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LAB 06: System Design & Architecture Studio
   ========================================================= */
export function SystemDesignLab({ completedMissions, onCompleteMission }) {
  const [rps, setRps] = useState(5000);
  const [useLoadBalancer, setUseLoadBalancer] = useState(false);
  const [useRedisCache, setUseRedisCache] = useState(false);
  const [useReadReplica, setUseReadReplica] = useState(false);
  const [useMicroservices, setUseMicroservices] = useState(false);
  const [simResult, setSimResult] = useState(null);

  function handleSimulateTraffic() {
    let latency = Math.round(rps / 18);
    let errorRate = rps > 3000 ? 12.4 : 1.2;

    if (useLoadBalancer) {
      latency = Math.round(latency * 0.55);
      errorRate = Math.max(0, errorRate - 6.0);
    }
    if (useRedisCache) {
      latency = Math.round(latency * 0.45);
      errorRate = Math.max(0, errorRate - 4.5);
    }
    if (useReadReplica) {
      latency = Math.round(latency * 0.75);
      errorRate = Math.max(0, errorRate - 1.5);
    }
    if (useMicroservices) {
      latency = Math.max(18, Math.round(latency * 0.8));
      errorRate = Math.max(0, errorRate - 1.0);
    }

    const res = {
      p95Ms: latency,
      errorRate: Number(errorRate.toFixed(1)),
      throughput: rps,
    };
    setSimResult(res);

    if (useLoadBalancer && useRedisCache && res.p95Ms < 80 && !completedMissions.includes('y3-m11')) {
      onCompleteMission('y3-m11');
    }
    if (
      useLoadBalancer &&
      useRedisCache &&
      useReadReplica &&
      useMicroservices &&
      rps >= 10000 &&
      res.errorRate === 0 &&
      !completedMissions.includes('y3-m12')
    ) {
      onCompleteMission('y3-m12');
    }
  }

  return (
    <div className="y3-lab-grid">
      <div className="fy-card y3-lab-panel">
        <h3>Architecture &amp; Traffic Controls</h3>
        <div className="y3-form-stack">
          <label>
            Simulated Traffic: <strong>{rps.toLocaleString()} RPS</strong>
            <input
              type="range"
              min={1000}
              max={12000}
              step={1000}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
            />
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={useLoadBalancer}
              onChange={(e) => setUseLoadBalancer(e.target.checked)}
            />
            <span>Enable L7 Load Balancer (Horizontal API Scaling)</span>
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={useRedisCache}
              onChange={(e) => setUseRedisCache(e.target.checked)}
            />
            <span>Enable Redis Distributed Cache</span>
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={useReadReplica}
              onChange={(e) => setUseReadReplica(e.target.checked)}
            />
            <span>Add Database Read Replicas</span>
          </label>
          <label className="y3-check-row">
            <input
              type="checkbox"
              checked={useMicroservices}
              onChange={(e) => setUseMicroservices(e.target.checked)}
            />
            <span>Split Auth, Courses &amp; Submissions into Microservices</span>
          </label>
          <button type="button" className="fy-btn fy-btn-primary" onClick={handleSimulateTraffic}>
            <Server size={14} /> Simulate Load Test
          </button>
        </div>
      </div>

      <div className="fy-card y3-lab-panel">
        <h3>System Telemetry</h3>
        {!simResult ? (
          <p className="y3-lab-placeholder">
            Configure your distributed architecture and run a load test to observe P95 latency and error rates.
          </p>
        ) : (
          <div className="y3-output-stack">
            <div className="y3-kpi-row">
              <div className="y3-kpi">
                <span>P95 Latency</span>
                <strong>{simResult.p95Ms} ms</strong>
              </div>
              <div className="y3-kpi">
                <span>Error Rate</span>
                <strong>{simResult.errorRate}%</strong>
              </div>
              <div className="y3-kpi">
                <span>Throughput</span>
                <strong>{simResult.throughput.toLocaleString()} RPS</strong>
              </div>
            </div>
            <div className={`y3-stage-row ${simResult.p95Ms < 80 ? 'ok' : 'err'}`}>
              <Terminal size={15} />
              <div>
                <strong>
                  {simResult.p95Ms < 80
                    ? 'Healthy Scalable Architecture'
                    : 'Bottleneck Detected'}
                </strong>
                <span>
                  {simResult.p95Ms < 80
                    ? 'System meets sub-80ms SLA under load.'
                    : 'Enable Load Balancer and Redis Cache to reduce latency.'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
