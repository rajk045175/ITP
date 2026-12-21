import React, { useState } from 'react';
import { Globe, Shield, History, Play } from 'lucide-react';

export default function FullStackStudioLab({ completedMissions, onCompleteMission }) {
  const [tab, setTab] = useState('workbench');
  const [method, setMethod] = useState('GET');
  const [endpoint, setEndpoint] = useState('/api/projects');
  const [jwtToken, setJwtToken] = useState('');
  const [bodyText, setBodyText] = useState(
    '{\n  "courseId": "pro-fullstack",\n  "studentId": "19112022"\n}'
  );
  const [response, setResponse] = useState({
    status: 200,
    timeMs: 38,
    body: JSON.stringify(
      {
        message: 'API Simulator Ready — click Send API Request or switch endpoints.',
        hint: 'Use Generate JWT to authorize protected routes.',
      },
      null,
      2
    ),
  });
  const [history, setHistory] = useState([]);

  function generateJwt() {
    setJwtToken('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.craffix-y3-auth');
  }

  function handleSend() {
    const start = performance.now();
    let res;

    if (endpoint === '/api/auth/login' && method === 'POST') {
      const tok = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.craffix-y3-auth';
      setJwtToken(tok);
      res = {
        status: 200,
        body: JSON.stringify({ authenticated: true, token: tok, role: 'student' }, null, 2),
      };
    } else if (!jwtToken.trim()) {
      res = {
        status: 401,
        body: JSON.stringify(
          { error: 'Unauthorized', detail: 'Missing Bearer JWT token in Authorization header' },
          null,
          2
        ),
      };
    } else if (method === 'GET' && endpoint === '/api/projects') {
      res = {
        status: 200,
        body: JSON.stringify(
          {
            count: 2,
            projects: [
              { id: 'p1', title: 'Placement Tracker', status: 'Active' },
              { id: 'p2', title: 'REST Library API', status: 'Verified' },
            ],
          },
          null,
          2
        ),
      };
      if (!completedMissions.includes('y3-m3')) onCompleteMission('y3-m3');
    } else if (method === 'POST' || method === 'PUT') {
      try {
        const parsed = JSON.parse(bodyText);
        if (!parsed.studentId || !parsed.courseId) {
          res = {
            status: 400,
            body: JSON.stringify(
              { error: 'Bad Request', detail: 'Both "courseId" and "studentId" are required.' },
              null,
              2
            ),
          };
        } else {
          res = {
            status: method === 'POST' ? 201 : 200,
            body: JSON.stringify(
              { ok: true, method, endpoint, recordId: 'REC-884', data: parsed },
              null,
              2
            ),
          };
          if (!completedMissions.includes('y3-m4')) onCompleteMission('y3-m4');
        }
      } catch {
        res = {
          status: 400,
          body: JSON.stringify({ error: 'Invalid JSON syntax in request body' }, null, 2),
        };
      }
    } else if (method === 'DELETE') {
      res = {
        status: 200,
        body: JSON.stringify({ deleted: true, endpoint }, null, 2),
      };
    } else {
      res = {
        status: 200,
        body: JSON.stringify({ ok: true, method, endpoint }, null, 2),
      };
    }

    const timeMs = Math.max(12, Math.round(performance.now() - start + 18));
    const full = { ...res, timeMs };
    setResponse(full);
    setHistory((prev) => [
      { id: Date.now(), method, endpoint, status: res.status, timeMs },
      ...prev,
    ].slice(0, 8));
  }

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'workbench' ? 'active' : ''}`}
            onClick={() => setTab('workbench')}
          >
            <Globe size={15} /> API Workbench
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'auth' ? 'active' : ''}`}
            onClick={() => setTab('auth')}
          >
            <Shield size={15} /> Auth &amp; Headers
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'history' ? 'active' : ''}`}
            onClick={() => setTab('history')}
          >
            <History size={15} /> Request History ({history.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('y3-m3') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 03: JWT Auth {completedMissions.includes('y3-m3') ? '✓' : '(200 OK)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('y3-m4') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 04: Payload {completedMissions.includes('y3-m4') ? '✓' : '(POST 201)'}
          </span>
        </div>
      </div>

      {tab === 'workbench' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group" style={{ flex: 1 }}>
              <select
                className="cx-select"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                aria-label="HTTP Method"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              <select
                className="cx-select"
                style={{ flex: 1, minWidth: 180 }}
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                aria-label="Endpoint"
              >
                <option value="/api/projects">/api/projects</option>
                <option value="/api/orders">/api/orders</option>
                <option value="/api/auth/login">/api/auth/login</option>
              </select>
              <button type="button" className="fy-btn fy-btn-secondary" onClick={generateJwt}>
                Generate JWT
              </button>
            </div>
            <button type="button" className="fy-btn fy-btn-primary" onClick={handleSend}>
              <Play size={14} /> Send API Request
            </button>
          </div>

          <div className="y3-split-sim">
            <div>
              <span className="y3-sim-label">JSON Request Body</span>
              <textarea
                rows={6}
                className="y3-code-textarea"
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
              />
            </div>
            <div>
              <div className="y3-resp-head">
                <span className="y3-sim-label">HTTP Response</span>
                <span className={`y3-http-pill ${response.status < 300 ? 'ok' : 'err'}`}>
                  {response.status} • {response.timeMs} ms
                </span>
              </div>
              <pre className="y3-console">{response.body}</pre>
            </div>
          </div>
        </div>
      )}

      {tab === 'auth' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group" style={{ flex: 1 }}>
              <label>Authorization Bearer Token:</label>
              <input
                type="text"
                className="cx-text-input"
                style={{ flex: 1 }}
                value={jwtToken}
                onChange={(e) => setJwtToken(e.target.value)}
                placeholder="Paste JWT or click Generate JWT"
              />
            </div>
            <button type="button" className="fy-btn fy-btn-primary" onClick={generateJwt}>
              Issue Demo JWT
            </button>
          </div>
          <pre className="y3-console">
            {JSON.stringify(
              {
                Authorization: jwtToken ? `Bearer ${jwtToken}` : 'None (Requests return 401)',
                'Content-Type': 'application/json',
              },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {tab === 'history' && (
        <div className="cx-sim-box">
          {history.length === 0 ? (
            <p style={{ margin: 0, color: '#94a3b8' }}>
              No requests sent yet. Switch to API Workbench and click Send API Request.
            </p>
          ) : (
            <table className="y3-dark-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Endpoint</th>
                  <th>Status</th>
                  <th>Latency</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{h.method}</td>
                    <td>{h.endpoint}</td>
                    <td>{h.status}</td>
                    <td>{h.timeMs} ms</td>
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
