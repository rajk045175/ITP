// src/features/RejectionInsights/rejectionService.js
import { loadFeatureData, saveFeatureData, makeId } from '../../utils/featureStorage';

const NAMESPACE = 'rejectionInsights';

export const REJECTION_STAGES = ['Resume Shortlist', 'Aptitude Test', 'Technical Interview', 'HR Interview', 'Offer Stage'];
export const PERFORMANCE_LEVELS = ['Poor', 'Average', 'Good', 'Excellent'];

export function loadRejections(registerNumber) {
  return loadFeatureData(NAMESPACE, registerNumber, []);
}

export function saveRejections(registerNumber, records) {
  return saveFeatureData(NAMESPACE, registerNumber, records);
}

export function createEmptyRejection() {
  return {
    id: makeId('rej'),
    company: '',
    role: '',
    applicationDate: '',
    recruitmentStage: REJECTION_STAGES[0],
    rejectionStage: REJECTION_STAGES[0],
    reason: '',
    aptitudePerformance: 'Average',
    technicalPerformance: 'Average',
    communicationPerformance: 'Average',
    hrPerformance: 'Average',
    notes: '',
    createdAt: new Date().toISOString(),
  };
}

export function addRejection(registerNumber, record) {
  const next = [record, ...loadRejections(registerNumber)];
  saveRejections(registerNumber, next);
  return next;
}

export function updateRejection(registerNumber, id, patch) {
  const next = loadRejections(registerNumber).map((r) => (r.id === id ? { ...r, ...patch } : r));
  saveRejections(registerNumber, next);
  return next;
}

export function deleteRejection(registerNumber, id) {
  const next = loadRejections(registerNumber).filter((r) => r.id !== id);
  saveRejections(registerNumber, next);
  return next;
}

const PERF_SCORE = { Poor: 1, Average: 2, Good: 3, Excellent: 4 };
const PERF_FIELDS = [
  { key: 'aptitudePerformance', label: 'Aptitude' },
  { key: 'technicalPerformance', label: 'Technical Interview' },
  { key: 'communicationPerformance', label: 'Communication' },
  { key: 'hrPerformance', label: 'HR Interview' },
];

export function computeStatistics(records) {
  if (records.length === 0) {
    return { total: 0, byStage: {}, avgPerformance: {}, weakestAreas: [], recommendations: [] };
  }

  const byStage = {};
  records.forEach((r) => {
    byStage[r.rejectionStage] = (byStage[r.rejectionStage] || 0) + 1;
  });

  const avgPerformance = {};
  PERF_FIELDS.forEach(({ key, label }) => {
    const scores = records.map((r) => PERF_SCORE[r[key]] || 2);
    avgPerformance[label] = Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2));
  });

  const weakestAreas = Object.entries(avgPerformance)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 2)
    .map(([label]) => label);

  const recommendations = [];
  if (weakestAreas.includes('Technical Interview')) {
    recommendations.push('Technical interviews are a recurring weak point — practice DSA and core-subject mock interviews via Labs & Tests.');
  }
  if (weakestAreas.includes('Communication')) {
    recommendations.push('Communication scores are low — use the GD & Communication Practice module regularly.');
  }
  if (weakestAreas.includes('Aptitude')) {
    recommendations.push('Aptitude performance needs work — revisit timed practice tests.');
  }
  if (weakestAreas.includes('HR Interview')) {
    recommendations.push('HR rounds are a weak spot — rehearse common HR questions in the Practice module.');
  }
  const mostCommonStage = Object.entries(byStage).sort((a, b) => b[1] - a[1])[0];
  if (mostCommonStage && mostCommonStage[1] >= 2) {
    recommendations.push(`Most rejections happen at the "${mostCommonStage[0]}" stage — focus your prep there first.`);
  }
  if (recommendations.length === 0) {
    recommendations.push('Not enough patterns yet — keep logging outcomes to get tailored recommendations.');
  }

  return {
    total: records.length,
    byStage,
    avgPerformance,
    weakestAreas,
    recommendations,
  };
}

export function buildProgressSeries(records) {
  // Oldest -> newest, average performance score per application, to show trend over time.
  const sorted = [...records].sort((a, b) => new Date(a.applicationDate) - new Date(b.applicationDate));
  return sorted.map((r) => {
    const scores = PERF_FIELDS.map(({ key }) => PERF_SCORE[r[key]] || 2);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    return { company: r.company, applicationDate: r.applicationDate, avgScore: Number(avg.toFixed(2)) };
  });
}

export { PERF_FIELDS };
