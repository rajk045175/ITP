import React from 'react';
import { BarChart3, CheckCircle2, TrendingUp, AlertTriangle, Sparkles } from 'lucide-react';
import { StatCard, ProgressBarRow, TrendLineChart } from '../shared/PlacementSharedUI';
import '../shared/PlacementFeatures.css';

export default function RoadmapAnalyticsPanel({
  milestone,
  onConfirmAnalysis,
}) {
  const { analytics } = milestone;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="pf-grid-4">
        <StatCard
          icon={BarChart3}
          label="Activities Completed"
          value={`${analytics.activitiesCompleted}`}
          sub={`${analytics.activitiesAttempted} total attempts`}
        />
        <StatCard
          icon={CheckCircle2}
          iconBg="#dcfce7"
          iconColor="#15803d"
          label="Accuracy"
          value={`${analytics.accuracyPct}%`}
          sub={`${analytics.correctAnswers} correct • ${analytics.incorrectAnswers} incorrect`}
        />
        <StatCard
          icon={TrendingUp}
          iconBg="#eff6ff"
          iconColor="#2563eb"
          label="Questions Attempted"
          value={analytics.questionsAttempted}
          sub={`Avg time: ${analytics.avgTimeSec}s`}
        />
        <StatCard
          icon={Sparkles}
          iconBg="#f3e8ff"
          iconColor="#7c3aed"
          label="Improvement"
          value={
            analytics.improvementDelta === null
              ? 'N/A'
              : `${analytics.improvementDelta >= 0 ? '+' : ''}${analytics.improvementDelta}%`
          }
          sub="Across assessment tries"
        />
      </div>

      <div className="pf-grid-2">
        <div className="np-card" style={{ padding: 14 }}>
          <div className="np-card-header" style={{ marginBottom: 8 }}>
            <span className="np-card-title">Assessment Score History</span>
          </div>
          <TrendLineChart points={analytics.attemptHistory} height={135} />
        </div>

        <div className="np-card" style={{ padding: 14 }}>
          <div className="np-card-header" style={{ marginBottom: 8 }}>
            <span className="np-card-title">Milestone Completion Breakdown</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ProgressBarRow label="1. Learn" value={milestone.learnPct} color="#2563eb" />
            <ProgressBarRow label="2. Practice" value={milestone.practicePct} color="#7c3aed" />
            <ProgressBarRow
              label="3. Assess"
              value={milestone.assessPassed ? 100 : milestone.bestAssessScore || 0}
              color="#16a34a"
            />
            <ProgressBarRow
              label="4. Analyse"
              value={milestone.analysisViewed ? 100 : 0}
              color="#0284c7"
            />
          </div>
        </div>
      </div>

      <div className="pf-grid-2">
        <div className="np-card" style={{ padding: 14 }}>
          <div className="np-card-header" style={{ marginBottom: 8 }}>
            <span className="np-card-title">Topic-Wise Accuracy</span>
          </div>
          {analytics.topicBreakdown.length === 0 ? (
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Attempt practice or assessment questions to generate topic accuracy.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {analytics.topicBreakdown.map((t) => (
                <ProgressBarRow
                  key={t.topic}
                  label={t.topic}
                  value={t.accuracy}
                  color={t.accuracy >= 75 ? '#16a34a' : t.accuracy >= 60 ? '#2563eb' : '#ef4444'}
                />
              ))}
            </div>
          )}
        </div>

        <div className="np-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="np-card-header" style={{ marginBottom: 0 }}>
            <span className="np-card-title">Strengths, Weaknesses &amp; Recommendation</span>
          </div>
          <div className="pf-chip-list">
            {analytics.strongestTopics.map((s) => (
              <span key={s} className="pf-chip match">Strength: {s}</span>
            ))}
            {analytics.weakTopics.map((w) => (
              <span key={w} className="pf-chip missing">Weak: {w}</span>
            ))}
          </div>
          <div className="pf-alert-box info">
            <AlertTriangle size={16} color="#2563eb" />
            <div style={{ fontSize: 12.5 }}>{analytics.recommendation}</div>
          </div>
        </div>
      </div>

      {/* Confirm Analysis to Complete Milestone */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          {milestone.isCompleted
            ? 'Milestone completed and next milestone unlocked!'
            : milestone.assessPassed
            ? 'You passed the assessment! Confirm this performance report to complete the milestone and unlock the next one.'
            : 'Pass the milestone assessment first, then confirm this report to complete the milestone.'}
        </div>
        {!milestone.analysisViewed && (
          <button
            type="button"
            className="np-btn-primary"
            disabled={!milestone.assessPassed}
            onClick={() => onConfirmAnalysis?.(milestone.id, milestone)}
          >
            <CheckCircle2 size={14} /> Confirm Report &amp; Complete Milestone (+{milestone.xpReward} XP)
          </button>
        )}
      </div>
    </div>
  );
}
