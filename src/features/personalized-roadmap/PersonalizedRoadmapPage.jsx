import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  Trophy,
  Flame,
  Clock,
  Compass,
  BarChart3,
  Layers,
} from 'lucide-react';
import { getAdvancedRoadmapState } from '../../services/placementCentralService';
import '../shared/PlacementFeatures.css';
import './SequentialRoadmap.css';

export default function PersonalizedRoadmapPage({
  role = 'student',
  currentStudent,
  allStudents = [],
  assignedStudentIds = [],
  passingThresholdOverride = null,
  onUpdatePassingThreshold,
  onNavigate,
  onNotify,
}) {
  const isStudent = role === 'student';
  const isAdmin = role === 'admin';
  const isHr = role === 'hr';

  const [previewYear, setPreviewYear] = useState(
    () => Number(currentStudent?.academicYear) || 1
  );
  const [viewMode, setViewMode] = useState('overview'); // 'overview' | 'all'
  const [adminPassDraft, setAdminPassDraft] = useState(passingThresholdOverride ?? 60);

  const effectiveStudent = useMemo(() => {
    if (!currentStudent) return null;
    if (previewYear === Number(currentStudent.academicYear)) return currentStudent;
    return { ...currentStudent, academicYear: previewYear };
  }, [currentStudent, previewYear]);

  const roadmap = useMemo(
    () =>
      isStudent && effectiveStudent
        ? getAdvancedRoadmapState(effectiveStudent, passingThresholdOverride)
        : null,
    [isStudent, effectiveStudent, passingThresholdOverride]
  );

  // Staff cohort filtering
  const visibleCohort = useMemo(() => {
    if (role === 'mentor' || role === 'tutor') {
      const set = new Set(assignedStudentIds);
      const list = allStudents.filter((s) => set.has(s.registerNumber));
      return list.length > 0 ? list : allStudents;
    }
    if (isHr) {
      return allStudents.filter((s) => Number(s.academicYear) === 4);
    }
    return allStudents;
  }, [role, isHr, allStudents, assignedStudentIds]);

  const cohortRows = useMemo(
    () =>
      visibleCohort.map((st) => ({
        student: st,
        state: getAdvancedRoadmapState(st, passingThresholdOverride),
      })),
    [visibleCohort, passingThresholdOverride]
  );

  function handleOpenMilestone(m) {
    if (!m.unlocked) {
      onNotify?.(`Complete Milestone ${m.number - 1} first to unlock "${m.title}".`);
      return;
    }
    onNavigate?.(`/roadmap/milestone/${m.id}`);
  }

  if (!isStudent || !roadmap) {
    return (
      <div className="pf-page">
        <div className="pf-header-bar">
          <div className="pf-title-group">
            <h1>{role.toUpperCase()} — Roadmap Cohort Overview</h1>
            <p>Monitor student milestone progression and assessment pass thresholds.</p>
          </div>
          {isAdmin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: 12.5, fontWeight: 600 }}>Passing Threshold (%):</label>
              <input
                type="number"
                min={40}
                max={95}
                value={adminPassDraft}
                onChange={(e) => setAdminPassDraft(Number(e.target.value))}
                className="pf-input"
                style={{ width: 80 }}
              />
              <button
                type="button"
                className="np-btn-primary"
                onClick={() => onUpdatePassingThreshold?.(adminPassDraft)}
              >
                Save
              </button>
            </div>
          )}
        </div>

        <div className="np-card">
          <table className="pf-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Year</th>
                <th>Milestones</th>
                <th>Progress</th>
                <th>Current Milestone</th>
              </tr>
            </thead>
            <tbody>
              {cohortRows.map(({ student, state }) => (
                <tr key={student.registerNumber}>
                  <td>
                    <strong>{student.name}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {student.registerNumber}
                    </div>
                  </td>
                  <td>{student.yearLabel}</td>
                  <td>
                    {state.completedCount} / {state.totalCount}
                  </td>
                  <td>
                    <span className="pf-badge-pill pf-pill-blue">{state.percentage}%</span>
                  </td>
                  <td>Milestone {state.currentMilestoneNumber}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const currentMilestone =
    roadmap.milestones.find((m) => m.unlocked && !m.isCompleted) ||
    roadmap.milestones[roadmap.milestones.length - 1];
  const nextMilestone = roadmap.milestones.find(
    (m) => m.number === (currentMilestone?.number || 0) + 1
  );
  const remainingWeeks = Math.max(1, (roadmap.totalCount - roadmap.completedCount) * 2);

  return (
    <div className="pf-page">
      {/* Header Banner */}
      <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Compass size={22} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, fontFamily: 'var(--font-display)' }}>
                {roadmap.title}
              </h1>
              <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
                {roadmap.objective}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label htmlFor="rm-year-select" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
              Change Roadmap:
            </label>
            <select
              id="rm-year-select"
              className="pf-select"
              value={previewYear}
              onChange={(e) => setPreviewYear(Number(e.target.value))}
              style={{ width: 'auto', minWidth: 150 }}
            >
              <option value={1}>Year 1 – Foundation</option>
              <option value={2}>Year 2 – DSA &amp; Core CS</option>
              <option value={3}>Year 3 – Placement &amp; Dev</option>
              <option value={4}>Year 4 – Mock &amp; Drives</option>
            </select>
          </div>
        </div>

        {/* 4 KPI Strip */}
        <div className="pf-grid-4">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-subtle)', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border-light)' }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: `conic-gradient(#16a34a ${roadmap.percentage * 3.6}deg, #e2e8f0 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11.5,
                  fontWeight: 800,
                }}
              >
                {roadmap.percentage}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Overall Progress</div>
              <strong style={{ fontSize: 14 }}>
                {roadmap.completedCount} of {roadmap.totalCount} Milestones
              </strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-subtle)', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border-light)' }}>
            <Trophy size={22} color="#f59e0b" />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Total XP Earned</div>
              <strong style={{ fontSize: 16 }}>{currentStudent?.xp || 0} XP</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-subtle)', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border-light)' }}>
            <Clock size={22} color="#2563eb" />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Est. Completion</div>
              <strong style={{ fontSize: 16 }}>{remainingWeeks} Weeks</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-subtle)', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--border-light)' }}>
            <Flame size={22} color="#ef4444" />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Learning Streak</div>
              <strong style={{ fontSize: 16 }}>{currentStudent?.streak?.current || 0} Days</strong>
            </div>
          </div>
        </div>

        {/* Sub-Nav */}
        <div className="pf-tabs" style={{ margin: 0 }}>
          <button
            type="button"
            className={`pf-tab-btn ${viewMode === 'overview' ? 'active' : ''}`}
            onClick={() => setViewMode('overview')}
          >
            <Compass size={14} /> Roadmap Overview
          </button>
          <button
            type="button"
            className={`pf-tab-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
          >
            <Layers size={14} /> All Milestones
          </button>
          <button
            type="button"
            className="pf-tab-btn"
            onClick={() => onNavigate?.('/roadmap/analytics')}
          >
            <BarChart3 size={14} /> Progress &amp; Analytics
          </button>
        </div>
      </div>

      {/* Current & Next Milestone Banner */}
      {currentMilestone && (
        <div className="np-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', background: '#eff6ff', borderColor: '#bfdbfe' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#1d4ed8' }}>
              CURRENT MILESTONE • {nextMilestone ? `NEXT: MILESTONE ${nextMilestone.number} (${nextMilestone.title})` : 'FINAL MILESTONE'}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>
              Milestone {currentMilestone.number}: {currentMilestone.title}
            </div>
          </div>
          <button
            type="button"
            className="np-btn-primary"
            onClick={() => handleOpenMilestone(currentMilestone)}
          >
            Open Milestone {currentMilestone.number} <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Milestone Journey Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: viewMode === 'all' ? '1fr' : 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: 14,
        }}
      >
        {roadmap.milestones.map((m) => {
          const totalSteps = (m.learnItems?.length || 0) + (m.practiceItems?.length || 0) + 2;
          const doneSteps =
            (m.learnDone || 0) +
            (m.practiceDone || 0) +
            (m.assessPassed ? 1 : 0) +
            (m.analysisViewed ? 1 : 0);
          const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

          const stateStyle = m.isCompleted
            ? { borderColor: '#86efac', background: '#f0fdf4' }
            : m.unlocked
            ? { borderColor: '#93c5fd', background: '#ffffff' }
            : { borderColor: 'var(--border-color)', background: '#f8fafc', opacity: 0.78 };

          return (
            <div
              key={m.id}
              onClick={() => handleOpenMilestone(m)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') handleOpenMilestone(m);
              }}
              style={{
                ...stateStyle,
                borderWidth: '1.5px',
                borderStyle: 'solid',
                borderRadius: 14,
                padding: 18,
                cursor: m.unlocked ? 'pointer' : 'not-allowed',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 999,
                      background: m.isCompleted ? '#22c55e' : m.unlocked ? '#2563eb' : '#cbd5e1',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {m.isCompleted ? <CheckCircle2 size={18} /> : !m.unlocked ? <Lock size={15} /> : m.number}
                  </div>
                  <div>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                      Milestone {m.number}
                    </div>
                    <strong style={{ fontSize: 14.5 }}>{m.title}</strong>
                  </div>
                </div>
                <span className="pf-badge-pill pf-pill-amber" style={{ fontSize: 11 }}>
                  +{m.xpReward || 80} XP
                </span>
              </div>

              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                {m.objective}
              </p>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600, color: m.isCompleted ? '#15803d' : m.unlocked ? '#1d4ed8' : 'var(--text-muted)' }}>
                    {m.isCompleted ? 'Completed' : m.unlocked ? m.statusLabel : 'Locked'}
                  </span>
                  <strong>{pct}%</strong>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: m.isCompleted ? '#22c55e' : '#2563eb',
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                <span>Est. 2 Weeks</span>
                {m.unlocked && (
                  <span style={{ color: '#2563eb', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {m.isCompleted ? 'Review' : 'Continue'} <ArrowRight size={13} />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
