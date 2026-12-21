import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Target,
  Award,
} from 'lucide-react';
import { getRoadmapAssessmentById } from '../../data/roadmapExamAdapter';
import { getTestResult } from '../../utils/companyExamStorage';
import { ProgressBarRow } from '../shared/PlacementSharedUI';
import RoadmapSharedHeader from './RoadmapSharedHeader';

export default function RoadmapAnalysePage({
  roadmap,
  milestone,
  studentId,
  onConfirmAnalysis,
  onNavigate,
}) {
  if (!roadmap || !milestone) return null;

  const assessment = getRoadmapAssessmentById(milestone.id);
  const examResult = assessment ? getTestResult(studentId, assessment.id) : null;

  const learnDone = milestone.learnDone || 0;
  const practiceDone = milestone.practiceDone || 0;
  const learnPct =
    milestone.learnItems?.length > 0
      ? Math.round((learnDone / milestone.learnItems.length) * 100)
      : 100;
  const practicePct =
    milestone.practiceItems?.length > 0
      ? Math.round((practiceDone / milestone.practiceItems.length) * 100)
      : 100;
  const assessScore = examResult?.percentage ?? milestone.bestAssessScore ?? 0;

  const nextMilestone = roadmap.milestones.find(
    (m) => m.number === milestone.number + 1
  );

  const canSignOff = milestone.assessUnlocked && milestone.assessPassed;

  return (
    <div className="pf-page">
      <RoadmapSharedHeader
        roadmap={roadmap}
        milestone={milestone}
        activeSection="analyse"
        subLabel="Analyse"
        onNavigate={onNavigate}
      />

      <div className="pf-grid-3">
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Learn Completion</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{learnPct}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {learnDone} / {milestone.learnItems?.length || 0} topics
          </div>
        </div>
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Practice Completion</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{practicePct}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {practiceDone} / {milestone.practiceItems?.length || 0} exercises
          </div>
        </div>
        <div className="np-card">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Assessment Score</div>
          <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>{assessScore}%</div>
          <div style={{ fontSize: 12, color: milestone.assessPassed ? '#15803d' : '#b45309' }}>
            {milestone.assessPassed ? 'Passed' : 'Not Passed Yet'}
          </div>
        </div>
      </div>

      <div className="pf-grid-2">
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 15.5 }}>Topic-Wise Performance</h3>
          {examResult?.topicBreakdown?.length > 0 ? (
            examResult.topicBreakdown.map((t) => (
              <ProgressBarRow
                key={t.topic}
                label={`${t.topic} (${t.correct}/${t.total})`}
                value={t.accuracy}
                rightText={`${t.accuracy}%`}
                color={t.accuracy >= 70 ? '#16a34a' : t.accuracy >= 50 ? '#f59e0b' : '#dc2626'}
              />
            ))
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
              Complete the Milestone Assessment to see detailed topic-wise breakdown.
            </p>
          )}
        </div>

        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={18} color="#7c3aed" />
            <h3 style={{ margin: 0, fontSize: 15.5 }}>Recommendations &amp; Milestone Completion</h3>
          </div>

          {examResult?.weakTopics?.length > 0 ? (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {examResult.weakTopics.map((wt) => (
                <span key={wt} className="pf-badge-pill pf-pill-amber">
                  <AlertTriangle size={12} /> Review: {wt}
                </span>
              ))}
            </div>
          ) : (
            <span className="pf-badge-pill pf-pill-green" style={{ alignSelf: 'flex-start' }}>
              <CheckCircle2 size={13} /> Strong mastery across milestone topics!
            </span>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
            {!milestone.analysisViewed ? (
              <button
                type="button"
                className="np-btn-primary"
                disabled={!canSignOff}
                style={{ opacity: canSignOff ? 1 : 0.5, cursor: canSignOff ? 'pointer' : 'not-allowed' }}
                onClick={() => onConfirmAnalysis?.(milestone.id, milestone)}
              >
                <Award size={14} /> Confirm Analysis &amp; Complete Milestone (+{milestone.xpReward || 80} XP)
              </button>
            ) : (
              <span className="pf-badge-pill pf-pill-green">
                <CheckCircle2 size={14} /> Milestone {milestone.number} Completed!
              </span>
            )}

            {nextMilestone && milestone.isCompleted && (
              <button
                type="button"
                className="np-btn-primary"
                onClick={() => onNavigate?.(`/roadmap/milestone/${nextMilestone.id}`)}
              >
                Proceed to Milestone {nextMilestone.number} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
