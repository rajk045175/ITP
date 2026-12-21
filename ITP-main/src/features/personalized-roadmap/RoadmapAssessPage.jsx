import React from 'react';
import {
  ClipboardCheck,
  Clock,
  Award,
  AlertCircle,
  Play,
  FileBarChart2,
  Lock,
} from 'lucide-react';
import { getRoadmapAssessmentById } from '../../data/roadmapExamAdapter';
import { getTestStatus, getTestResult, clearExamSessionForRetake } from '../../utils/companyExamStorage';
import RoadmapSharedHeader from './RoadmapSharedHeader';

export default function RoadmapAssessPage({
  roadmap,
  milestone,
  studentId,
  onNavigate,
}) {
  if (!roadmap || !milestone) return null;

  const assessment = getRoadmapAssessmentById(milestone.id);
  const status = assessment ? getTestStatus(studentId, assessment.id) : 'Not Attempted';
  const savedResult = assessment ? getTestResult(studentId, assessment.id) : null;
  const ready = milestone.assessUnlocked;

  return (
    <div className="pf-page">
      <RoadmapSharedHeader
        roadmap={roadmap}
        milestone={milestone}
        activeSection="assess"
        subLabel="Assess"
        onNavigate={onNavigate}
      />

      {assessment ? (
        <div className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: '#eff6ff',
                  color: '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ClipboardCheck size={22} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 17 }}>{assessment.title}</h2>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  Milestone {milestone.number} • {assessment.category}
                </div>
              </div>
            </div>

            <span
              className={`pf-badge-pill ${
                status === 'Completed'
                  ? 'pf-pill-green'
                  : status === 'In Progress'
                  ? 'pf-pill-amber'
                  : 'pf-pill-blue'
              }`}
            >
              {status}
              {status === 'Completed' && savedResult ? ` (${savedResult.percentage}%)` : ''}
            </span>
          </div>

          <div className="pf-grid-4">
            <div style={{ background: 'var(--bg-subtle)', padding: 12, borderRadius: 10, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Questions</div>
              <strong style={{ fontSize: 16 }}>{assessment.questions.length}</strong>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: 12, borderRadius: 10, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Duration</div>
              <strong style={{ fontSize: 16 }}>
                <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {assessment.durationMinutes} Mins
              </strong>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: 12, borderRadius: 10, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total Marks &amp; XP</div>
              <strong style={{ fontSize: 16 }}>
                <Award size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {assessment.totalMarks} Marks (+{assessment.xpReward} XP)
              </strong>
            </div>
            <div style={{ background: 'var(--bg-subtle)', padding: 12, borderRadius: 10, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Negative Marking</div>
              <strong style={{ fontSize: 16 }}>
                <AlertCircle size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                -{assessment.negativeMarking} / wrong
              </strong>
            </div>
          </div>

          {!ready && (
            <div
              style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: 10,
                padding: '12px 14px',
                fontSize: 13,
                color: '#92400e',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Lock size={16} />
              <span>
                Complete all Learn ({milestone.learnDone || 0}/{milestone.learnItems?.length}) and Practice (
                {milestone.practiceDone || 0}/{milestone.practiceItems?.length}) items first to unlock this assessment.
              </span>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {status === 'Completed' ? (
              <>
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => onNavigate?.(`/roadmap/assessment/${assessment.id}/result`)}
                >
                  <FileBarChart2 size={14} /> View Result
                </button>
                <button
                  type="button"
                  className="np-btn-outline"
                  disabled={!ready}
                  onClick={() => {
                    clearExamSessionForRetake(studentId, assessment.id);
                    onNavigate?.(`/roadmap/assessment/${assessment.id}/instructions`);
                  }}
                >
                  Retake Assessment
                </button>
              </>
            ) : (
              <button
                type="button"
                className="np-btn-primary"
                disabled={!ready}
                style={{ opacity: ready ? 1 : 0.5, cursor: ready ? 'pointer' : 'not-allowed' }}
                onClick={() => onNavigate?.(`/roadmap/assessment/${assessment.id}/instructions`)}
              >
                <Play size={14} /> {status === 'In Progress' ? 'Resume Assessment' : 'Start Assessment'}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
