import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  Clock,
  Award,
  Play,
  FileBarChart2,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import {
  TEST_CATEGORIES,
  COMPANY_TESTS_CATALOG,
} from '../../../data/companyTestsData';
import {
  getTestStatus,
  getTestResult,
} from '../../../utils/companyExamStorage';
import '../../shared/PlacementFeatures.css';
import '../CompanyPrepHub.css';

export default function AvailableTestsPage({
  companies = [],
  initialCompanyId = 'zoho',
  studentId = 'guest',
  onBackToDashboard,
  onStartTestFlow,
  onViewTestResult,
}) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(initialCompanyId || 'all');
  const [categoryFilter, setCategoryFilter] = useState('All Tests');

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === selectedCompanyId) || null,
    [companies, selectedCompanyId]
  );

  const filteredTests = useMemo(() => {
    return COMPANY_TESTS_CATALOG.filter((t) => {
      const companyMatch = selectedCompanyId === 'all' || t.companyId === selectedCompanyId;
      const catMatch = categoryFilter === 'All Tests' || t.category === categoryFilter;
      return companyMatch && catMatch;
    });
  }, [selectedCompanyId, categoryFilter]);

  return (
    <div className="pf-page">
      {/* Breadcrumb & Header */}
      <div className="pf-header-bar">
        <div className="pf-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 4 }}>
            <button
              type="button"
              onClick={onBackToDashboard}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--primary-blue)',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <ArrowLeft size={13} /> Company Prep
            </button>
            <ChevronRight size={13} />
            <span>Tests</span>
          </div>
          <h1>
            Available Tests{selectedCompany ? ` – ${selectedCompany.fullName}` : ' – All Companies'}
          </h1>
          <p>Filter by company or test category and launch proctored mock examinations.</p>
        </div>
        <span className="pf-badge-pill pf-pill-blue">
          {filteredTests.length} Test{filteredTests.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Company Filter Strip */}
      <div className="np-card" style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pf-tab-btn ${selectedCompanyId === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCompanyId('all')}
          >
            All Companies
          </button>
          {companies.map((c) => {
            const active = c.id === selectedCompanyId;
            return (
              <button
                key={c.id}
                type="button"
                className={`pf-tab-btn ${active ? 'active' : ''}`}
                onClick={() => setSelectedCompanyId(c.id)}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 5,
                    background: active ? 'rgba(255,255,255,0.22)' : c.color,
                    color: '#fff',
                    fontSize: 9.5,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {c.initials}
                </span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 8, borderTop: '1px solid var(--border-light)' }}>
          {TEST_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pf-tab-btn ${categoryFilter === cat ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tests List */}
      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filteredTests.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13.5 }}>
            No tests match the selected filters.
          </p>
        ) : (
          filteredTests.map((t) => {
            const status = getTestStatus(studentId, t.id);
            const savedResult = getTestResult(studentId, t.id);

            return (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  flexWrap: 'wrap',
                  padding: '14px 16px',
                  borderRadius: 12,
                  border: '1px solid var(--border-color)',
                  background: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260, flex: 1 }}>
                  <div className="cp-test-icon">
                    <ClipboardCheck size={18} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15 }}>{t.title}</strong>
                      <span className="pf-badge-pill pf-pill-blue" style={{ fontSize: 11 }}>
                        {t.companyName}
                      </span>
                      <span
                        className={`pf-badge-pill ${
                          t.difficulty === 'Easy'
                            ? 'pf-pill-green'
                            : t.difficulty === 'Medium'
                            ? 'pf-pill-amber'
                            : 'pf-pill-red'
                        }`}
                        style={{ fontSize: 11 }}
                      >
                        {t.difficulty}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                      <span>{t.category}</span>
                      <span>{t.questions.length} Question{t.questions.length === 1 ? '' : 's'}</span>
                      <span>
                        <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                        {t.durationMinutes} Minutes
                      </span>
                      <span>
                        <Award size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                        {t.totalMarks} Marks
                      </span>
                      <span>
                        {t.negativeMarking > 0 ? `-${t.negativeMarking} Negative` : 'No Negative'}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    className={`pf-badge-pill ${
                      status === 'Completed'
                        ? 'pf-pill-green'
                        : status === 'In Progress'
                        ? 'pf-pill-amber'
                        : 'pf-pill-gray'
                    }`}
                  >
                    {status}
                    {status === 'Completed' && savedResult ? ` (${savedResult.percentage}%)` : ''}
                  </span>

                  {status === 'Completed' ? (
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => onViewTestResult?.(t.id)}
                    >
                      <FileBarChart2 size={14} /> View Result
                    </button>
                  ) : status === 'In Progress' ? (
                    <button
                      type="button"
                      className="np-btn-primary"
                      onClick={() => onStartTestFlow?.(t.id)}
                    >
                      <RotateCcw size={14} /> Resume
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="np-btn-primary"
                      onClick={() => onStartTestFlow?.(t.id)}
                    >
                      <Play size={14} /> Start Test
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
