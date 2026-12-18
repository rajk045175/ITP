import React from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import './CgpaGapIndicator.css';

export default function CgpaGapIndicator({ analysis, compact = false }) {
  if (!analysis) return null;

  const {
    cgpaStatus,
    studentCgpaLabel,
    requiredCgpaLabel,
    cgpaGapLabel,
    progressPct,
    meetsCgpa,
    isEligible,
    unmetReasons,
  } = analysis;

  const toneClass =
    cgpaStatus === 'shortfall'
      ? 'shortfall'
      : cgpaStatus === 'missing_profile'
      ? 'warning'
      : 'eligible';

  return (
    <div
      className={`cgpa-gap-box ${toneClass} ${compact ? 'compact' : ''}`}
      aria-label="CGPA Gap Analysis"
    >
      <div className="cgpa-gap-top">
        <span className={`cgpa-gap-badge ${toneClass}`}>
          {cgpaStatus === 'shortfall' ? (
            <>
              <AlertTriangle size={12} /> CGPA Shortfall
            </>
          ) : cgpaStatus === 'missing_profile' ? (
            <>
              <AlertTriangle size={12} /> Update Profile
            </>
          ) : cgpaStatus === 'no_restriction' ? (
            <>
              <Info size={12} /> No CGPA restriction
            </>
          ) : (
            <>
              <CheckCircle2 size={12} /> Eligible
            </>
          )}
        </span>

        {cgpaStatus !== 'no_restriction' && cgpaStatus !== 'missing_profile' && (
          <span className="cgpa-gap-compare">
            Your CGPA: <strong>{studentCgpaLabel}</strong> | Required:{' '}
            <strong>{requiredCgpaLabel}</strong>
          </span>
        )}
      </div>

      <div className="cgpa-gap-message-row">
        {cgpaStatus === 'eligible' && (
          <span className="cgpa-gap-msg ok">
            You meet the CGPA requirement.
          </span>
        )}
        {cgpaStatus === 'shortfall' && (
          <span className="cgpa-gap-msg shortfall">
            You are short by <strong>{cgpaGapLabel}</strong> CGPA points.
          </span>
        )}
        {cgpaStatus === 'no_restriction' && (
          <span className="cgpa-gap-msg ok">No CGPA restriction</span>
        )}
        {cgpaStatus === 'missing_profile' && (
          <span className="cgpa-gap-msg warning">
            Update your academic profile
          </span>
        )}
      </div>

      {cgpaStatus === 'shortfall' && (
        <div
          className="cgpa-gap-progress-wrap"
          title={`${studentCgpaLabel} / ${requiredCgpaLabel} CGPA (${progressPct}%)`}
        >
          <div className="cgpa-gap-track">
            <div
              className="cgpa-gap-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="cgpa-gap-pct">{progressPct}%</span>
        </div>
      )}

      {!isEligible && meetsCgpa && unmetReasons.length > 0 && (
        <div className="cgpa-gap-other-note">
          Other eligibility criteria not met: {unmetReasons.join(' • ')}
        </div>
      )}
    </div>
  );
}
