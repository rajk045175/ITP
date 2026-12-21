import React from 'react';

export default function ItpLogo({ compact = false, light = false }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 8 : 10,
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: compact ? 32 : 36,
          height: compact ? 32 : 36,
          borderRadius: 10,
          background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: compact ? 13 : 14,
          letterSpacing: '0.04em',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)',
          flexShrink: 0,
        }}
      >
        ITP
      </div>
      {!compact && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span
            style={{
              fontWeight: 800,
              fontSize: 15,
              letterSpacing: '-0.01em',
              color: light ? '#ffffff' : '#0f172a',
            }}
          >
            ITP
          </span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.03em',
              color: light ? 'rgba(255,255,255,0.78)' : '#64748b',
              textTransform: 'uppercase',
            }}
          >
            Integrated Training Platform
          </span>
        </div>
      )}
    </div>
  );
}
