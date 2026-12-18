import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, Lock, Play } from 'lucide-react';

const LOG_EVENTS = [
  { id: 1, time: '10:14:02', level: 'INFO', ip: '192.168.1.14', msg: 'GET /api/courses 200 OK' },
  { id: 2, time: '10:14:09', level: 'WARN', ip: '203.0.113.45', msg: 'POST /api/login 401 — 18 failed attempts' },
  { id: 3, time: '10:14:12', level: 'ALERT', ip: '203.0.113.45', msg: "GET /api/users?id=1' OR '1'='1 — SQLi probe" },
  { id: 4, time: '10:14:21', level: 'INFO', ip: '10.0.4.22', msg: 'GET /api/profile 200 OK' },
];

export default function CyberDefenceLab({ completedMissions, onCompleteMission }) {
  const [tab, setTab] = useState('monitor');
  const [severity, setSeverity] = useState('ALL');
  const [blockedIp, setBlockedIp] = useState('');
  const [patchedSql, setPatchedSql] = useState(false);
  const [bcryptOn, setBcryptOn] = useState(false);
  const [tlsOn, setTlsOn] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const visibleLogs = LOG_EVENTS.filter((l) => severity === 'ALL' || l.level === severity);

  function handleRunAudit() {
    const ipOk = blockedIp.trim() === '203.0.113.45';
    if (ipOk && patchedSql && !completedMissions.includes('y3-m7')) {
      onCompleteMission('y3-m7');
    }
    if (bcryptOn && tlsOn && !completedMissions.includes('y3-m8')) {
      onCompleteMission('y3-m8');
    }
    setStatusMsg({
      threatOk: ipOk && patchedSql,
      cryptoOk: bcryptOn && tlsOn,
    });
  }

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'monitor' ? 'active' : ''}`}
            onClick={() => setTab('monitor')}
          >
            <AlertTriangle size={15} /> Log &amp; Threat Monitor
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'vuln' ? 'active' : ''}`}
            onClick={() => setTab('vuln')}
          >
            <Lock size={15} /> Vulnerability &amp; Encryption
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'response' ? 'active' : ''}`}
            onClick={() => setTab('response')}
          >
            <ShieldCheck size={15} /> Incident Response
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('y3-m7') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 07: SQLi &amp; IP {completedMissions.includes('y3-m7') ? '✓' : '(Block + Patch)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('y3-m8') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 08: Crypto {completedMissions.includes('y3-m8') ? '✓' : '(bcrypt + TLS)'}
          </span>
        </div>
      </div>

      <div className="cx-sim-box">
        {tab === 'monitor' && (
          <>
            <div className="cx-controls-row">
              <div className="cx-input-group">
                <label>Severity Filter:</label>
                <select
                  className="cx-select"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                >
                  <option value="ALL">ALL EVENTS</option>
                  <option value="WARN">WARN</option>
                  <option value="ALERT">ALERT</option>
                </select>
                <label>Block IP:</label>
                <input
                  type="text"
                  className="cx-text-input"
                  value={blockedIp}
                  onChange={(e) => setBlockedIp(e.target.value)}
                  placeholder="203.0.113.45"
                />
              </div>
              <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunAudit}>
                <Play size={14} /> Apply Firewall Rule
              </button>
            </div>

            <table className="y3-dark-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Level</th>
                  <th>Source IP</th>
                  <th>Event</th>
                </tr>
              </thead>
              <tbody>
                {visibleLogs.map((l) => (
                  <tr key={l.id}>
                    <td>{l.time}</td>
                    <td>{l.level}</td>
                    <td>{l.ip}</td>
                    <td>{l.msg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {tab === 'vuln' && (
          <>
            <pre className="y3-console">
{patchedSql
  ? `// SECURE: Parameterized SQL Query\nconst rows = await db.query('SELECT id, name FROM users WHERE id = $1', [req.query.id]);`
  : `// VULNERABLE: String Concatenation\nconst rows = await db.query("SELECT id, name FROM users WHERE id = " + req.query.id);`}
            </pre>
            <div className="y3-feature-row">
              <label className="y3-dark-check">
                <input
                  type="checkbox"
                  checked={patchedSql}
                  onChange={(e) => setPatchedSql(e.target.checked)}
                />
                <span>Use Parameterized SQL Query</span>
              </label>
              <label className="y3-dark-check">
                <input
                  type="checkbox"
                  checked={bcryptOn}
                  onChange={(e) => setBcryptOn(e.target.checked)}
                />
                <span>Enable bcrypt Password Hashing</span>
              </label>
              <label className="y3-dark-check">
                <input
                  type="checkbox"
                  checked={tlsOn}
                  onChange={(e) => setTlsOn(e.target.checked)}
                />
                <span>Enforce TLS 1.3</span>
              </label>
            </div>
            <div>
              <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunAudit}>
                <ShieldCheck size={14} /> Verify Security Controls
              </button>
            </div>
          </>
        )}

        {tab === 'response' && (
          <div className="y3-output-stack">
            <div className="cx-controls-row">
              <span>Run full incident response verification across firewall, SQLi patch, bcrypt, and TLS.</span>
              <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunAudit}>
                <Play size={14} /> Run Security Audit
              </button>
            </div>
            {statusMsg && (
              <div className="y3-dark-metrics">
                <div className="y3-dark-kpi">
                  <span>Firewall &amp; SQLi</span>
                  <strong>{statusMsg.threatOk ? 'Mitigated' : 'Action Needed'}</strong>
                </div>
                <div className="y3-dark-kpi">
                  <span>bcrypt &amp; TLS 1.3</span>
                  <strong>{statusMsg.cryptoOk ? 'Hardened' : 'Action Needed'}</strong>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
