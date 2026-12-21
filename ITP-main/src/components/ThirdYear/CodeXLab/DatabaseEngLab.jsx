import React, { useState } from 'react';
import { Database, Play, Zap } from 'lucide-react';

const INITIAL_ROWS = [
  { id: 1, register_no: '19112022', name: 'MURUGAN', dept: 'CSE', cgpa: 8.74 },
  { id: 2, register_no: '24110218', name: 'KARTHIK S', dept: 'CSE', cgpa: 8.65 },
  { id: 3, register_no: '22110409', name: 'DIVYA B', dept: 'CSE', cgpa: 9.02 },
];

export default function DatabaseEngLab({ completedMissions, onCompleteMission }) {
  const [tab, setTab] = useState('sql');
  const [rows, setRows] = useState(INITIAL_ROWS);
  const [sql, setSql] = useState('SELECT id, register_no, name, cgpa FROM students ORDER BY cgpa DESC;');
  const [queryResult, setQueryResult] = useState(INITIAL_ROWS);
  const [queryMsg, setQueryMsg] = useState('3 row(s) returned.');
  const [indexEnabled, setIndexEnabled] = useState(false);
  const [normalized3NF, setNormalized3NF] = useState(false);

  function handleExecuteSql() {
    const trimmed = sql.trim();
    const upper = trimmed.toUpperCase();

    if (upper.startsWith('SELECT')) {
      const sorted = upper.includes('ORDER BY CGPA DESC')
        ? [...rows].sort((a, b) => b.cgpa - a.cgpa)
        : rows;
      setQueryResult(sorted);
      setQueryMsg(`SELECT executed: ${sorted.length} row(s) returned.`);
    } else if (upper.startsWith('INSERT')) {
      const nextId = rows.length + 1;
      const newRow = {
        id: nextId,
        register_no: `23110${100 + nextId}`,
        name: 'NEW STUDENT',
        dept: 'CSE',
        cgpa: 8.5,
      };
      const next = [...rows, newRow];
      setRows(next);
      setQueryResult(next);
      setQueryMsg(`INSERT executed: 1 row inserted (id=${nextId}).`);
    } else if (upper.startsWith('UPDATE')) {
      const next = rows.map((r, idx) =>
        idx === 0 ? { ...r, cgpa: Number((r.cgpa + 0.05).toFixed(2)) } : r
      );
      setRows(next);
      setQueryResult(next);
      setQueryMsg('UPDATE executed: 1 row updated.');
    } else if (upper.startsWith('DELETE')) {
      if (rows.length > 1) {
        const next = rows.slice(0, -1);
        setRows(next);
        setQueryResult(next);
        setQueryMsg('DELETE executed: 1 row deleted.');
      } else {
        setQueryMsg('DELETE skipped: keep at least 1 sample row.');
      }
    } else {
      setQueryMsg('Supported statements: SELECT, INSERT, UPDATE, DELETE.');
    }

    if (indexEnabled && !completedMissions.includes('y3-m9')) {
      onCompleteMission('y3-m9');
    }
  }

  function handleRunOptimization() {
    if (indexEnabled && !completedMissions.includes('y3-m9')) {
      onCompleteMission('y3-m9');
    }
    if (normalized3NF && !completedMissions.includes('y3-m10')) {
      onCompleteMission('y3-m10');
    }
  }

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'sql' ? 'active' : ''}`}
            onClick={() => setTab('sql')}
          >
            <Database size={15} /> Interactive SQL Console
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'optimize' ? 'active' : ''}`}
            onClick={() => setTab('optimize')}
          >
            <Zap size={15} /> Indexing &amp; 3NF Performance
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('y3-m9') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 09: Index {completedMissions.includes('y3-m9') ? '✓' : '(< 25ms)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('y3-m10') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 10: 3NF {completedMissions.includes('y3-m10') ? '✓' : '(Normalize)'}
          </span>
        </div>
      </div>

      {tab === 'sql' && (
        <div className="cx-sim-box">
          <div className="cx-controls-row">
            <div className="cx-input-group">
              <span>Quick Templates:</span>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => setSql('SELECT id, register_no, name, cgpa FROM students ORDER BY cgpa DESC;')}
              >
                SELECT
              </button>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => setSql("INSERT INTO students (register_no, name, dept, cgpa) VALUES ('23110104', 'NEW STUDENT', 'CSE', 8.50);")}
              >
                INSERT
              </button>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => setSql('UPDATE students SET cgpa = cgpa + 0.05 WHERE id = 1;')}
              >
                UPDATE
              </button>
              <button
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => setSql('DELETE FROM students WHERE id = 4;')}
              >
                DELETE
              </button>
            </div>
            <button type="button" className="fy-btn fy-btn-primary" onClick={handleExecuteSql}>
              <Play size={14} /> Execute Query
            </button>
          </div>

          <textarea
            rows={3}
            className="y3-code-textarea"
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            aria-label="SQL Query Editor"
          />

          <span style={{ fontSize: 12.5, color: '#93c5fd', fontWeight: 600 }}>{queryMsg}</span>

          <table className="y3-dark-table">
            <thead>
              <tr>
                <th>id</th>
                <th>register_no</th>
                <th>name</th>
                <th>dept</th>
                <th>cgpa</th>
              </tr>
            </thead>
            <tbody>
              {queryResult.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.register_no}</td>
                  <td>{r.name}</td>
                  <td>{r.dept}</td>
                  <td>{r.cgpa}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'optimize' && (
        <div className="cx-sim-box">
          <div className="y3-feature-row">
            <label className="y3-dark-check">
              <input
                type="checkbox"
                checked={indexEnabled}
                onChange={(e) => setIndexEnabled(e.target.checked)}
              />
              <span>Create B-Tree Index on students(register_no)</span>
            </label>
            <label className="y3-dark-check">
              <input
                type="checkbox"
                checked={normalized3NF}
                onChange={(e) => setNormalized3NF(e.target.checked)}
              />
              <span>Normalize department table to 3NF</span>
            </label>
            <button type="button" className="fy-btn fy-btn-primary" onClick={handleRunOptimization}>
              <Play size={14} /> Analyze Execution Plan
            </button>
          </div>

          <div className="y3-dark-metrics">
            <div className="y3-dark-kpi">
              <span>Before (Seq Scan)</span>
              <strong>420 ms</strong>
            </div>
            <div className="y3-dark-kpi">
              <span>Current Latency</span>
              <strong>{indexEnabled ? '14 ms' : '420 ms'}</strong>
            </div>
            <div className="y3-dark-kpi">
              <span>Rows Scanned</span>
              <strong>{indexEnabled ? '4 rows' : '120,000 rows'}</strong>
            </div>
            <div className="y3-dark-kpi">
              <span>Schema Form</span>
              <strong>{normalized3NF ? '3NF Validated' : '1NF (Anomalies)'}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
