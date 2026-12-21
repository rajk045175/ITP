// src/utils/featureStorage.js
//
// Reusable, safe localStorage utilities shared by every Placement & Career
// Tools feature. Each feature calls these with its own namespace so data
// never collides with the existing LMS storage keys or with other students.
//
// NOTE ON FILES: localStorage has a ~5MB total budget per origin, so we
// never store large binaries there. Files (certificates, resumes, project
// screenshots) are validated for type/size and kept as object URLs for the
// current browser session; only lightweight metadata (name, size, type,
// a session-scoped blob URL) is persisted. This keeps the layer easy to
// swap for a real backend/API later — see docs at the bottom of this file.

const APP_PREFIX = 'neopat_pct'; // Placement & Career Tools

function buildKey(namespace, registerNumber) {
  const student = registerNumber || 'guest';
  return `${APP_PREFIX}:${namespace}:${student}`;
}

/** Safely read & JSON-parse a value for a given feature namespace + student. */
export function loadFeatureData(namespace, registerNumber, fallback) {
  try {
    const raw = window.localStorage.getItem(buildKey(namespace, registerNumber));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (err) {
    console.warn(`[featureStorage] Failed to load "${namespace}":`, err);
    return fallback;
  }
}

/** Safely JSON-stringify & persist a value for a given feature namespace + student. */
export function saveFeatureData(namespace, registerNumber, value) {
  try {
    window.localStorage.setItem(buildKey(namespace, registerNumber), JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[featureStorage] Failed to save "${namespace}":`, err);
    return false;
  }
}

export function clearFeatureData(namespace, registerNumber) {
  try {
    window.localStorage.removeItem(buildKey(namespace, registerNumber));
    return true;
  } catch (err) {
    console.warn(`[featureStorage] Failed to clear "${namespace}":`, err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// File handling helpers (used by Project Showcase, Certificate Vault, Resume)
// ---------------------------------------------------------------------------

export const FILE_LIMITS = {
  image: { maxSizeMB: 4, types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] },
  document: {
    maxSizeMB: 8,
    types: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
};

/**
 * Validates a File object against a size/type profile and, if valid,
 * returns lightweight metadata plus a session-scoped object URL for preview.
 * Throws a descriptive Error if validation fails (callers should catch and
 * surface it as a toast/notification).
 */
export function validateAndDescribeFile(file, profile = 'document') {
  if (!file) throw new Error('No file selected.');
  const limits = FILE_LIMITS[profile] || FILE_LIMITS.document;

  if (limits.types.length && !limits.types.includes(file.type)) {
    throw new Error(
      `Unsupported file type "${file.type || 'unknown'}". Allowed: ${limits.types.join(', ')}`
    );
  }
  const sizeMB = file.size / (1024 * 1024);
  if (sizeMB > limits.maxSizeMB) {
    throw new Error(
      `"${file.name}" is ${sizeMB.toFixed(1)}MB, which exceeds the ${limits.maxSizeMB}MB limit.`
    );
  }

  return {
    name: file.name,
    size: file.size,
    type: file.type,
    // Object URLs live only for this browser session (until revoked/reload).
    // This is clearly a demo/local-only mechanism — a real backend would
    // upload the file and return a persistent URL instead.
    objectUrl: URL.createObjectURL(file),
    uploadedAt: new Date().toISOString(),
  };
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function makeId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

/*
 * REPLACING THIS LAYER WITH A REAL BACKEND LATER
 * -----------------------------------------------
 * Every feature's `*service.js` file only calls loadFeatureData/saveFeatureData
 * (never localStorage directly). To swap in a real API:
 *   1. Keep each service's exported function names/signatures identical.
 *   2. Replace the body of the load/save calls with fetch() calls to your API.
 *   3. Replace validateAndDescribeFile's objectUrl with an upload call that
 *      returns a persistent URL.
 * No feature component needs to change.
 */
