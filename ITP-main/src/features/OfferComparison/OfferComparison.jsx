import React, { useMemo, useState } from 'react';
import { Plus, X, Briefcase, Pencil, Trash2, TrendingUp, ThumbsUp, ThumbsDown } from 'lucide-react';
import {
  loadOffers,
  addOffer,
  updateOffer,
  deleteOffer,
  createEmptyOffer,
  buildComparisonSummary,
  buildDecisionNotes,
  WORK_MODES,
} from './offerService';
import './OfferComparison.css';

const COMPARE_FIELDS = [
  { key: 'ctc', label: 'CTC' },
  { key: 'inHand', label: 'In-hand Salary' },
  { key: 'location', label: 'Location' },
  { key: 'workMode', label: 'Work Mode' },
  { key: 'bondDuration', label: 'Bond Duration' },
  { key: 'serviceAgreement', label: 'Service Agreement' },
  { key: 'benefits', label: 'Benefits' },
  { key: 'joiningDate', label: 'Joining Date' },
  { key: 'workingHours', label: 'Working Hours' },
  { key: 'growthOpportunities', label: 'Growth Opportunities' },
];

export default function OfferComparison({ student, onNotify }) {
  const registerNumber = student?.registerNumber;
  const [offers, setOffers] = useState(() => loadOffers(registerNumber));
  const [editingOffer, setEditingOffer] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const summary = useMemo(() => buildComparisonSummary(offers), [offers]);
  const offersToCompare = selectedIds.length >= 2 ? offers.filter((o) => selectedIds.includes(o.id)) : offers;

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function handleSave(form) {
    const exists = offers.some((o) => o.id === form.id);
    const next = exists ? updateOffer(registerNumber, form.id, form) : addOffer(registerNumber, form);
    setOffers(next);
    setEditingOffer(null);
    notify(exists ? `Updated offer from ${form.company}.` : `Added offer from ${form.company}.`);
  }

  function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    setOffers(deleteOffer(registerNumber, confirmDelete.id));
    notify(`Removed offer from ${confirmDelete.company}.`);
    setConfirmDelete(null);
  }

  function toggleSelect(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div className="oc-page">
      <div className="oc-header-row">
        <div>
          <h1 className="oc-heading">Offer Comparison</h1>
          <p className="oc-subheading">
            Add every offer you receive and compare them side by side. We only surface the facts —
            the decision is always yours.
          </p>
        </div>
        <button type="button" className="oc-primary-btn" onClick={() => setEditingOffer(createEmptyOffer())}>
          <Plus size={16} /> Add Offer
        </button>
      </div>

      {offers.length === 0 ? (
        <div className="oc-empty-state">
          <Briefcase size={34} strokeWidth={1.5} />
          <h3>No offers added yet</h3>
          <p>Add your first placement offer to start comparing.</p>
        </div>
      ) : (
        <>
          {summary && (
            <div className="oc-summary-banner">
              <TrendingUp size={16} />
              <div>
                {summary.highestCtc && (
                  <span>
                    Highest CTC: <strong>{summary.highestCtc.company}</strong> ({summary.highestCtc.value})
                  </span>
                )}
                {summary.lowestBond && (
                  <span>
                    Shortest Bond: <strong>{summary.lowestBond.company}</strong> ({summary.lowestBond.value})
                  </span>
                )}
                {summary.remoteOptions.length > 0 && <span>Remote options: {summary.remoteOptions.join(', ')}</span>}
              </div>
            </div>
          )}

          <div className="oc-table-wrap">
            <table className="oc-table">
              <thead>
                <tr>
                  <th>Compare</th>
                  <th>Offer</th>
                  {offersToCompare.map((o) => (
                    <th key={o.id}>
                      <div className="oc-table-head-cell">
                        <span>{o.company}</span>
                        <small>{o.role}</small>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td />
                  <td className="oc-row-label">Select for comparison</td>
                  {offersToCompare.map((o) => (
                    <td key={o.id}>
                      <input type="checkbox" checked={selectedIds.includes(o.id)} onChange={() => toggleSelect(o.id)} />
                    </td>
                  ))}
                </tr>
                {COMPARE_FIELDS.map((field) => {
                  const values = offersToCompare.map((o) => o[field.key]);
                  const allSame = values.every((v) => v === values[0]);
                  return (
                    <tr key={field.key}>
                      <td />
                      <td className="oc-row-label">{field.label}</td>
                      {offersToCompare.map((o) => (
                        <td key={o.id} className={!allSame ? 'oc-cell-diff' : ''}>
                          {o[field.key] || '—'}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr>
                  <td />
                  <td className="oc-row-label">Actions</td>
                  {offersToCompare.map((o) => (
                    <td key={o.id}>
                      <div className="oc-table-actions">
                        <button type="button" className="oc-icon-btn" onClick={() => setEditingOffer({ ...o })}>
                          <Pencil size={13} />
                        </button>
                        <button type="button" className="oc-icon-btn oc-icon-btn-danger" onClick={() => setConfirmDelete(o)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="oc-section-title">Decision Support</h3>
          <div className="oc-notes-grid">
            {offers.map((o) => {
              const notes = buildDecisionNotes(o);
              return (
                <div className="oc-notes-card" key={o.id}>
                  <h4>
                    {o.company} <span>— {o.role}</span>
                  </h4>
                  <div className="oc-notes-col">
                    <p className="oc-notes-heading oc-good">
                      <ThumbsUp size={13} /> Advantages
                    </p>
                    <ul>
                      {notes.advantages.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="oc-notes-col">
                    <p className="oc-notes-heading oc-bad">
                      <ThumbsDown size={13} /> Disadvantages
                    </p>
                    <ul>
                      {notes.disadvantages.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {editingOffer && <OfferFormModal offer={editingOffer} onSave={handleSave} onClose={() => setEditingOffer(null)} />}

      {confirmDelete && (
        <div className="oc-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="oc-confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>Remove offer from "{confirmDelete.company}"?</h3>
            <p>This action can't be undone.</p>
            <div className="oc-confirm-actions">
              <button type="button" className="oc-secondary-btn" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="oc-danger-btn" onClick={handleDeleteConfirmed}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OfferFormModal({ offer, onSave, onClose }) {
  const [form, setForm] = useState(offer);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return;
    onSave(form);
  }

  return (
    <div className="oc-modal-overlay" onClick={onClose}>
      <div className="oc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="oc-modal-header">
          <h2>{offer.company ? 'Edit Offer' : 'Add Offer'}</h2>
          <button type="button" className="oc-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form className="oc-form" onSubmit={handleSubmit}>
          <div className="oc-form-row">
            <label>
              Company Name *
              <input required value={form.company} onChange={(e) => update('company', e.target.value)} />
            </label>
            <label>
              Job Role *
              <input required value={form.role} onChange={(e) => update('role', e.target.value)} />
            </label>
          </div>
          <div className="oc-form-row">
            <label>
              CTC
              <input value={form.ctc} onChange={(e) => update('ctc', e.target.value)} placeholder="e.g. 6 LPA" />
            </label>
            <label>
              In-hand Salary
              <input value={form.inHand} onChange={(e) => update('inHand', e.target.value)} placeholder="e.g. 42,000/month" />
            </label>
          </div>
          <div className="oc-form-row">
            <label>
              Location
              <input value={form.location} onChange={(e) => update('location', e.target.value)} />
            </label>
            <label>
              Work Mode
              <select value={form.workMode} onChange={(e) => update('workMode', e.target.value)}>
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="oc-form-row">
            <label>
              Bond Duration (months)
              <input value={form.bondDuration} onChange={(e) => update('bondDuration', e.target.value)} placeholder="e.g. 12" />
            </label>
            <label>
              Service Agreement
              <input value={form.serviceAgreement} onChange={(e) => update('serviceAgreement', e.target.value)} />
            </label>
          </div>
          <label>
            Benefits
            <input value={form.benefits} onChange={(e) => update('benefits', e.target.value)} placeholder="Health insurance, PF, bonuses..." />
          </label>
          <div className="oc-form-row">
            <label>
              Joining Date
              <input type="date" value={form.joiningDate} onChange={(e) => update('joiningDate', e.target.value)} />
            </label>
            <label>
              Working Hours
              <input value={form.workingHours} onChange={(e) => update('workingHours', e.target.value)} placeholder="e.g. 9:30 - 6:30" />
            </label>
          </div>
          <label>
            Growth Opportunities
            <textarea rows={2} value={form.growthOpportunities} onChange={(e) => update('growthOpportunities', e.target.value)} />
          </label>
          <div className="oc-form-actions">
            <button type="button" className="oc-secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="oc-primary-btn">
              Save Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
