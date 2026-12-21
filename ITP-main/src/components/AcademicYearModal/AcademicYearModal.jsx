import React, { useState } from 'react';
import { GraduationCap, Sparkles, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import { ACADEMIC_YEAR_OPTIONS } from '../../config/yearConfig';
import './AcademicYearModal.css';

export default function AcademicYearModal({
  studentName,
  initialYear,
  onConfirmYear,
  allowDismiss = false,
  onClose,
}) {
  const [selectedYear, setSelectedYear] = useState(
    initialYear && Number(initialYear) >= 1 && Number(initialYear) <= 4 ? Number(initialYear) : null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!selectedYear) {
      setError('Please select your current academic year to personalize your NeoPAT dashboard.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onConfirmYear(selectedYear);
    } catch (err) {
      setError(err?.message || 'Unable to save your academic year. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ay-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ay-modal-title">
      <div className="ay-modal-card">
        <div className="ay-modal-header">
          <div className="ay-modal-badge">
            <Sparkles size={15} />
            <span>Personalized NeoPAT Onboarding</span>
          </div>
          <h2 id="ay-modal-title">
            Welcome{studentName ? `, ${studentName}` : ''}! Select Your Academic Year
          </h2>
          <p>
            NeoPAT adapts your dashboard, sidebar navigation, learning tracks, and placement tools to your current stage.
          </p>
        </div>

        {error && (
          <div className="ay-modal-error" role="alert">
            {error}
          </div>
        )}

        <div className="ay-year-grid" role="radiogroup" aria-label="Academic Year">
          {ACADEMIC_YEAR_OPTIONS.map((opt) => {
            const isSelected = selectedYear === opt.year;
            return (
              <button
                key={opt.year}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`ay-year-option ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedYear(opt.year);
                  setError('');
                }}
              >
                <div className="ay-year-option-top">
                  <span
                    className="ay-year-pill"
                    style={{ background: opt.accentBg, color: opt.accentColor }}
                  >
                    <GraduationCap size={14} />
                    {opt.optionLabel}
                  </span>
                  {isSelected && <CheckCircle2 size={18} className="ay-check-icon" />}
                </div>
                <strong className="ay-stage-title">{opt.stageTitle}</strong>
                <span className="ay-stage-sub">{opt.subtitle}</span>
                <p className="ay-stage-desc">{opt.description}</p>
              </button>
            );
          })}
        </div>

        <div className="ay-modal-footer">
          {allowDismiss && onClose && (
            <button type="button" className="np-btn-outline" onClick={onClose} disabled={saving}>
              Cancel
            </button>
          )}
          <button
            type="button"
            className="ay-confirm-btn"
            onClick={handleSave}
            disabled={saving || !selectedYear}
          >
            {saving ? (
              <>
                <Loader2 size={16} className="ay-spin" />
                <span>Saving &amp; Personalizing...</span>
              </>
            ) : (
              <>
                <span>Launch My Dashboard</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
