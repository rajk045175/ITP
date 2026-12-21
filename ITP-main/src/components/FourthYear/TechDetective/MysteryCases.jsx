import React, { useMemo } from 'react';
import {
  Search,
  Clock,
  FileSearch,
  Zap,
  Lock,
  CheckCircle2,
  Play,
  RotateCcw,
  Filter,
} from 'lucide-react';
import {
  MYSTERY_CATEGORIES,
  DIFFICULTY_LEVELS,
  MYSTERY_CASES,
} from '../../../data/techDetectiveData';
import { getCaseStatus } from '../../../utils/techDetectiveStorage';

function diffBadgeClass(diff) {
  if (diff === 'Beginner') return 'td-badge-green';
  if (diff === 'Intermediate') return 'td-badge-blue';
  if (diff === 'Advanced') return 'td-badge-purple';
  return 'td-badge-red';
}

export default function MysteryCases({
  state,
  stats,
  searchQuery,
  categoryFilter,
  difficultyFilter,
  statusFilter,
  onSearchChange,
  onCategoryChange,
  onDifficultyChange,
  onStatusChange,
  onOpenCaseReport,
  onOpenEvidenceBoard,
  onOpenResults,
}) {
  const categoryMap = useMemo(
    () => Object.fromEntries(MYSTERY_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const filteredCases = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    return MYSTERY_CASES.filter((c) => {
      const status = getCaseStatus(c, state, stats);
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (q) {
        const matchTitle = c.title.toLowerCase().includes(q);
        const matchNum = c.caseNumber.toLowerCase().includes(q);
        const matchDesc = c.shortDescription.toLowerCase().includes(q);
        if (!matchTitle && !matchNum && !matchDesc) return false;
      }
      return true;
    });
  }, [searchQuery, categoryFilter, difficultyFilter, statusFilter, state, stats]);

  return (
    <div>
      <div className="td-section-head">
        <div>
          <h1 className="td-welcome-title" style={{ fontSize: 22, margin: '0 0 4px' }}>
            Mystery Cases
          </h1>
          <p className="td-section-sub">
            Browse all {MYSTERY_CASES.length} technical investigation files across 7 domains.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="td-badge td-badge-green">
            {stats.completedCount} Completed
          </span>
          <span className="td-badge td-badge-cyan">
            {stats.activeCount} Active
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="td-filters-bar">
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 11,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8',
            }}
          />
          <input
            type="text"
            className="td-input"
            style={{ width: '100%', paddingLeft: 34 }}
            placeholder="Search by case #, title, or symptom..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search mystery cases"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Filter size={14} color="#94a3b8" />
          <select
            className="td-select"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {MYSTERY_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <select
          className="td-select"
          value={difficultyFilter}
          onChange={(e) => onDifficultyChange(e.target.value)}
          aria-label="Filter by difficulty"
        >
          <option value="all">All Difficulties</option>
          {DIFFICULTY_LEVELS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>

        <select
          className="td-select"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="available">Available</option>
          <option value="active">In Progress</option>
          <option value="completed">Completed</option>
          <option value="locked">Locked</option>
        </select>

        {(searchQuery || categoryFilter !== 'all' || difficultyFilter !== 'all' || statusFilter !== 'all') && (
          <button
            type="button"
            className="td-btn td-btn-secondary"
            style={{ padding: '8px 12px', fontSize: 12 }}
            onClick={() => {
              onSearchChange('');
              onCategoryChange('all');
              onDifficultyChange('all');
              onStatusChange('all');
            }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Cases Grid */}
      {filteredCases.length === 0 ? (
        <div className="td-card" style={{ textAlign: 'center', padding: 36 }}>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            No mystery cases match your current filters.
          </p>
        </div>
      ) : (
        <div className="td-cases-grid">
          {filteredCases.map((c) => {
            const status = getCaseStatus(c, state, stats);
            const cat = categoryMap[c.category];
            const diffInfo = DIFFICULTY_LEVELS.find((d) => d.id === c.difficulty);
            const activeData = state.activeCases?.[c.id];
            const investigatedCount = activeData?.investigatedClueIds?.length || 0;

            return (
              <article
                key={c.id}
                className={`td-card ${status !== 'locked' ? 'td-card-hover' : ''} td-case-card status-${status}`}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                    <span className="td-badge td-badge-blue">{c.caseNumber}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span className={`td-badge ${diffBadgeClass(c.difficulty)}`}>
                        {c.difficulty}
                      </span>
                      {status === 'completed' && (
                        <span className="td-badge td-badge-green">
                          <CheckCircle2 size={11} /> Solved
                        </span>
                      )}
                      {status === 'active' && (
                        <span className="td-badge td-badge-cyan">Active</span>
                      )}
                      {status === 'locked' && (
                        <span className="td-badge td-badge-locked">
                          <Lock size={11} /> Locked
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ fontSize: 11.5, fontWeight: 600, color: cat?.accent || '#22d3ee', marginBottom: 4 }}>
                    {cat?.name}
                  </div>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: '#ffffff', margin: '0 0 8px' }}>
                    {c.title}
                  </h2>
                  <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.5, margin: '0 0 14px' }}>
                    {c.shortDescription}
                  </p>

                  <div className="td-meta-row">
                    <span className="td-meta-item">
                      <Clock size={13} color="#22d3ee" /> {c.estimatedTime}
                    </span>
                    <span className="td-meta-item">
                      <FileSearch size={13} color="#93c5fd" /> {c.clues.length} Clues
                    </span>
                    <span className="td-meta-item" style={{ color: '#fcd34d', fontWeight: 700 }}>
                      <Zap size={13} /> +{c.xpReward} XP
                    </span>
                  </div>

                  {status === 'active' && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11.5, color: '#67e8f9', marginBottom: 5 }}>
                        Progress: {investigatedCount} / {c.clues.length} clues examined
                      </div>
                      <div className="td-progress-track">
                        <div
                          className="td-progress-fill"
                          style={{ width: `${Math.round((investigatedCount / c.clues.length) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  {status === 'locked' ? (
                    <button type="button" className="td-btn td-btn-secondary" style={{ width: '100%' }} disabled>
                      <Lock size={14} /> {diffInfo?.unlockText || 'Locked'}
                    </button>
                  ) : status === 'completed' ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="td-btn td-btn-secondary"
                        style={{ flex: 1 }}
                        onClick={() => onOpenResults(c.id)}
                      >
                        View Results
                      </button>
                      <button
                        type="button"
                        className="td-btn td-btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => onOpenCaseReport(c.id)}
                      >
                        <RotateCcw size={14} /> Re-open
                      </button>
                    </div>
                  ) : status === 'active' ? (
                    <button
                      type="button"
                      className="td-btn td-btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => onOpenEvidenceBoard(c.id)}
                    >
                      <Play size={14} /> Continue Investigation
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="td-btn td-btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => onOpenCaseReport(c.id)}
                    >
                      <Play size={14} /> Start Investigation
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
