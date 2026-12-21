import React, { useState, useEffect, useMemo } from 'react';
import {
  Target,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  Edit3,
  TrendingUp,
  FolderGit2,
  BookOpen,
  Sparkles,
  X,
  Compass,
} from 'lucide-react';
import { api } from '../../services/api';
import '../../styles/modulesCommon.css';

const LEVEL_SCORE = {
  Beginner: 45,
  Intermediate: 68,
  Advanced: 84,
  Expert: 95,
};

export default function SkillGapAnalyzerPage({
  userRole = 'student',
  portfolio,
  onSyncProfileData,
  onNotify,
  onRefreshNotifications,
}) {
  const isAdmin = userRole === 'admin';
  const [activeTab, setActiveTab] = useState(isAdmin ? 'manage-roles' : 'analyzer');
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [editableSkills, setEditableSkills] = useState([]);
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');

  const [analysisResult, setAnalysisResult] = useState(null);
  const [history, setHistory] = useState({ assessments: [], roadmaps: [] });
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  // Admin Role Editor Modal
  const [roleModal, setRoleModal] = useState(null);
  const [roleForm, setRoleForm] = useState({
    title: '',
    category: 'Software Engineering',
    description: '',
    avgCtc: '7.5 - 12 LPA',
    demandLevel: 'High',
    requirements: [
      {
        skillName: '',
        requiredLevel: 'Intermediate',
        requiredScore: 75,
        importance: 'core',
        recommendedActivity: '',
        recommendedProject: '',
      },
    ],
  });

  async function loadData() {
    setLoading(true);
    try {
      const [rolesRes, histRes] = await Promise.all([
        api.getJobRoles(isAdmin),
        api.getSkillGapHistory(),
      ]);
      setRoles(rolesRes || []);
      setHistory(histRes || { assessments: [], roadmaps: [] });
      if (rolesRes?.length && !selectedRoleId) {
        setSelectedRoleId(String(rolesRes[0].id));
      }
      if (!analysisResult && histRes?.assessments?.length) {
        const latest = histRes.assessments[0];
        const matchingRoadmap = histRes.roadmaps?.find(
          (r) => r.jobRoleId === latest.jobRoleId
        );
        setAnalysisResult({
          assessment: latest,
          roadmap: matchingRoadmap || null,
        });
      }
    } catch (err) {
      onNotify?.(err.message || 'Failed to load skill gap analyzer.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [userRole]);

  useEffect(() => {
    const detailed = portfolio?.detailedSkills || [];
    if (detailed.length > 0) {
      setEditableSkills(
        detailed.map((s) => ({
          name: s.name,
          proficiencyLevel: s.proficiencyLevel || 'Intermediate',
          proficiencyScore: s.proficiencyScore || LEVEL_SCORE[s.proficiencyLevel] || 68,
        }))
      );
    } else if (portfolio?.skills?.length) {
      setEditableSkills(
        portfolio.skills.map((name) => ({
          name,
          proficiencyLevel: 'Intermediate',
          proficiencyScore: 68,
        }))
      );
    }
  }, [portfolio?.detailedSkills, portfolio?.skills]);

  const selectedRole = useMemo(
    () => roles.find((r) => String(r.id) === String(selectedRoleId)) || null,
    [roles, selectedRoleId]
  );

  function handleAddSkillRow(e) {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (editableSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      onNotify?.('Skill already in your evaluation list.');
      return;
    }
    setEditableSkills((prev) => [
      ...prev,
      {
        name: trimmed,
        proficiencyLevel: newSkillLevel,
        proficiencyScore: LEVEL_SCORE[newSkillLevel],
      },
    ]);
    setNewSkillName('');
  }

  function handleChangeSkillLevel(idx, nextLevel) {
    setEditableSkills((prev) =>
      prev.map((sk, i) =>
        i === idx
          ? { ...sk, proficiencyLevel: nextLevel, proficiencyScore: LEVEL_SCORE[nextLevel] }
          : sk
      )
    );
  }

  function handleRemoveSkillRow(idx) {
    setEditableSkills((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleRunAnalysis() {
    if (!selectedRoleId) {
      onNotify?.('Please select a target job role.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await api.analyzeSkillGap({
        jobRoleId: Number(selectedRoleId),
        skills: editableSkills,
        saveSkillsToProfile: saveToProfile,
      });
      setAnalysisResult(res);
      if (saveToProfile && onSyncProfileData) {
        const freshProfile = await api.getProfile();
        onSyncProfileData(freshProfile);
      }
      const freshHistory = await api.getSkillGapHistory();
      setHistory(freshHistory);
      onRefreshNotifications?.();
      onNotify?.(
        `Evaluated ${res.assessment.roleTitle}: ${res.assessment.matchPercentage}% readiness match!`
      );
    } catch (err) {
      onNotify?.(err.message || 'Skill gap evaluation failed.');
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleToggleRoadmapStep(roadmapId, stepId) {
    try {
      const updated = await api.toggleRoadmapStep(roadmapId, stepId);
      setAnalysisResult((prev) =>
        prev?.roadmap?.id === roadmapId
          ? {
              ...prev,
              roadmap: {
                ...prev.roadmap,
                steps: updated.steps,
                progressPercentage: updated.progressPercentage,
              },
            }
          : prev
      );
      setHistory((prev) => ({
        ...prev,
        roadmaps: prev.roadmaps.map((r) =>
          r.id === roadmapId
            ? { ...r, steps: updated.steps, progressPercentage: updated.progressPercentage }
            : r
        ),
      }));
    } catch (err) {
      onNotify?.(err.message || 'Failed to update roadmap.');
    }
  }

  function openCreateRoleModal() {
    setRoleForm({
      title: '',
      category: 'Software Engineering',
      description: '',
      avgCtc: '7.5 - 12 LPA',
      demandLevel: 'High',
      requirements: [
        {
          skillName: '',
          requiredLevel: 'Intermediate',
          requiredScore: 75,
          importance: 'core',
          recommendedActivity: '',
          recommendedProject: '',
        },
      ],
    });
    setRoleModal({ mode: 'create' });
  }

  function openEditRoleModal(role) {
    setRoleForm({
      title: role.title,
      category: role.category,
      description: role.description,
      avgCtc: role.avg_ctc || '',
      demandLevel: role.demand_level || 'High',
      requirements: (role.requirements || []).map((req) => ({
        skillName: req.skill_name,
        requiredLevel: req.required_level,
        requiredScore: req.required_score,
        importance: req.importance,
        recommendedActivity: req.recommended_activity,
        recommendedProject: req.recommended_project,
      })),
    });
    setRoleModal({ mode: 'edit', id: role.id });
  }

  async function handleSaveRole(e) {
    e.preventDefault();
    const cleanReqs = roleForm.requirements.filter((r) => r.skillName.trim());
    if (!roleForm.title.trim() || cleanReqs.length === 0) {
      onNotify?.('Role title and at least one skill requirement are required.');
      return;
    }
    try {
      if (roleModal.mode === 'create') {
        await api.createJobRole({ ...roleForm, requirements: cleanReqs });
        onNotify?.(`Job role "${roleForm.title}" created.`);
      } else {
        await api.updateJobRole(roleModal.id, { ...roleForm, requirements: cleanReqs });
        onNotify?.(`Job role "${roleForm.title}" updated.`);
      }
      setRoleModal(null);
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to save job role.');
    }
  }

  async function handleDeleteRole(roleId) {
    try {
      await api.deleteJobRole(roleId);
      onNotify?.('Job role deleted.');
      await loadData();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete role.');
    }
  }

  const activeAssessment = analysisResult?.assessment;
  const activeRoadmap = analysisResult?.roadmap;

  return (
    <div className="np-mod-page">
      <section className="np-mod-hero">
        <div>
          <h1>Skill Gap Analyzer &amp; Career Readiness</h1>
          <p>
            Evaluate your real NeoPAT skill proficiencies against verified industry job-role
            requirements, uncover missing or weak skills, and follow a personalized roadmap.
          </p>
        </div>
        {isAdmin && (
          <div className="np-mod-hero-actions">
            <button type="button" className="np-hero-btn" onClick={openCreateRoleModal}>
              <Plus size={14} /> Add Job Role
            </button>
          </div>
        )}
      </section>

      {/* Tabs */}
      <div className="dashboard-tabs-row" role="tablist">
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'analyzer' ? 'active' : ''}`}
          onClick={() => setActiveTab('analyzer')}
        >
          Skill Gap Evaluation
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'roadmap' ? 'active' : ''}`}
          onClick={() => setActiveTab('roadmap')}
        >
          Personalised Roadmaps ({history.roadmaps?.length || 0})
        </button>
        <button
          type="button"
          className={`dashboard-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          Assessment Progress ({history.assessments?.length || 0})
        </button>
        {isAdmin && (
          <button
            type="button"
            className={`dashboard-tab-btn ${activeTab === 'manage-roles' ? 'active' : ''}`}
            onClick={() => setActiveTab('manage-roles')}
          >
            Manage Job Roles ({roles.length})
          </button>
        )}
      </div>

      {loading ? (
        <div className="np-card">
          <div className="skeleton-shimmer" style={{ height: 180 }} />
        </div>
      ) : activeTab === 'analyzer' ? (
        <>
          {/* Step 1: Role Selection & Skill Proficiency Evaluation */}
          <div className="np-two-col-grid">
            <section className="np-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon">
                    <Target size={18} />
                  </span>
                  <h2 className="np-card-title">1. Target Job Role</h2>
                </div>
              </div>

              <label className="np-field" style={{ marginBottom: 12 }}>
                Select Job Profile
                <select
                  className="np-select"
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.category})
                    </option>
                  ))}
                </select>
              </label>

              {selectedRole && (
                <div
                  style={{
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 10,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                    {selectedRole.description}
                  </p>
                  <div className="np-meta-row">
                    <span>
                      <strong>Avg CTC:</strong> {selectedRole.avg_ctc || 'Competitive'}
                    </span>
                    <span>
                      <strong>Demand:</strong> {selectedRole.demand_level}
                    </span>
                    <span>
                      <strong>Required Skills:</strong> {selectedRole.requirements?.length || 0}
                    </span>
                  </div>
                  <div className="np-chip-list">
                    {(selectedRole.requirements || []).map((req) => (
                      <span key={req.id} className="np-chip">
                        {req.skill_name} ({req.required_level})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="np-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon">
                    <Sparkles size={18} />
                  </span>
                  <h2 className="np-card-title">2. Your Skills &amp; Proficiency</h2>
                </div>
              </div>

              <form
                onSubmit={handleAddSkillRow}
                style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}
              >
                <input
                  type="text"
                  className="np-input"
                  style={{ flex: '1 1 160px' }}
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="Add skill (e.g. Docker, Python)"
                />
                <select
                  className="np-select"
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(e.target.value)}
                >
                  <option value="Beginner">Beginner (45%)</option>
                  <option value="Intermediate">Intermediate (68%)</option>
                  <option value="Advanced">Advanced (84%)</option>
                  <option value="Expert">Expert (95%)</option>
                </select>
                <button type="submit" className="np-btn-outline">
                  <Plus size={14} /> Add
                </button>
              </form>

              <div
                style={{
                  maxHeight: 200,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  marginBottom: 12,
                }}
              >
                {editableSkills.length === 0 ? (
                  <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    No skills listed yet. Add skills above to evaluate your readiness.
                  </p>
                ) : (
                  editableSkills.map((sk, idx) => (
                    <div
                      key={`${sk.name}-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-light)',
                      }}
                    >
                      <strong style={{ fontSize: 13 }}>{sk.name}</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <select
                          className="np-select"
                          style={{ padding: '4px 8px', fontSize: 12 }}
                          value={sk.proficiencyLevel}
                          onChange={(e) => handleChangeSkillLevel(idx, e.target.value)}
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkillRow(idx)}
                          aria-label={`Remove ${sk.name}`}
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-light)',
                }}
              >
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={saveToProfile}
                    onChange={(e) => setSaveToProfile(e.target.checked)}
                  />
                  Sync skills to Unified Profile
                </label>

                <button
                  type="button"
                  className="np-btn-primary"
                  disabled={analyzing}
                  onClick={handleRunAnalysis}
                >
                  {analyzing ? 'Evaluating...' : 'Analyze Skill Gap'}
                </button>
              </div>
            </section>
          </div>

          {/* Step 2: Deterministic Analysis Results */}
          {activeAssessment && (
            <>
              <div className="np-kpi-grid">
                <div className="np-kpi-card">
                  <span className="np-kpi-icon blue">
                    <Target size={18} />
                  </span>
                  <div>
                    <strong className="np-kpi-val">{activeAssessment.matchPercentage}%</strong>
                    <span className="np-kpi-label">
                      Match for {activeAssessment.roleTitle}
                    </span>
                  </div>
                </div>
                <div className="np-kpi-card">
                  <span className="np-kpi-icon green">
                    <CheckCircle2 size={18} />
                  </span>
                  <div>
                    <strong className="np-kpi-val">
                      {activeAssessment.matchedSkills?.length || 0}
                    </strong>
                    <span className="np-kpi-label">Matched Skills</span>
                  </div>
                </div>
                <div className="np-kpi-card">
                  <span className="np-kpi-icon amber">
                    <AlertTriangle size={18} />
                  </span>
                  <div>
                    <strong className="np-kpi-val">
                      {activeAssessment.weakSkills?.length || 0}
                    </strong>
                    <span className="np-kpi-label">Weak Skills to Strengthen</span>
                  </div>
                </div>
                <div className="np-kpi-card">
                  <span className="np-kpi-icon red">
                    <XCircle size={18} />
                  </span>
                  <div>
                    <strong className="np-kpi-val">
                      {activeAssessment.missingSkills?.length || 0}
                    </strong>
                    <span className="np-kpi-label">Missing Required Skills</span>
                  </div>
                </div>
              </div>

              <div className="np-three-col-grid">
                {/* Matched */}
                <section className="np-card">
                  <div className="np-card-header">
                    <h3 className="np-card-title" style={{ color: '#15803d' }}>
                      Matched Skills ({activeAssessment.matchedSkills?.length || 0})
                    </h3>
                  </div>
                  {(activeAssessment.matchedSkills || []).length === 0 ? (
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      No skills fully meet the target threshold yet.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {activeAssessment.matchedSkills.map((m) => (
                        <div key={m.skillName} className="np-item-card" style={{ padding: 10 }}>
                          <div className="np-item-head">
                            <strong style={{ fontSize: 13 }}>{m.skillName}</strong>
                            <span className="np-pill green">{m.studentScore}%</span>
                          </div>
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            Your level: {m.studentLevel} (Required: {m.requiredLevel})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Weak */}
                <section className="np-card">
                  <div className="np-card-header">
                    <h3 className="np-card-title" style={{ color: '#b45309' }}>
                      Weak Skills ({activeAssessment.weakSkills?.length || 0})
                    </h3>
                  </div>
                  {(activeAssessment.weakSkills || []).length === 0 ? (
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      No weak skills detected.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {activeAssessment.weakSkills.map((w) => (
                        <div key={w.skillName} className="np-item-card" style={{ padding: 10 }}>
                          <div className="np-item-head">
                            <strong style={{ fontSize: 13 }}>{w.skillName}</strong>
                            <span className="np-pill amber">
                              {w.studentScore}% / {w.requiredScore}%
                            </span>
                          </div>
                          <div className="np-progress-track">
                            <div
                              className="np-progress-fill"
                              style={{
                                width: `${Math.min(100, (w.studentScore / w.requiredScore) * 100)}%`,
                                background: '#f59e0b',
                              }}
                            />
                          </div>
                          <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                            Action: {w.recommendedActivity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Missing */}
                <section className="np-card">
                  <div className="np-card-header">
                    <h3 className="np-card-title" style={{ color: '#b91c1c' }}>
                      Missing Skills ({activeAssessment.missingSkills?.length || 0})
                    </h3>
                  </div>
                  {(activeAssessment.missingSkills || []).length === 0 ? (
                    <p style={{ fontSize: 12.5, color: '#15803d', fontWeight: 600 }}>
                      Zero missing skills for {activeAssessment.roleTitle}!
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {activeAssessment.missingSkills.map((ms) => (
                        <div key={ms.skillName} className="np-item-card" style={{ padding: 10 }}>
                          <div className="np-item-head">
                            <strong style={{ fontSize: 13 }}>{ms.skillName}</strong>
                            <span className="np-pill red">
                              {ms.importance === 'core' ? 'Core Missing' : 'Preferred'}
                            </span>
                          </div>
                          <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                            Target: {ms.requiredLevel} ({ms.requiredScore}%)
                          </span>
                          <span style={{ fontSize: 11.5, color: 'var(--primary-blue)' }}>
                            Project: {ms.recommendedProject}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Active Personalised Roadmap */}
              {activeRoadmap && (
                <section className="np-card">
                  <div className="np-card-header">
                    <div className="np-card-title-group">
                      <span className="np-card-icon">
                        <Compass size={18} />
                      </span>
                      <h2 className="np-card-title">{activeRoadmap.title}</h2>
                    </div>
                    <span className="np-pill blue">
                      {activeRoadmap.progressPercentage}% Completed
                    </span>
                  </div>

                  <div className="np-progress-track" style={{ marginBottom: 14 }}>
                    <div
                      className="np-progress-fill"
                      style={{ width: `${activeRoadmap.progressPercentage}%` }}
                    />
                  </div>

                  {(activeRoadmap.steps || []).length === 0 ? (
                    <div className="np-alert-info">
                      All required skills for {activeAssessment.roleTitle} meet or exceed the benchmark! Focus on mock interviews and capstone polishing.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {activeRoadmap.steps.map((step) => (
                        <div
                          key={step.id}
                          className="np-item-card"
                          style={{
                            padding: 12,
                            background: step.completed ? '#f8fff9' : '#ffffff',
                          }}
                        >
                          <div className="np-item-head">
                            <label
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                cursor: 'pointer',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(step.completed)}
                                onChange={() =>
                                  handleToggleRoadmapStep(activeRoadmap.id, step.id)
                                }
                              />
                              <div>
                                <strong
                                  style={{
                                    fontSize: 13.5,
                                    textDecoration: step.completed ? 'line-through' : 'none',
                                  }}
                                >
                                  Step {step.order}: {step.skillName} ({step.targetLevel})
                                </strong>
                                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                                  <BookOpen size={12} style={{ verticalAlign: 'middle' }} />{' '}
                                  {step.activity}
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--primary-blue)', marginTop: 2 }}>
                                  <FolderGit2 size={12} style={{ verticalAlign: 'middle' }} />{' '}
                                  Recommended Project: {step.project}
                                </div>
                              </div>
                            </label>
                            <span
                              className={`np-pill ${
                                step.priority === 'High'
                                  ? 'red'
                                  : step.priority === 'Medium'
                                  ? 'amber'
                                  : 'slate'
                              }`}
                            >
                              {step.priority} Priority
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </>
      ) : activeTab === 'roadmap' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(history.roadmaps || []).length === 0 ? (
            <div className="np-card np-empty-box">
              <Compass size={30} />
              <p>Run a Skill Gap Evaluation first to generate your personalized learning roadmap.</p>
            </div>
          ) : (
            history.roadmaps.map((rm) => (
              <section key={rm.id} className="np-card">
                <div className="np-card-header">
                  <div>
                    <h2 className="np-card-title">{rm.title}</h2>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Target Role: {rm.roleTitle}
                    </span>
                  </div>
                  <span className="np-pill blue">{rm.progressPercentage}% Complete</span>
                </div>
                <div className="np-progress-track" style={{ marginBottom: 12 }}>
                  <div
                    className="np-progress-fill"
                    style={{ width: `${rm.progressPercentage}%` }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(rm.steps || []).map((st) => (
                    <label
                      key={st.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: '1px solid var(--border-light)',
                        cursor: 'pointer',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(st.completed)}
                          onChange={() => handleToggleRoadmapStep(rm.id, st.id)}
                        />
                        <span>
                          <strong>{st.skillName}:</strong> {st.activity}
                        </span>
                      </span>
                      <span className="np-pill slate">{st.priority}</span>
                    </label>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      ) : activeTab === 'history' ? (
        <section className="np-card">
          <div className="np-card-header">
            <div className="np-card-title-group">
              <span className="np-card-icon">
                <TrendingUp size={18} />
              </span>
              <h2 className="np-card-title">Skill Improvement History</h2>
            </div>
          </div>
          {(history.assessments || []).length === 0 ? (
            <div className="np-empty-box">
              <TrendingUp size={28} />
              <p>No skill assessments recorded yet.</p>
            </div>
          ) : (
            <div className="np-table-wrap">
              <table className="np-table">
                <thead>
                  <tr>
                    <th>Job Role</th>
                    <th>Match %</th>
                    <th>Matched</th>
                    <th>Weak</th>
                    <th>Missing</th>
                    <th>Evaluated At</th>
                  </tr>
                </thead>
                <tbody>
                  {history.assessments.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.roleTitle}</strong>
                      </td>
                      <td>
                        <span
                          className={`np-pill ${
                            a.matchPercentage >= 75
                              ? 'green'
                              : a.matchPercentage >= 50
                              ? 'amber'
                              : 'red'
                          }`}
                        >
                          {a.matchPercentage}%
                        </span>
                      </td>
                      <td>{a.matchedSkills?.length || 0}</td>
                      <td>{a.weakSkills?.length || 0}</td>
                      <td>{a.missingSkills?.length || 0}</td>
                      <td>{String(a.evaluatedAt || '').slice(0, 16)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* Admin: Manage Job Roles & Requirements */
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Job Role Requirement Matrix (Admin)</h2>
            <button type="button" className="np-btn-primary" onClick={openCreateRoleModal}>
              <Plus size={14} /> Add Role
            </button>
          </div>
          <div className="np-two-col-grid">
            {roles.map((r) => (
              <div key={r.id} className="np-item-card">
                <div className="np-item-head">
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>{r.title}</h3>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {r.category} • {r.avg_ctc}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => openEditRoleModal(r)}
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="np-btn-outline"
                      onClick={() => handleDeleteRole(r.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="np-chip-list">
                  {(r.requirements || []).map((req) => (
                    <span key={req.id} className="np-chip">
                      {req.skill_name}: {req.required_score}% ({req.importance})
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Admin Add/Edit Job Role Modal */}
      {roleModal && (
        <div className="np-modal-backdrop" onClick={() => setRoleModal(null)}>
          <div
            className="np-modal"
            style={{ maxWidth: 680 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="np-modal-head">
              <h3>{roleModal.mode === 'create' ? 'Add Job Role' : 'Edit Job Role Requirements'}</h3>
              <button type="button" onClick={() => setRoleModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveRole}>
              <div className="np-modal-body">
                <div className="np-form-grid">
                  <label className="np-field">
                    Role Title *
                    <input
                      type="text"
                      required
                      className="np-input"
                      value={roleForm.title}
                      onChange={(e) => setRoleForm((p) => ({ ...p, title: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Category
                    <input
                      type="text"
                      className="np-input"
                      value={roleForm.category}
                      onChange={(e) => setRoleForm((p) => ({ ...p, category: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Average CTC
                    <input
                      type="text"
                      className="np-input"
                      value={roleForm.avgCtc}
                      onChange={(e) => setRoleForm((p) => ({ ...p, avgCtc: e.target.value }))}
                    />
                  </label>
                  <label className="np-field">
                    Demand Level
                    <select
                      className="np-select"
                      value={roleForm.demandLevel}
                      onChange={(e) =>
                        setRoleForm((p) => ({ ...p, demandLevel: e.target.value }))
                      }
                    >
                      <option value="Very High">Very High</option>
                      <option value="High">High</option>
                      <option value="Moderate">Moderate</option>
                    </select>
                  </label>
                </div>
                <label className="np-field">
                  Role Description
                  <textarea
                    rows={2}
                    className="np-textarea"
                    value={roleForm.description}
                    onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </label>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13 }}>Skill Requirements</strong>
                  <button
                    type="button"
                    className="np-btn-outline"
                    onClick={() =>
                      setRoleForm((p) => ({
                        ...p,
                        requirements: [
                          ...p.requirements,
                          {
                            skillName: '',
                            requiredLevel: 'Intermediate',
                            requiredScore: 70,
                            importance: 'core',
                            recommendedActivity: '',
                            recommendedProject: '',
                          },
                        ],
                      }))
                    }
                  >
                    <Plus size={13} /> Add Requirement
                  </button>
                </div>

                {roleForm.requirements.map((req, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div className="np-form-grid">
                      <input
                        type="text"
                        placeholder="Skill Name (e.g. Python)"
                        className="np-input"
                        value={req.skillName}
                        onChange={(e) =>
                          setRoleForm((p) => ({
                            ...p,
                            requirements: p.requirements.map((x, i) =>
                              i === idx ? { ...x, skillName: e.target.value } : x
                            ),
                          }))
                        }
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <select
                          className="np-select"
                          style={{ flex: 1 }}
                          value={req.requiredLevel}
                          onChange={(e) =>
                            setRoleForm((p) => ({
                              ...p,
                              requirements: p.requirements.map((x, i) =>
                                i === idx
                                  ? {
                                      ...x,
                                      requiredLevel: e.target.value,
                                      requiredScore: LEVEL_SCORE[e.target.value],
                                    }
                                  : x
                              ),
                            }))
                          }
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>
                        <select
                          className="np-select"
                          value={req.importance}
                          onChange={(e) =>
                            setRoleForm((p) => ({
                              ...p,
                              requirements: p.requirements.map((x, i) =>
                                i === idx ? { ...x, importance: e.target.value } : x
                              ),
                            }))
                          }
                        >
                          <option value="core">Core</option>
                          <option value="preferred">Preferred</option>
                        </select>
                      </div>
                    </div>
                    <div className="np-form-grid">
                      <input
                        type="text"
                        placeholder="Recommended learning activity"
                        className="np-input"
                        value={req.recommendedActivity || ''}
                        onChange={(e) =>
                          setRoleForm((p) => ({
                            ...p,
                            requirements: p.requirements.map((x, i) =>
                              i === idx ? { ...x, recommendedActivity: e.target.value } : x
                            ),
                          }))
                        }
                      />
                      <input
                        type="text"
                        placeholder="Recommended project"
                        className="np-input"
                        value={req.recommendedProject || ''}
                        onChange={(e) =>
                          setRoleForm((p) => ({
                            ...p,
                            requirements: p.requirements.map((x, i) =>
                              i === idx ? { ...x, recommendedProject: e.target.value } : x
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="np-modal-foot">
                <button
                  type="button"
                  className="np-btn-outline"
                  onClick={() => setRoleModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="np-btn-primary">
                  Save Job Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
