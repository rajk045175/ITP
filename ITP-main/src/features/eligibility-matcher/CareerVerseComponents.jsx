import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  XCircle,
  GraduationCap,
  Code2,
  Cpu,
  Award,
  Target,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { StatusPill } from '../shared/PlacementSharedUI';

export function computeCompanyMatchMetrics(student, evaluation) {
  if (!student || !evaluation) {
    return { matchScore: 0, skillTree: [], prepProgressPct: 0 };
  }
  const {
    company,
    cgpaOk,
    backlogOk,
    yearOk,
    requiredSkills,
    matchingSkills,
    missingSkills,
    missingCerts,
    hasRequiredLanguage,
    minCgpa,
    studentCgpa,
  } = evaluation;

  // Deterministic weighted score derived from actual criteria
  const cgpaRatio = minCgpa > 0 ? Math.min(1, studentCgpa / minCgpa) : 1;
  const cgpaPts = cgpaOk ? 30 : Math.round(cgpaRatio * 24);
  const policyPts = (backlogOk ? 12 : 0) + (yearOk ? 8 : 2);
  const skillRatio =
    requiredSkills.length > 0 ? matchingSkills.length / requiredSkills.length : 1;
  const skillPts = Math.round(skillRatio * 30);
  const reqCerts = company.eligibility?.requiredCertifications || [];
  const certRatio =
    reqCerts.length > 0 ? (reqCerts.length - missingCerts.length) / reqCerts.length : 1;
  const langCertPts = (hasRequiredLanguage ? 10 : 0) + Math.round(certRatio * 10);

  const matchScore = Math.min(100, Math.max(0, cgpaPts + policyPts + skillPts + langCertPts));

  const prepCompleted = (student.companyPrepProgress?.[company.id] || []).length;
  const prepTotal = Math.max(
    1,
    (company.prepContent?.aptitude?.length || 0) +
      (company.prepContent?.concepts?.length || 0) +
      (company.prepContent?.codingQuestions?.length || 0)
  );
  const prepProgressPct = Math.min(100, Math.round((prepCompleted / prepTotal) * 100));

  const skillTree = [
    {
      id: 'academic',
      step: 1,
      title: 'Academic Policy',
      icon: GraduationCap,
      completed: cgpaOk && backlogOk && yearOk,
      summary: `CGPA ${studentCgpa.toFixed(2)} / ${minCgpa.toFixed(2)} • Backlogs ${student.activeBacklogs || 0}/${company.eligibility?.maxBacklogs ?? 0}`,
      actionText:
        !cgpaOk || !backlogOk
          ? `Boost CGPA to ${minCgpa.toFixed(2)} and ensure active backlogs <= ${company.eligibility?.maxBacklogs ?? 0}.`
          : !yearOk
          ? `Open for Year ${(company.eligibility?.eligibleYears || [3, 4]).join(' & ')} — start early prep.`
          : 'Academic criteria satisfied.',
      route: '/courses',
      ctaLabel: 'Open My Courses',
    },
    {
      id: 'languages',
      step: 2,
      title: 'Coding Languages',
      icon: Code2,
      completed: hasRequiredLanguage,
      summary: hasRequiredLanguage
        ? 'Required language met'
        : `Need: ${(company.eligibility?.requiredLanguages || []).join(' / ')}`,
      actionText: hasRequiredLanguage
        ? 'Language requirement satisfied.'
        : `Practice in ${(company.eligibility?.requiredLanguages || []).join(' or ')} inside Practice & Track.`,
      route: '/practice-tracker',
      ctaLabel: 'Practice Coding',
    },
    {
      id: 'skills',
      step: 3,
      title: 'Technical Skills',
      icon: Cpu,
      completed: missingSkills.length === 0,
      summary: `${matchingSkills.length}/${requiredSkills.length} skills matched`,
      actionText:
        missingSkills.length === 0
          ? 'All required technical skills covered.'
          : `Close skill gaps in ${missingSkills.join(', ')} via your Personalized Roadmap.`,
      route: '/roadmap',
      ctaLabel: 'Open Roadmap',
    },
    {
      id: 'certifications',
      step: 4,
      title: 'Certifications',
      icon: Award,
      completed: missingCerts.length === 0,
      summary:
        reqCerts.length === 0
          ? 'No mandatory certs'
          : `${reqCerts.length - missingCerts.length}/${reqCerts.length} earned`,
      actionText:
        missingCerts.length === 0
          ? 'Certification criteria satisfied.'
          : `Earn ${missingCerts.join(', ')} in Professional Courses & Certifications.`,
      route: '/courses',
      ctaLabel: 'Explore Certifications',
    },
    {
      id: 'assessment',
      step: 5,
      title: 'Company Prep & Mock',
      icon: Target,
      completed: prepCompleted > 0,
      summary: `${prepProgressPct}% prep completed`,
      actionText:
        prepCompleted > 0
          ? 'Company preparation active. Keep completing mock assessments!'
          : `Start ${company.name}'s dedicated preparation track and mock tests in Company Prep Hub.`,
      route: '/company-prep',
      ctaLabel: `Open ${company.name} Prep`,
    },
  ];

  return { matchScore, skillTree, prepProgressPct };
}

export function CircularProgressRing({
  percentage = 0,
  size = 76,
  strokeWidth = 7,
  color = '#38bdf8',
  trackColor = 'rgba(255,255,255,0.14)',
  valueText,
  label,
  sub,
  dark = true,
}) {
  const safePct = Math.min(100, Math.max(0, Number(percentage) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePct / 100) * circumference;

  return (
    <div className={dark ? 'cv-ring-card' : ''} style={!dark ? { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 } : undefined}>
      <div className="cv-ring-svg-wrap" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
        <span className="cv-ring-value" style={!dark ? { color: 'var(--text-primary)' } : undefined}>
          {valueText ?? `${safePct}%`}
        </span>
      </div>
      {label && <div className="cv-ring-label" style={!dark ? { color: 'var(--text-primary)' } : undefined}>{label}</div>}
      {sub && <div className="cv-ring-sub" style={!dark ? { color: 'var(--text-muted)' } : undefined}>{sub}</div>}
    </div>
  );
}

export function InteractiveCareerRadar({ student, evaluations = [], onSelectCompany }) {
  const [hovered, setHovered] = useState(null);

  const initials = (student?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const nodes = useMemo(() => {
    const total = Math.max(1, evaluations.length);
    return evaluations.map((ev, idx) => {
      const { matchScore } = computeCompanyMatchMetrics(student, ev);
      // Higher match score -> closer to center (18% to 43% radius)
      const radiusPct = 44 - (matchScore / 100) * 24;
      const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
      const x = 50 + radiusPct * Math.cos(angle);
      const y = 50 + radiusPct * Math.sin(angle);
      const cls =
        ev.status === 'Eligible'
          ? 'eligible'
          : ev.status === 'Almost Eligible'
          ? 'almost'
          : 'not-eligible';
      return { ev, matchScore, x, y, cls };
    });
  }, [student, evaluations]);

  return (
    <div className="cv-glass-panel cv-radar-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 17, fontFamily: 'var(--font-display)', color: '#ffffff' }}>
            Interactive Career Radar
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#94a3b8' }}>
            Proximity to center indicates match strength. Click any node to inspect eligibility.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, fontSize: 11.5, color: '#cbd5e1' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: '#22c55e' }} /> Eligible
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: '#f59e0b' }} /> Almost
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: '#ef4444' }} /> Not Yet
          </span>
        </div>
      </div>

      <div className="cv-radar-stage" role="region" aria-label="Career Opportunity Radar">
        <div className="cv-radar-sweep" />
        <div className="cv-radar-ring" style={{ width: '38%', height: '38%' }} />
        <div className="cv-radar-ring" style={{ width: '64%', height: '64%' }} />
        <div className="cv-radar-ring" style={{ width: '90%', height: '90%' }} />

        <div className="cv-radar-center" title={student?.name}>
          <span>{initials}</span>
          <span style={{ fontSize: 9, opacity: 0.85, fontWeight: 600 }}>YOU</span>
        </div>

        {nodes.map(({ ev, matchScore, x, y, cls }) => (
          <button
            key={ev.company.id}
            type="button"
            className={`cv-radar-node ${cls}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-label={`${ev.company.name} — ${matchScore}% match (${ev.status})`}
            onMouseEnter={() => setHovered({ ev, matchScore })}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered({ ev, matchScore })}
            onClick={() => onSelectCompany?.(ev.company.id)}
          >
            {ev.company.initials}
          </button>
        ))}

        {hovered && (
          <div className="cv-radar-tooltip">
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: '#ffffff' }}>
                {hovered.ev.company.name}
              </div>
              <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                {hovered.ev.company.tier} • {hovered.ev.status}
              </div>
            </div>
            <span
              style={{
                fontWeight: 800,
                fontSize: 15,
                color:
                  hovered.ev.status === 'Eligible'
                    ? '#4ade80'
                    : hovered.ev.status === 'Almost Eligible'
                    ? '#fbbf24'
                    : '#f87171',
              }}
            >
              {hovered.matchScore}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function CompanyDetailExperience({
  student,
  evaluation,
  onBack,
  onNavigate,
}) {
  const { matchScore, skillTree, prepProgressPct } = useMemo(
    () => computeCompanyMatchMetrics(student, evaluation),
    [student, evaluation]
  );

  const firstPending = skillTree.find((n) => !n.completed) || skillTree[0];
  const [selectedNodeId, setSelectedNodeId] = useState(firstPending?.id || 'academic');
  const activeNode = skillTree.find((n) => n.id === selectedNodeId) || skillTree[0];

  const { company, status, minCgpa, studentCgpa, cgpaOk, backlogOk, yearOk, missingSkills, matchingSkills, missingCerts, suggestion } =
    evaluation;

  return (
    <div className="cv-detail-page">
      <div>
        <button type="button" className="np-btn-outline" onClick={onBack}>
          <ArrowLeft size={14} /> Back to CareerVerse
        </button>
      </div>

      {/* Company Detail Hero */}
      <section className="cv-detail-hero">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 640 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              className="cv-comp-avatar"
              style={{ background: company.color, width: 54, height: 54, fontSize: 18 }}
            >
              {company.initials}
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 24, fontFamily: 'var(--font-display)', color: '#ffffff' }}>
                {company.fullName || company.name}
              </h1>
              <div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
                {company.tier} • {company.ctc}
              </div>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: '#cbd5e1', lineHeight: 1.55 }}>
            {company.overview}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <StatusPill status={status} />
            <span className="cv-chip">
              CGPA: {studentCgpa.toFixed(2)} / {minCgpa.toFixed(2)} {cgpaOk ? '✓' : '✗'}
            </span>
            <span className="cv-chip">
              Backlogs: {student.activeBacklogs || 0} / {company.eligibility?.maxBacklogs ?? 0} {backlogOk ? '✓' : '✗'}
            </span>
            <span className="cv-chip">
              Year {student.academicYear} {yearOk ? 'Eligible ✓' : 'Early Prep'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <CircularProgressRing
            percentage={matchScore}
            size={104}
            strokeWidth={9}
            color={status === 'Eligible' ? '#22c55e' : status === 'Almost Eligible' ? '#f59e0b' : '#ef4444'}
            label="Match Score"
            sub={status}
          />
          <CircularProgressRing
            percentage={prepProgressPct}
            size={104}
            strokeWidth={9}
            color="#38bdf8"
            label="Prep Progress"
            sub="Company Hub"
          />
        </div>
      </section>

      {/* Interactive Eligibility Skill Tree */}
      <section className="cv-glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontFamily: 'var(--font-display)' }}>
              Eligibility Skill Tree
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
              Click any node to inspect requirements or launch the corresponding LMS module.
            </p>
          </div>
          <span className="pf-badge-pill pf-pill-blue">
            {skillTree.filter((n) => n.completed).length} / {skillTree.length} Nodes Complete
          </span>
        </div>

        <div className="cv-tree-track">
          {skillTree.map((node) => {
            const Icon = node.icon;
            return (
              <button
                key={node.id}
                type="button"
                className={`cv-tree-node ${node.completed ? 'completed' : 'pending'} ${
                  activeNode?.id === node.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedNodeId(node.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Icon size={18} color={node.completed ? '#16a34a' : '#d97706'} />
                  {node.completed ? (
                    <CheckCircle2 size={16} color="#16a34a" />
                  ) : (
                    <AlertCircle size={16} color="#d97706" />
                  )}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {node.step}. {node.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{node.summary}</div>
              </button>
            );
          })}
        </div>

        {activeNode && (
          <div className="cv-node-drawer">
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1e3a8a' }}>
                {activeNode.title} — {activeNode.completed ? 'Requirement Met' : 'Action Required'}
              </div>
              <div style={{ fontSize: 13, color: '#1e40af', marginTop: 2 }}>
                {activeNode.actionText}
              </div>
            </div>
            <button
              type="button"
              className="np-btn-primary"
              onClick={() => onNavigate?.(activeNode.route)}
            >
              {activeNode.ctaLabel} <ArrowUpRight size={14} />
            </button>
          </div>
        )}
      </section>

      {/* Skills, Certifications & Preparation Roadmap */}
      <div className="pf-grid-2">
        <div className="cv-glass-panel">
          <h3 style={{ margin: 0, fontSize: 15.5, fontFamily: 'var(--font-display)' }}>
            Eligibility Breakdown &amp; Gaps
          </h3>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {suggestion}
          </div>

          <div>
            <strong style={{ fontSize: 12.5 }}>Matched Skills ({matchingSkills.length})</strong>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {matchingSkills.length > 0 ? (
                matchingSkills.map((sk) => (
                  <span key={sk} className="pf-badge-pill pf-pill-green">{sk}</span>
                ))
              ) : (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>None matched yet</span>
              )}
            </div>
          </div>

          <div>
            <strong style={{ fontSize: 12.5 }}>Missing Skills ({missingSkills.length})</strong>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {missingSkills.length > 0 ? (
                missingSkills.map((sk) => (
                  <span key={sk} className="pf-badge-pill pf-pill-red">{sk}</span>
                ))
              ) : (
                <span className="pf-badge-pill pf-pill-green">No skill gaps!</span>
              )}
            </div>
          </div>

          {missingCerts.length > 0 && (
            <div>
              <strong style={{ fontSize: 12.5 }}>Missing Certifications</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                {missingCerts.map((c) => (
                  <span key={c} className="pf-badge-pill pf-pill-amber">{c}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="cv-glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 15.5, fontFamily: 'var(--font-display)' }}>
              <BookOpen size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Personalized Preparation Roadmap
            </h3>
            <button
              type="button"
              className="np-btn-primary"
              style={{ padding: '6px 12px', fontSize: 12.5 }}
              onClick={() => onNavigate?.('/company-prep')}
            >
              Start Prep <ArrowUpRight size={13} />
            </button>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(company.prepContent?.concepts || []).map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
            {(company.prepContent?.codingQuestions || []).slice(0, 3).map((q, idx) => (
              <li key={`cq-${idx}`}>
                Coding: <strong>{q.title}</strong> ({q.difficulty})
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
