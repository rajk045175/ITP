// src/features/ResumeATS/resumeService.js
import { loadFeatureData, saveFeatureData, makeId } from '../../utils/featureStorage';

const NAMESPACE = 'resumeVersions';
const ANALYSIS_NAMESPACE = 'resumeAnalyses';

export function loadResumeVersions(registerNumber) {
  return loadFeatureData(NAMESPACE, registerNumber, []);
}

export function saveResumeVersions(registerNumber, versions) {
  return saveFeatureData(NAMESPACE, registerNumber, versions);
}

export function createResumeVersion({ name, fileName, fileUrl, fileType, resumeText }) {
  return {
    id: makeId('resume'),
    name,
    fileName,
    fileUrl,
    fileType,
    resumeText: resumeText || '',
    updatedAt: new Date().toISOString(),
  };
}

export function addResumeVersion(registerNumber, version) {
  const next = [version, ...loadResumeVersions(registerNumber)];
  saveResumeVersions(registerNumber, next);
  return next;
}

export function updateResumeVersionText(registerNumber, id, resumeText) {
  const next = loadResumeVersions(registerNumber).map((v) =>
    v.id === id ? { ...v, resumeText, updatedAt: new Date().toISOString() } : v
  );
  saveResumeVersions(registerNumber, next);
  return next;
}

export function deleteResumeVersion(registerNumber, id) {
  const next = loadResumeVersions(registerNumber).filter((v) => v.id !== id);
  saveResumeVersions(registerNumber, next);
  return next;
}

export function renameResumeVersion(registerNumber, id, name) {
  const next = loadResumeVersions(registerNumber).map((v) => (v.id === id ? { ...v, name } : v));
  saveResumeVersions(registerNumber, next);
  return next;
}

// Saved ATS analysis reports, keyed by resume version id, so students can
// revisit past results without re-pasting their resume text.
export function loadSavedAnalyses(registerNumber) {
  return loadFeatureData(ANALYSIS_NAMESPACE, registerNumber, {});
}

export function saveAnalysis(registerNumber, versionId, analysis) {
  const all = loadSavedAnalyses(registerNumber);
  const next = { ...all, [versionId]: analysis };
  saveFeatureData(ANALYSIS_NAMESPACE, registerNumber, next);
  return next;
}
