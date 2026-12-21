import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ViolationMonitor({
  active = true,
  maxWarnings = 3,
  violationCount = 0,
  inactivityTimeoutSeconds = 120,
  onViolation,
  onMaxViolationsReached,
  onFullscreenChange,
  onConnectivityChange,
}) {
  const [activeAlert, setActiveAlert] = useState(null);
  const [inactivityAlert, setInactivityAlert] = useState(false);

  const lastViolationTsRef = useRef(0);
  const blurTimerRef = useRef(null);
  const inactivityTimerRef = useRef(null);
  const maxTriggeredRef = useRef(false);

  const triggerViolation = (reason) => {
    if (!active || maxTriggeredRef.current) return;
    const now = Date.now();
    if (now - lastViolationTsRef.current < 1500) return;
    lastViolationTsRef.current = now;

    const nextCount = violationCount + 1;
    onViolation?.(reason, now);

    if (nextCount >= maxWarnings) {
      maxTriggeredRef.current = true;
      setActiveAlert({
        title: 'Maximum Violations Reached!',
        message: `${reason}.`,
        count: nextCount,
        isFinal: true,
        policyText: `Maximum warnings (${maxWarnings}/${maxWarnings}) reached. Automatically submitting your test...`,
      });
      onMaxViolationsReached?.();
    } else if (nextCount === maxWarnings - 1) {
      setActiveAlert({
        title: `Final Warning! Warning ${nextCount} of ${maxWarnings}.`,
        message: `${reason}.`,
        count: nextCount,
        isFinal: false,
        policyText: 'One more violation will automatically submit your test.',
      });
    } else {
      setActiveAlert({
        title: `Tab Switch Detected! Warning ${nextCount} of ${maxWarnings}.`,
        message: `${reason}.`,
        count: nextCount,
        isFinal: false,
        policyText: 'Another violation will give a final warning. The 3rd violation will automatically submit your test.',
      });
    }
  };

  useEffect(() => {
    if (!active) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (blurTimerRef.current) {
          clearTimeout(blurTimerRef.current);
          blurTimerRef.current = null;
        }
        triggerViolation('You have switched away from the test window or opened another tab');
      }
    };

    const handleWindowBlur = () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
      blurTimerRef.current = setTimeout(() => {
        if (!document.hasFocus() && document.visibilityState !== 'hidden') {
          triggerViolation('Window focus moved outside the examination environment');
        }
      }, 650);
    };

    const handleWindowFocus = () => {
      if (blurTimerRef.current) {
        clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
    };

    const handleFsChange = () => {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      onFullscreenChange?.(isFs);
    };

    const handleContextMenu = (e) => e.preventDefault();
    const handleClipboard = (e) => e.preventDefault();

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x'].includes(e.key.toLowerCase())) {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag !== 'textarea') {
          e.preventDefault();
        }
      }
    };

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'Your examination is in progress. Leaving will not stop the timer.';
      return e.returnValue;
    };

    const handleOnline = () => onConnectivityChange?.(true);
    const handleOffline = () => onConnectivityChange?.(false);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleClipboard);
    document.addEventListener('paste', handleClipboard);
    document.addEventListener('cut', handleClipboard);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleClipboard);
      document.removeEventListener('paste', handleClipboard);
      document.removeEventListener('cut', handleClipboard);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  });

  useEffect(() => {
    if (!active) return;
    const ms = Math.max(30, inactivityTimeoutSeconds) * 1000;

    const resetIdle = () => {
      setInactivityAlert(false);
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = setTimeout(() => {
        setInactivityAlert(true);
      }, ms);
    };

    resetIdle();
    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
    };
  }, [active, inactivityTimeoutSeconds]);

  const remaining = Math.max(0, maxWarnings - (activeAlert?.count || violationCount));

  return (
    <>
      {activeAlert && (
        <div className="ce-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="ce-viol-title">
          <div className="ce-modal-card" style={{ alignItems: 'center', textAlign: 'center', maxWidth: 440, padding: 28 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 999,
                background: '#fee2e2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={28} />
            </div>

            <h2 id="ce-viol-title" style={{ margin: 0, fontSize: 20, color: '#b91c1c' }}>
              {activeAlert.title}
            </h2>

            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {activeAlert.message}
            </p>

            <span className="pf-badge-pill pf-pill-amber" style={{ fontSize: 13, padding: '6px 14px' }}>
              Warning {activeAlert.count} of {maxWarnings}
            </span>

            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-muted)' }}>
              {activeAlert.policyText ||
                `${remaining} warning${remaining === 1 ? '' : 's'} remaining.`}
            </p>

            {!activeAlert.isFinal && (
              <button
                type="button"
                className="np-btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '10px 18px' }}
                onClick={() => setActiveAlert(null)}
              >
                Continue Test
              </button>
            )}
          </div>
        </div>
      )}

      {inactivityAlert && !activeAlert && (
        <div
          className="ce-violation-toast"
          style={{ background: '#78350f', borderColor: '#f59e0b' }}
          role="status"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 13.5 }}>Inactivity Detected</strong>
            <button
              type="button"
              onClick={() => setInactivityAlert(false)}
              style={{ background: 'transparent', border: 'none', color: '#fde68a', cursor: 'pointer', fontWeight: 700 }}
            >
              Dismiss
            </button>
          </div>
          <p style={{ fontSize: 12.5, margin: '6px 0 0', color: '#fef3c7' }}>
            No activity detected recently. Please continue your examination — the timer is still running.
          </p>
        </div>
      )}
    </>
  );
}
