import React, { useEffect, useState, useRef } from 'react';
import { Clock } from 'lucide-react';
import { formatDurationHMS } from '../../../utils/companyExamStorage';

export default function ExamTimer({
  endTime,
  isSubmitted,
  onTimeWarning,
  onTimeExpired,
}) {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(0, Math.ceil((endTime - Date.now()) / 1000))
  );
  const warnedThresholdsRef = useRef(new Set());
  const expiredFiredRef = useRef(false);

  useEffect(() => {
    if (isSubmitted || !endTime) return;

    function tick() {
      const secs = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setRemainingSeconds(secs);

      const thresholds = [
        { sec: 600, label: '10 minutes remaining in the examination.' },
        { sec: 300, label: '5 minutes remaining! Please review your answers.' },
        { sec: 60, label: '1 minute remaining! Prepare to submit.' },
      ];

      for (const t of thresholds) {
        if (secs <= t.sec && secs > t.sec - 5 && !warnedThresholdsRef.current.has(t.sec)) {
          warnedThresholdsRef.current.add(t.sec);
          onTimeWarning?.(t.label);
        }
      }

      if (secs <= 0 && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        onTimeExpired?.();
      }
    }

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTime, isSubmitted, onTimeWarning, onTimeExpired]);

  const pillClass =
    remainingSeconds <= 60
      ? 'ce-timer-pill critical'
      : remainingSeconds <= 300
      ? 'ce-timer-pill warn'
      : 'ce-timer-pill';

  return (
    <>
      <div className={pillClass} aria-live="polite" title="Remaining Exam Time">
        <Clock size={15} />
        <span>{formatDurationHMS(remainingSeconds)}</span>
      </div>

      {remainingSeconds > 0 && remainingSeconds <= 10 && !isSubmitted && (
        <div className="ce-countdown-overlay" role="alert">
          Final Countdown: Auto-submitting in {remainingSeconds}s
        </div>
      )}
    </>
  );
}
