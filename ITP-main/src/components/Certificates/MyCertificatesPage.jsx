import React, { useState, useMemo } from 'react';
import {
  Award,
  BookOpen,
  FlaskConical,
  ClipboardCheck,
  Search,
  Eye,
  Download,
  Share2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  Calendar,
  Hash,
  ShieldCheck,
} from 'lucide-react';
import { computeCertificatesSummary } from '../../data/certificatesData';
import './MyCertificatesPage.css';

function CertificateVisual({ cert, studentName, large = false }) {
  return (
    <div
      className={`cert-visual-frame ${large ? 'large' : 'thumb'}`}
      style={{ '--cert-accent': cert.accentColor || '#2563eb' }}
    >
      <div className="cert-visual-border">
        <div className="cert-visual-top">
          <span className="cert-visual-org">{cert.issuer}</span>
          <Award size={large ? 24 : 16} className="cert-visual-seal" />
        </div>

        <div className="cert-visual-center">
          <span className="cert-visual-kicker">CERTIFICATE OF ACHIEVEMENT</span>
          <h4 className="cert-visual-student">{studentName}</h4>
          <p className="cert-visual-desc">
            has successfully completed <strong>{cert.itemName}</strong>
          </p>
        </div>

        <div className="cert-visual-bottom">
          <span>Issued: {cert.issueDateLabel}</span>
          {cert.certificateId && <span>ID: {cert.certificateId}</span>}
        </div>
      </div>
    </div>
  );
}

export default function MyCertificatesPage({
  certificates,
  student,
  globalSearch = '',
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Certificates');
  const [sortBy, setSortBy] = useState('newest');
  const [previewCert, setPreviewCert] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Filter strictly to the currently logged-in student
  const studentCertificates = useMemo(
    () =>
      certificates.filter(
        (c) => !c.studentId || c.studentId === student.registerNumber
      ),
    [certificates, student.registerNumber]
  );

  const summary = useMemo(
    () => computeCertificatesSummary(studentCertificates),
    [studentCertificates]
  );

  // Only show categories supported by existing certificate records
  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(studentCertificates.map((c) => c.category)));
    return ['All Certificates', ...cats];
  }, [studentCertificates]);

  const query = (searchQuery || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    let list = studentCertificates.filter((cert) => {
      const matchesCat =
        categoryFilter === 'All Certificates' || cert.category === categoryFilter;
      const matchesQuery =
        !query ||
        cert.title.toLowerCase().includes(query) ||
        cert.itemName.toLowerCase().includes(query) ||
        (cert.certificateId && cert.certificateId.toLowerCase().includes(query));
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'newest') {
      list = [...list].sort((a, b) => b.issueDate.localeCompare(a.issueDate));
    } else if (sortBy === 'oldest') {
      list = [...list].sort((a, b) => a.issueDate.localeCompare(b.issueDate));
    } else if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [studentCertificates, categoryFilter, query, sortBy]);

  function handleDownload(cert) {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="620" viewBox="0 0 900 620">
  <rect width="900" height="620" fill="#ffffff"/>
  <rect x="24" y="24" width="852" height="572" rx="16" fill="#f8fafc" stroke="${cert.accentColor || '#2563eb'}" stroke-width="4"/>
  <text x="450" y="95" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#475569">${cert.issuer}</text>
  <text x="450" y="175" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#081236">CERTIFICATE OF ACHIEVEMENT</text>
  <text x="450" y="255" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="${cert.accentColor || '#2563eb'}">${student.name}</text>
  <text x="450" y="325" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#334155">has successfully completed ${cert.itemName}</text>
  <text x="450" y="365" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#64748b">${cert.title}</text>
  <text x="140" y="520" font-family="Arial, sans-serif" font-size="15" fill="#475569">Issued: ${cert.issueDateLabel}</text>
  <text x="760" y="520" text-anchor="end" font-family="Arial, sans-serif" font-size="15" fill="#475569">ID: ${cert.certificateId}</text>
</svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateId || cert.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded "${cert.title}"`);
  }

  async function handleShare(cert) {
    const shareText = `${student.name} earned "${cert.title}" (${cert.certificateId}) from ${cert.issuer}.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: cert.title, text: shareText });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      onNotify('Certificate details copied to clipboard.');
    } else {
      onNotify(shareText);
    }
  }

  return (
    <div className="my-certificates-page">
      <div className="cert-page-header">
        <div>
          <div className="lb-title-row">
            <span className="lb-title-icon">
              <Award size={20} />
            </span>
            <h1 className="dashboard-heading">My Certificates</h1>
          </div>
          <p className="courses-page-subtitle">
            Celebrate your achievements and access all your earned certificates in one place.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <section className="cert-summary-grid" aria-label="Certificates Summary">
        <div className="cert-summary-card">
          <span className="cert-sum-icon blue">
            <Award size={18} />
          </span>
          <div>
            <span>Total Certificates Earned</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="cert-summary-card">
          <span className="cert-sum-icon indigo">
            <BookOpen size={18} />
          </span>
          <div>
            <span>Course Certificates</span>
            <strong>{summary.courses}</strong>
          </div>
        </div>

        <div className="cert-summary-card">
          <span className="cert-sum-icon teal">
            <FlaskConical size={18} />
          </span>
          <div>
            <span>Lab Certificates</span>
            <strong>{summary.labs}</strong>
          </div>
        </div>

        <div className="cert-summary-card">
          <span className="cert-sum-icon purple">
            <ClipboardCheck size={18} />
          </span>
          <div>
            <span>Assessment / Test Certificates</span>
            <strong>{summary.assessments}</strong>
          </div>
        </div>
      </section>

      {studentCertificates.length === 0 ? (
        <section className="np-card cert-empty-state">
          <Award size={38} strokeWidth={1.4} />
          <h3>No certificates earned yet</h3>
          <p>
            Complete eligible courses, labs and assessments to start collecting your achievements.
          </p>
        </section>
      ) : (
        <>
          {/* Filter, Search & Sort Controls */}
          <div className="cert-toolbar">
            <div className="cert-cat-pills" role="group" aria-label="Certificate Categories">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`crs-pill ${categoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mc-controls-bar">
              <div className="mc-search-box">
                <Search size={14} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search certificates..."
                  aria-label="Search certificates"
                />
              </div>

              <select
                className="contrib-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort certificates"
              >
                <option value="newest">Sort: Newest</option>
                <option value="oldest">Sort: Oldest</option>
                <option value="name">Sort: Name (A-Z)</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <section className="np-card cert-empty-state">
              <Search size={30} strokeWidth={1.5} />
              <h3>No matching certificates found</h3>
              <p>Try clearing your search or selecting All Certificates.</p>
              <button
                type="button"
                className="np-btn-outline"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('All Certificates');
                }}
              >
                Reset Filters
              </button>
            </section>
          ) : (
            <div className="cert-cards-grid">
              {filtered.map((cert) => (
                <article key={cert.id} className="cert-card">
                  <div
                    className="cert-thumb-click"
                    onClick={() => {
                      setPreviewCert(cert);
                      setZoomLevel(1);
                    }}
                  >
                    <CertificateVisual cert={cert} studentName={student.name} />
                  </div>

                  <div className="cert-card-body">
                    <div className="cert-card-tags">
                      <span className="cert-cat-pill">{cert.category}</span>
                      {cert.validity && (
                        <span className="cert-validity-pill">
                          <ShieldCheck size={12} /> {cert.validity}
                        </span>
                      )}
                    </div>

                    <h2 className="cert-card-title">{cert.title}</h2>
                    <p className="cert-item-name">{cert.itemName}</p>

                    <div className="cert-meta-rows">
                      <span>
                        <Calendar size={12} /> Issued: {cert.issueDateLabel}
                      </span>
                      {cert.certificateId && (
                        <span>
                          <Hash size={12} /> {cert.certificateId}
                        </span>
                      )}
                    </div>

                    <div className="cert-card-actions">
                      <button
                        type="button"
                        className="np-btn-primary"
                        onClick={() => {
                          setPreviewCert(cert);
                          setZoomLevel(1);
                        }}
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>

                      <button
                        type="button"
                        className="np-btn-outline"
                        onClick={() => handleDownload(cert)}
                      >
                        <Download size={13} />
                        <span>Download</span>
                      </button>

                      <button
                        type="button"
                        className="np-btn-outline cert-share-btn"
                        onClick={() => handleShare(cert)}
                        title="Share Certificate"
                        aria-label={`Share ${cert.title}`}
                      >
                        <Share2 size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Large Certificate Preview Modal with Zoom */}
      {previewCert && (
        <div
          className="modal-backdrop"
          onClick={() => setPreviewCert(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="cert-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-head">
              <h3>{previewCert.title}</h3>
              <div className="cert-zoom-controls">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setZoomLevel((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={14} />
                </button>
                <span className="cert-zoom-pct">{Math.round(zoomLevel * 100)}%</span>
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setZoomLevel((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={14} />
                </button>
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setZoomLevel(1)}
                  aria-label="Reset zoom"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => handleDownload(previewCert)}
                >
                  <Download size={14} />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setPreviewCert(null)}
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="cert-preview-stage">
              <div
                className="cert-zoom-canvas"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <CertificateVisual
                  cert={previewCert}
                  studentName={student.name}
                  large
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
