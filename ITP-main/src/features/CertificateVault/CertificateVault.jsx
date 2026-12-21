import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  X,
  Award,
  FileText,
  Download,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  loadCertificates,
  addCertificate,
  updateCertificate,
  deleteCertificate,
  createEmptyCertificate,
  filterCertificates,
  countByCategory,
  isExpired,
  CERTIFICATE_CATEGORIES,
} from './certificateService';
import { validateAndDescribeFile, formatBytes } from '../../utils/featureStorage';
import './CertificateVault.css';

export default function CertificateVault({ student, onNotify }) {
  const registerNumber = student?.registerNumber;
  const [certs, setCerts] = useState(() => loadCertificates(registerNumber));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [editingCert, setEditingCert] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [previewCert, setPreviewCert] = useState(null);

  const visible = useMemo(() => filterCertificates(certs, { search, category }), [certs, search, category]);
  const categoryCounts = useMemo(() => countByCategory(certs), [certs]);

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function handleSave(form) {
    const exists = certs.some((c) => c.id === form.id);
    const next = exists ? updateCertificate(registerNumber, form.id, form) : addCertificate(registerNumber, form);
    setCerts(next);
    setEditingCert(null);
    notify(exists ? `Updated "${form.title}".` : `"${form.title}" added to your Certificate Vault.`);
  }

  function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    setCerts(deleteCertificate(registerNumber, confirmDelete.id));
    notify(`Deleted "${confirmDelete.title}".`);
    setConfirmDelete(null);
  }

  return (
    <div className="cv-page">
      <div className="cv-header-row">
        <div>
          <h1 className="cv-heading">Certificate Vault</h1>
          <p className="cv-subheading">
            Keep every certification, course completion and workshop proof organised in one place.
          </p>
        </div>
        <button type="button" className="cv-primary-btn" onClick={() => setEditingCert(createEmptyCertificate())}>
          <Plus size={16} /> Upload Certificate
        </button>
      </div>

      <div className="cv-stats-row">
        <div className="cv-stat-card">
          <Award size={18} />
          <div>
            <strong>{certs.length}</strong>
            <span>Total Certificates</span>
          </div>
        </div>
        {CERTIFICATE_CATEGORIES.slice(0, 3).map((cat) => (
          <div className="cv-stat-card" key={cat}>
            <FileText size={18} />
            <div>
              <strong>{categoryCounts[cat] || 0}</strong>
              <span>{cat}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="cv-toolbar">
        <div className="cv-search-box">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search by title or issuer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {CERTIFICATE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="cv-empty-state">
          <Award size={34} strokeWidth={1.5} />
          <h3>{certs.length === 0 ? 'No certificates uploaded yet' : 'No matches found'}</h3>
          <p>
            {certs.length === 0
              ? 'Upload your first certificate to start building your vault.'
              : 'Try a different search term or category.'}
          </p>
        </div>
      ) : (
        <div className="cv-grid">
          {visible.map((cert) => {
            const expired = isExpired(cert);
            return (
              <div className="cv-card" key={cert.id}>
                <div className="cv-card-top">
                  <span className="cv-cat-pill">{cert.category}</span>
                  {expired && (
                    <span className="cv-expired-pill">
                      <AlertTriangle size={12} /> Expired
                    </span>
                  )}
                </div>
                <h3 className="cv-card-title">{cert.title}</h3>
                <p className="cv-card-issuer">{cert.issuer}</p>
                <div className="cv-card-dates">
                  <span>Issued: {cert.issueDate || '—'}</span>
                  {cert.expiryDate && <span>Expires: {cert.expiryDate}</span>}
                </div>
                {cert.fileName && (
                  <p className="cv-file-meta">
                    <FileText size={13} /> {cert.fileName}
                  </p>
                )}
                <div className="cv-card-actions">
                  <button type="button" className="cv-icon-btn" disabled={!cert.fileUrl} onClick={() => setPreviewCert(cert)}>
                    <Eye size={14} /> Preview
                  </button>
                  {cert.fileUrl && (
                    <a className="cv-icon-btn" href={cert.fileUrl} download={cert.fileName}>
                      <Download size={14} /> Download
                    </a>
                  )}
                  <button type="button" className="cv-icon-btn" onClick={() => setEditingCert({ ...cert })}>
                    <Pencil size={14} />
                  </button>
                  <button type="button" className="cv-icon-btn cv-icon-btn-danger" onClick={() => setConfirmDelete(cert)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingCert && (
        <CertificateFormModal cert={editingCert} onSave={handleSave} onClose={() => setEditingCert(null)} />
      )}

      {previewCert && (
        <div className="cv-modal-overlay" onClick={() => setPreviewCert(null)}>
          <div className="cv-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cv-modal-header">
              <h2>{previewCert.title}</h2>
              <button type="button" className="cv-icon-btn" onClick={() => setPreviewCert(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="cv-preview-body">
              {previewCert.fileType?.includes('pdf') ? (
                <iframe title="certificate-preview" src={previewCert.fileUrl} />
              ) : (
                <img src={previewCert.fileUrl} alt={previewCert.title} />
              )}
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="cv-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="cv-confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>Delete "{confirmDelete.title}"?</h3>
            <p>This action can't be undone.</p>
            <div className="cv-confirm-actions">
              <button type="button" className="cv-secondary-btn" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="cv-danger-btn" onClick={handleDeleteConfirmed}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CertificateFormModal({ cert, onSave, onClose }) {
  const [form, setForm] = useState(cert);
  const [fileError, setFileError] = useState('');

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const described = validateAndDescribeFile(file, 'document');
      update('fileUrl', described.objectUrl);
      update('fileName', described.name);
      update('fileType', described.type);
      setFileError('');
      if (!form.title) update('title', file.name.replace(/\.[^.]+$/, ''));
    } catch (err) {
      setFileError(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.issuer.trim()) return;
    onSave(form);
  }

  return (
    <div className="cv-modal-overlay" onClick={onClose}>
      <div className="cv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cv-modal-header">
          <h2>{cert.title ? 'Edit Certificate' : 'Upload Certificate'}</h2>
          <button type="button" className="cv-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form className="cv-form" onSubmit={handleSubmit}>
          <label className="cv-upload-label">
            Certificate File (PDF or Image)
            <div className="cv-upload-box">
              <FileText size={16} />
              <span>{form.fileName || 'PDF, PNG or JPG, up to 8MB'}</span>
              <input type="file" accept="application/pdf,image/png,image/jpeg" onChange={handleFileChange} />
            </div>
            {fileError && <span className="cv-field-error">{fileError}</span>}
          </label>

          <label>
            Certificate Title *
            <input type="text" required value={form.title} onChange={(e) => update('title', e.target.value)} />
          </label>

          <div className="cv-form-row">
            <label>
              Issuing Organisation *
              <input type="text" required value={form.issuer} onChange={(e) => update('issuer', e.target.value)} />
            </label>
            <label>
              Category
              <select value={form.category} onChange={(e) => update('category', e.target.value)}>
                {CERTIFICATE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="cv-form-row">
            <label>
              Issue Date
              <input type="date" value={form.issueDate} onChange={(e) => update('issueDate', e.target.value)} />
            </label>
            <label>
              Expiry Date (optional)
              <input type="date" value={form.expiryDate} onChange={(e) => update('expiryDate', e.target.value)} />
            </label>
          </div>

          <div className="cv-form-actions">
            <button type="button" className="cv-secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cv-primary-btn">
              Save Certificate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
