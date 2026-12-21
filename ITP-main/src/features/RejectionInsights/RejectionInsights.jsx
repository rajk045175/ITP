import React, { useMemo, useState } from 'react';
import { Plus, X, BarChart3, Pencil, Trash2, Lightbulb, TrendingDown } from 'lucide-react';
import {
  loadRejections,
  addRejection,
  updateRejection,
  deleteRejection,
  createEmptyRejection,
  computeStatistics,
  buildProgressSeries,
  REJECTION_STAGES,
  PERFORMANCE_LEVELS,
  PERF_FIELDS,
} from './rejectionService';
import './RejectionInsights.css';

export default function RejectionInsights({ student, onNotify }) {
  const registerNumber = student?.registerNumber;
  const [records, setRecords] = useState(() => loadRejections(registerNumber));
  const [editingRecord, setEditingRecord] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const stats = useMemo(() => computeStatistics(records), [records]);
  const progressSeries = useMemo(() => buildProgressSeries(records), [records]);

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function handleSave(form) {
    const exists = records.some((r) => r.id === form.id);
    const next = exists ? updateRejection(registerNumber, form.id, form) : addRejection(registerNumber, form);
    setRecords(next);
    setEditingRecord(null);
    notify(exists ? `Updated record for ${form.company}.` : `Logged rejection for ${form.company}.`);
  }

  function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    setRecords(deleteRejection(registerNumber, confirmDelete.id));
    notify(`Removed record for ${confirmDelete.company}.`);
    setConfirmDelete(null);
  }

  return (
    <div className="ri-page">
      <div className="ri-header-row">
        <div>
          <h1 className="ri-heading">Rejection Insights</h1>
          <p className="ri-subheading">
            Log every placement outcome to spot recurring weak areas and track your interview
            performance over time.
          </p>
        </div>
        <button type="button" className="ri-primary-btn" onClick={() => setEditingRecord(createEmptyRejection())}>
          <Plus size={16} /> Log an Outcome
        </button>
      </div>

      {records.length === 0 ? (
        <div className="ri-empty-state">
          <BarChart3 size={34} strokeWidth={1.5} />
          <h3>No records yet</h3>
          <p>Log your first application outcome to start seeing insights.</p>
        </div>
      ) : (
        <>
          <div className="ri-stats-grid">
            <div className="ri-stat-card">
              <strong>{stats.total}</strong>
              <span>Applications Logged</span>
            </div>
            {Object.entries(stats.avgPerformance).map(([label, score]) => (
              <div className="ri-stat-card" key={label}>
                <strong>{score}/4</strong>
                <span>{label} Avg.</span>
              </div>
            ))}
          </div>

          <div className="ri-two-col">
            <div className="ri-panel">
              <h3 className="ri-panel-title">
                <TrendingDown size={15} /> Rejection Stage Breakdown
              </h3>
              <div className="ri-bar-chart">
                {REJECTION_STAGES.map((stage) => {
                  const count = stats.byStage[stage] || 0;
                  const pct = stats.total ? (count / stats.total) * 100 : 0;
                  return (
                    <div className="ri-bar-row" key={stage}>
                      <span className="ri-bar-label">{stage}</span>
                      <div className="ri-bar-track">
                        <div className="ri-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="ri-bar-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ri-panel">
              <h3 className="ri-panel-title">
                <Lightbulb size={15} /> Improvement Recommendations
              </h3>
              <ul className="ri-recommend-list">
                {stats.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          {progressSeries.length > 1 && (
            <div className="ri-panel ri-progress-panel">
              <h3 className="ri-panel-title">Performance Trend Over Time</h3>
              <div className="ri-trend-chart">
                {progressSeries.map((p, i) => (
                  <div className="ri-trend-col" key={i} title={`${p.company}: ${p.avgScore}/4`}>
                    <div className="ri-trend-bar" style={{ height: `${(p.avgScore / 4) * 100}%` }} />
                    <span>{p.company.slice(0, 8)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3 className="ri-section-title">Logged Outcomes</h3>
          <div className="ri-record-list">
            {records.map((r) => (
              <div className="ri-record-row" key={r.id}>
                <div className="ri-record-main">
                  <strong>
                    {r.company} <span>— {r.role}</span>
                  </strong>
                  <p>
                    Rejected at <b>{r.rejectionStage}</b>
                    {r.reason ? ` — ${r.reason}` : ''}
                  </p>
                </div>
                <div className="ri-record-actions">
                  <button type="button" className="ri-icon-btn" onClick={() => setEditingRecord({ ...r })}>
                    <Pencil size={14} />
                  </button>
                  <button type="button" className="ri-icon-btn ri-icon-btn-danger" onClick={() => setConfirmDelete(r)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {editingRecord && (
        <RejectionFormModal record={editingRecord} onSave={handleSave} onClose={() => setEditingRecord(null)} />
      )}

      {confirmDelete && (
        <div className="ri-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="ri-confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>Delete record for "{confirmDelete.company}"?</h3>
            <p>This action can't be undone.</p>
            <div className="ri-confirm-actions">
              <button type="button" className="ri-secondary-btn" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="ri-danger-btn" onClick={handleDeleteConfirmed}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RejectionFormModal({ record, onSave, onClose }) {
  const [form, setForm] = useState(record);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return;
    onSave(form);
  }

  return (
    <div className="ri-modal-overlay" onClick={onClose}>
      <div className="ri-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ri-modal-header">
          <h2>{record.company ? 'Edit Outcome' : 'Log an Outcome'}</h2>
          <button type="button" className="ri-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form className="ri-form" onSubmit={handleSubmit}>
          <div className="ri-form-row">
            <label>
              Company Name *
              <input required value={form.company} onChange={(e) => update('company', e.target.value)} />
            </label>
            <label>
              Job Role *
              <input required value={form.role} onChange={(e) => update('role', e.target.value)} />
            </label>
          </div>
          <div className="ri-form-row">
            <label>
              Application Date
              <input type="date" value={form.applicationDate} onChange={(e) => update('applicationDate', e.target.value)} />
            </label>
            <label>
              Rejection Stage
              <select value={form.rejectionStage} onChange={(e) => update('rejectionStage', e.target.value)}>
                {REJECTION_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Reason for Rejection
            <input value={form.reason} onChange={(e) => update('reason', e.target.value)} />
          </label>

          <div className="ri-perf-grid">
            {PERF_FIELDS.map(({ key, label }) => (
              <label key={key}>
                {label} Performance
                <select value={form[key]} onChange={(e) => update(key, e.target.value)}>
                  {PERFORMANCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <label>
            Personal Notes
            <textarea rows={3} value={form.notes} onChange={(e) => update('notes', e.target.value)} />
          </label>

          <div className="ri-form-actions">
            <button type="button" className="ri-secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ri-primary-btn">
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
