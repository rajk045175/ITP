// src/features/CertificateVault/certificateService.js
import { loadFeatureData, saveFeatureData, makeId } from '../../utils/featureStorage';

const NAMESPACE = 'certificateVault';

export const CERTIFICATE_CATEGORIES = [
  'Technical',
  'Internship',
  'Online Course',
  'Workshop / Seminar',
  'Co-curricular',
  'Other',
];

export function loadCertificates(registerNumber) {
  return loadFeatureData(NAMESPACE, registerNumber, []);
}

export function saveCertificates(registerNumber, certs) {
  return saveFeatureData(NAMESPACE, registerNumber, certs);
}

export function createEmptyCertificate() {
  return {
    id: makeId('cert'),
    title: '',
    issuer: '',
    issueDate: '',
    expiryDate: '',
    category: CERTIFICATE_CATEGORIES[0],
    fileUrl: null,
    fileName: null,
    fileType: null,
    createdAt: new Date().toISOString(),
  };
}

export function addCertificate(registerNumber, cert) {
  const next = [{ ...cert }, ...loadCertificates(registerNumber)];
  saveCertificates(registerNumber, next);
  return next;
}

export function updateCertificate(registerNumber, id, patch) {
  const next = loadCertificates(registerNumber).map((c) => (c.id === id ? { ...c, ...patch } : c));
  saveCertificates(registerNumber, next);
  return next;
}

export function deleteCertificate(registerNumber, id) {
  const next = loadCertificates(registerNumber).filter((c) => c.id !== id);
  saveCertificates(registerNumber, next);
  return next;
}

export function isExpired(cert) {
  if (!cert.expiryDate) return false;
  return new Date(cert.expiryDate).getTime() < Date.now();
}

export function filterCertificates(certs, { search = '', category = 'All' } = {}) {
  const q = search.trim().toLowerCase();
  return certs.filter((c) => {
    const matchesSearch =
      !q || c.title.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q);
    const matchesCategory = category === 'All' || c.category === category;
    return matchesSearch && matchesCategory;
  });
}

export function countByCategory(certs) {
  const counts = {};
  certs.forEach((c) => {
    counts[c.category] = (counts[c.category] || 0) + 1;
  });
  return counts;
}
