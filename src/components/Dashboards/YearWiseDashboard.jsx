import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  Brain,
  Briefcase,
  Building2,
  Calendar,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  FileCheck,
  FileText,
  Flame,
  FolderKanban,
  GraduationCap,
  Layers,
  MessageCircleQuestion,
  MessageSquare,
  Mic,
  Radio,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import WelcomeBoard from '../WelcomeBoard/WelcomeBoard';
import FirstYearHighlights from '../FirstYear/Dashboard/FirstYearHighlights';
import CompactLeaderboard from '../Leaderboard/CompactLeaderboard';
import ContributionsHeatmap from '../ContributionsHeatmap/ContributionsHeatmap';
import RecentActivity from '../RecentActivity/RecentActivity';
import {
  calculateReadinessScore,
  evaluateCompanyEligibility,
  getRoadmapStats,
} from '../../services/placementCentralService';
import { buildDailyQuests } from '../../services/xpUniverseService';
import { sriganthService } from '../../services/sriganthService';
import { loadOffers, buildComparisonSummary } from '../../features/OfferComparison/offerService';
import { loadRejections, computeStatistics } from '../../features/RejectionInsights/rejectionService';
import { loadResumeVersions, loadSavedAnalyses } from '../../features/ResumeATS/resumeService';
import { loadProjects } from '../../features/ProjectShowcase/projectService';
import { loadCertificates } from '../../features/CertificateVault/certificateService';
import { SAMPLE_INTERNSHIPS, evaluateInternshipEligibility } from '../../data/internshipsData';
import { CONTRIBUTION_DATA, RECENT_ACTIVITIES } from '../../data/dashboardData';
import './YearWiseDashboard.css';

const UPCOMING_COMPETITIONS_Y1 = [
  { id: 'hc-1', title: 'Freshers Code Sprint 2026', date: '22 Dec 2026', type: 'Coding Contest', badge: 'Open' },
  { id: 'hc-2', title: 'SRIT Mini-Hackathon: Campus Utility', date: '05 Jan 2027', type: 'Hackathon', badge: 'Team of 2–4' },
  { id: 'hc-3', title: 'Aptitude & Logic Bowl', date: '12 Jan 2027', type: 'Competition', badge: 'Beginner' },
];

export default function YearWiseDashboard({
  student,
  centralStudent,
  portfolio,
  companies = [],
  drivesCatalog = [],
  internshipApplications = [],
  firstYearProgress,
  firstYearRewards,
  labsSummary,
  codexSummary,
  y3CodexSummary,
  gamificationConfig,
  notifications = [],
  onClaimQuest,
  onAwardDailyCheckin,
  onNavigate,
  onNotify,
}) {
  const year = Math.min(4, Math.max(1, Number(student?.academicYear) || 1));
  const regNo = student?.registerNumber || centralStudent?.registerNumber || 'default';

  const readiness = useMemo(() => calculateReadinessScore(centralStudent), [centralStudent]);
  const roadmap = useMemo(() => getRoadmapStats(centralStudent), [centralStudent]);
  const dailyQuests = useMemo(
    () => (centralStudent ? buildDailyQuests(centralStudent, gamificationConfig?.xpRules) : []),
    [centralStudent, gamificationConfig?.xpRules]
  );

  const companyMatches = useMemo(
    () =>
      companies.map((c) => ({
        company: c,
        evalResult: evaluateCompanyEligibility(centralStudent, c),
      })),
    [companies, centralStudent]
  );
  const eligibleCompanies = companyMatches.filter((m) => m.evalResult?.status === 'Eligible');

  const resumeVersions = useMemo(() => loadResumeVersions(regNo), [regNo]);
  const resumeAnalyses = useMemo(() => loadSavedAnalyses(regNo), [regNo]);
  const latestAtsScore = resumeAnalyses[0]?.atsScore ?? (resumeVersions.length > 0 ? 74 : 0);

  const showcaseProjects = useMemo(() => loadProjects(regNo), [regNo]);
  const vaultCerts = useMemo(() => loadCertificates(regNo), [regNo]);
  const offers = useMemo(() => loadOffers(regNo), [regNo]);
  const offerSummary = useMemo(() => buildComparisonSummary(offers), [offers]);
  const rejections = useMemo(() => loadRejections(regNo), [regNo]);
  const rejectionStats = useMemo(() => computeStatistics(rejections), [rejections]);
  const liveDrives = useMemo(() => sriganthService.getDrives(), []);

  const recommendedInternships = useMemo(() => {
    return SAMPLE_INTERNSHIPS.map((item) => ({
      ...item,
      elig: evaluateInternshipEligibility(item, student, portfolio),
    }))
      .sort((a, b) => Number(b.elig.eligible) - Number(a.elig.eligible))
      .slice(0, 3);
  }, [student, portfolio]);

  // Welcome Board KPI cards tailored per year
  const kpiCards = useMemo(() => {
    if (year === 1) {
      const learnedCount =
        (firstYearProgress?.fundamentalsCompleted?.length || 0) +
        (firstYearProgress?.adventureCompleted?.length || 0);
      return [
        { label: 'Foundation XP', value: `${(centralStudent?.xp || 0) + (firstYearRewards?.xp || 0)} XP`, icon: 'Zap', tone: 'amber' },
        { label: 'Programming Missions', value: `${learnedCount} Done`, icon: 'Code2', tone: 'indigo' },
        { label: 'Earned Badges', value: firstYearRewards?.badgeCount || 0, icon: 'Award', tone: 'green' },
        { label: 'Active Streak', value: `${centralStudent?.streak?.current || 1} Days`, icon: 'CheckCircle2', tone: 'slate' },
      ];
    }
    if (year === 2) {
      return [
        { label: 'DSA Problems Solved', value: centralStudent?.codingStats?.solved || 0, icon: 'Code2', tone: 'indigo' },
        { label: 'Readiness Score', value: `${readiness?.overall || 0}/100`, icon: 'Target', tone: 'green' },
        { label: 'Projects & Certs', value: `${showcaseProjects.length + (portfolio?.projects?.length || 0)} / ${vaultCerts.length}`, icon: 'Briefcase', tone: 'amber' },
        { label: 'Latest ATS Score', value: latestAtsScore ? `${latestAtsScore}%` : 'Pending', icon: 'ClipboardCheck', tone: 'slate' },
      ];
    }
    if (year === 3) {
      return [
        { label: 'Placement Readiness', value: `${readiness?.overall || 0}/100`, icon: 'Target', tone: 'indigo' },
        { label: 'Eligible Companies', value: `${eligibleCompanies.length} / ${companies.length}`, icon: 'Building2', tone: 'green' },
        { label: 'Resume ATS Score', value: latestAtsScore ? `${latestAtsScore}%` : 'Not Checked', icon: 'ClipboardCheck', tone: 'amber' },
        { label: 'Mock Interviews', value: (centralStudent?.interviewStats?.technicalMock || 0) + (centralStudent?.interviewStats?.hrMock || 0), icon: 'CalendarCheck', tone: 'slate' },
      ];
    }
    const appliedDrives = drivesCatalog.filter((d) => d.registered).length + (portfolio?.placementApplications?.length || 0);
    return [
      { label: 'Live Drives Today', value: liveDrives.filter((d) => d.status === 'Live').length, icon: 'Briefcase', tone: 'indigo' },
      { label: 'Eligible Companies', value: `${eligibleCompanies.length} / ${companies.length}`, icon: 'Building2', tone: 'green' },
      { label: 'Applications Active', value: appliedDrives, icon: 'ClipboardCheck', tone: 'amber' },
      { label: 'Offers Received', value: offers.length, icon: 'Award', tone: 'slate' },
    ];
  }, [
    year,
    firstYearProgress,
    centralStudent,
    firstYearRewards,
    readiness,
    showcaseProjects.length,
    portfolio,
    vaultCerts.length,
    latestAtsScore,
    eligibleCompanies.length,
    companies.length,
    drivesCatalog,
    liveDrives,
    offers.length,
  ]);

  return (
    <div className="ywd-container">
      <div className="dashboard-title-row">
        <h1 className="dashboard-heading">
          {year === 1
            ? 'First-Year Dashboard — Learn & Explore'
            : year === 2
            ? 'Second-Year Dashboard — Practise & Develop'
            : year === 3
            ? 'Third-Year Dashboard — Prepare for Companies'
            : 'Fourth-Year Dashboard — Attend Interviews & Get Placed'}
        </h1>
        <span className="last-updated-pill">
          {student?.academicSession ? `Session ${student.academicSession} • ` : ''}
          Updated {student?.lastUpdated || 'Today'}
        </span>
      </div>

      <WelcomeBoard student={student} kpiCards={kpiCards} />

      {/* ===================================================================== */}
      {/* FIRST YEAR – LEARN & EXPLORE (Foundation Stage)                        */}
      {/* ===================================================================== */}
      {year === 1 && (
        <>
          <FirstYearHighlights
            student={student}
            progress={firstYearProgress}
            rewards={firstYearRewards}
            labsSummary={labsSummary}
            onNavigate={onNavigate}
          />

          <div className="ywd-grid-2">
            {/* Daily Tasks & XP Points */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Flame size={17} /></span>
                  <h3 className="np-card-title">Daily Tasks &amp; XP Points</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/gamification')}>
                  XP &amp; Badges <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-xp-banner">
                <div>
                  <span className="ywd-muted">Current XP Balance</span>
                  <strong className="ywd-big-num">{(centralStudent?.xp || 0) + (firstYearRewards?.xp || 0)} XP</strong>
                </div>
                <button
                  type="button"
                  className="np-btn-primary"
                  onClick={() => onAwardDailyCheckin?.(centralStudent?.registerNumber)}
                >
                  <Zap size={14} /> Daily Check-In (+15 XP)
                </button>
              </div>
              <div className="ywd-list">
                {dailyQuests.map((q) => (
                  <div key={q.id} className="ywd-list-row">
                    <div>
                      <strong className="ywd-row-title">{q.title}</strong>
                      <span className="ywd-row-sub">
                        Progress: {q.progress}/{q.target} • Reward: +{q.rewardXp} XP
                      </span>
                    </div>
                    <button
                      type="button"
                      className={q.isClaimed ? 'ywd-pill done' : 'np-btn-outline'}
                      disabled={q.isClaimed}
                      onClick={() => onClaimQuest?.(centralStudent?.registerNumber, q.id)}
                    >
                      {q.isClaimed ? 'Claimed' : 'Claim'}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Programming & Learning Progress */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Code2 size={17} /></span>
                  <h3 className="np-card-title">Learning &amp; Programming Progress</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/courses/fundamentals')}>
                  Open Lab <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-progress-stack">
                <ProgressBarItem
                  label="C Fundamentals"
                  pct={Math.min(100, Math.round(((firstYearProgress?.fundamentalsCompleted?.length || 0) / 8) * 100))}
                  detail={`${firstYearProgress?.fundamentalsCompleted?.length || 0}/8 topics`}
                />
                <ProgressBarItem
                  label="Code Adventure Challenges"
                  pct={Math.min(100, Math.round(((firstYearProgress?.adventureCompleted?.length || 0) / 15) * 100))}
                  detail={`${firstYearProgress?.adventureCompleted?.length || 0}/15 challenges`}
                />
                <ProgressBarItem
                  label="Aptitude Fluency"
                  pct={centralStudent?.aptitudeStats?.avgScore || 72}
                  detail={`${centralStudent?.aptitudeStats?.testsTaken || 0} quizzes taken`}
                />
                <ProgressBarItem
                  label="English & Communication"
                  pct={centralStudent?.interviewStats?.communicationScore || 70}
                  detail="Grammar, Vocab & Intro Skills"
                />
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/aptitude')}>
                  <Brain size={14} /> Aptitude Practice
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/communication')}>
                  <MessageSquare size={14} /> Communication
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/ide')}>
                  <Code2 size={14} /> Open IDE
                </button>
              </div>
            </section>
          </div>

          <div className="ywd-grid-3">
            {/* Upcoming Competitions & Campus Calendar */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><CalendarDays size={17} /></span>
                  <h3 className="np-card-title">Competitions &amp; Campus Calendar</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/hackathons')}>
                  View All <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-list">
                {UPCOMING_COMPETITIONS_Y1.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="ywd-list-row clickable"
                    onClick={() => onNavigate('/hackathons')}
                  >
                    <div>
                      <strong className="ywd-row-title">{c.title}</strong>
                      <span className="ywd-row-sub">{c.date} • {c.type}</span>
                    </div>
                    <span className="ywd-pill info">{c.badge}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Recommended Beginner Activities */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Compass size={17} /></span>
                  <h3 className="np-card-title">Recommended Beginner Activities</h3>
                </div>
              </div>
              <div className="ywd-quick-tiles">
                <QuickFeatureButton icon={Code2} label="Basic Programming" sub="C Labs" onClick={() => onNavigate('/courses/fundamentals')} />
                <QuickFeatureButton icon={Brain} label="Aptitude Practice" sub="Quant & Logic" onClick={() => onNavigate('/aptitude')} />
                <QuickFeatureButton icon={MessageSquare} label="English Practice" sub="Grammar & Speaking" onClick={() => onNavigate('/communication')} />
                <QuickFeatureButton icon={Award} label="Certificate Storage" sub={`${vaultCerts.length} Stored`} onClick={() => onNavigate('/placement-tools/certificate-vault')} />
                <QuickFeatureButton icon={MessageCircleQuestion} label="Doubt Forum" sub="Ask Mentors" onClick={() => onNavigate('/forum')} />
                <QuickFeatureButton icon={Trophy} label="Badges & Ranks" sub="Leaderboard" onClick={() => onNavigate('/leaderboard')} />
              </div>
            </section>
          </div>

          <CompactLeaderboard onViewFullLeaderboard={() => onNavigate('/leaderboard')} />
        </>
      )}

      {/* ===================================================================== */}
      {/* SECOND YEAR – PRACTISE & DEVELOP (Skill Development Stage)            */}
      {/* ===================================================================== */}
      {year === 2 && (
        <>
          <div className="ywd-grid-2">
            {/* DSA Progress */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Code2 size={17} /></span>
                  <h3 className="np-card-title">DSA Progress &amp; Coding Practice</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/dsa-practice')}>
                  Practice DSA <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-stat-trio">
                <div className="ywd-mini-stat green">
                  <strong>{centralStudent?.codingStats?.easy || 0}</strong>
                  <span>Easy Solved</span>
                </div>
                <div className="ywd-mini-stat amber">
                  <strong>{centralStudent?.codingStats?.medium || 0}</strong>
                  <span>Medium Solved</span>
                </div>
                <div className="ywd-mini-stat red">
                  <strong>{centralStudent?.codingStats?.hard || 0}</strong>
                  <span>Hard Solved</span>
                </div>
              </div>
              <div className="ywd-progress-stack">
                <ProgressBarItem
                  label="Coding Accuracy"
                  pct={centralStudent?.codingStats?.accuracy || 78}
                  detail={`${centralStudent?.codingStats?.solved || 0} total solved`}
                />
                <ProgressBarItem
                  label="CodeX Lab Engineering Missions"
                  pct={codexSummary?.percent || 40}
                  detail={`${codexSummary?.completedCount || 0} missions cleared`}
                />
              </div>
            </section>

            {/* Technical Assessment Scores & Readiness */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Target size={17} /></span>
                  <h3 className="np-card-title">Technical Assessment &amp; Readiness (Basic)</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/readiness')}>
                  Readiness <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-progress-stack">
                <ProgressBarItem
                  label="Placement Readiness Score (Basic)"
                  pct={readiness?.overall || 0}
                  detail={`Target for 2nd Year: ${readiness?.targetScore || 72}/100`}
                />
                <ProgressBarItem
                  label="Data Structures & Algorithms"
                  pct={centralStudent?.techStats?.dsa || 70}
                  detail="Core CS Track"
                />
                <ProgressBarItem
                  label="DBMS & SQL"
                  pct={centralStudent?.techStats?.dbms || 68}
                  detail="Query & Schema Assessment"
                />
                <ProgressBarItem
                  label="OOP & Operating Systems"
                  pct={centralStudent?.techStats?.oop || 72}
                  detail="Technical Mock Score"
                />
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-primary" onClick={() => onNavigate('/practice-tracker')}>
                  <ClipboardCheck size={14} /> Take Technical Mock Test
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/skill-gap')}>
                  <Sparkles size={14} /> Skill Gap Analyzer
                </button>
              </div>
            </section>
          </div>

          <div className="ywd-grid-3">
            {/* Skill Gap & Resume Completion */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><FileText size={17} /></span>
                  <h3 className="np-card-title">Resume &amp; ATS Readiness</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/resume-builder')}>
                  Builder <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-progress-stack">
                <ProgressBarItem
                  label="Profile & Resume Completion"
                  pct={portfolio?.completionPercentage || 72}
                  detail={`${resumeVersions.length} resume version(s) saved`}
                />
                <ProgressBarItem
                  label="Latest ATS Resume Score"
                  pct={latestAtsScore || 0}
                  detail={latestAtsScore ? 'Scanned & Scored' : 'Run ATS Check'}
                />
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/resume-builder')}>
                  <FileText size={14} /> Resume Builder (Basic)
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/resume-ats')}>
                  <FileCheck size={14} /> ATS Checker
                </button>
              </div>
            </section>

            {/* Project Progress & Certifications */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><FolderKanban size={17} /></span>
                  <h3 className="np-card-title">Project Progress &amp; Certifications</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/placement-tools/projects')}>
                  Showcase <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-list">
                <div className="ywd-list-row">
                  <div>
                    <strong className="ywd-row-title">Showcase Projects</strong>
                    <span className="ywd-row-sub">
                      {showcaseProjects.length + (portfolio?.projects?.length || 0)} projects documented
                    </span>
                  </div>
                  <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/projects')}>
                    Manage
                  </button>
                </div>
                <div className="ywd-list-row">
                  <div>
                    <strong className="ywd-row-title">Certification Tracker</strong>
                    <span className="ywd-row-sub">
                      {vaultCerts.length + (portfolio?.certifications?.length || 0)} verified certificates
                    </span>
                  </div>
                  <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/certificate-vault')}>
                    Tracker
                  </button>
                </div>
                <div className="ywd-list-row">
                  <div>
                    <strong className="ywd-row-title">Skill Gap Analyzer (Basic)</strong>
                    <span className="ywd-row-sub">
                      Focus: {(readiness?.skillsToImprove || []).slice(0, 3).join(', ') || 'On Track'}
                    </span>
                  </div>
                  <button type="button" className="np-btn-outline" onClick={() => onNavigate('/skill-gap')}>
                    Analyze
                  </button>
                </div>
              </div>
            </section>

            {/* Internship Recommendations & Alumni */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Briefcase size={17} /></span>
                  <h3 className="np-card-title">Internship Recommendations</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/internships')}>
                  All <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-list">
                {recommendedInternships.map((opp) => (
                  <button
                    key={opp.id}
                    type="button"
                    className="ywd-list-row clickable"
                    onClick={() => onNavigate('/internships')}
                  >
                    <div>
                      <strong className="ywd-row-title">{opp.company} — {opp.role}</strong>
                      <span className="ywd-row-sub">{opp.duration} • {opp.stipend}</span>
                    </div>
                    <span className={`ywd-pill ${opp.elig.eligible ? 'done' : 'amber'}`}>
                      {opp.elig.eligible ? 'Eligible' : 'Skill Gap'}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="np-btn-outline ywd-full-btn"
                onClick={() => onNavigate('/alumni')}
              >
                <Users size={14} /> Connect with Senior &amp; Alumni Mentors
              </button>
            </section>
          </div>
        </>
      )}

      {/* ===================================================================== */}
      {/* THIRD YEAR – PREPARE FOR COMPANIES (Career Preparation Stage)         */}
      {/* ===================================================================== */}
      {year === 3 && (
        <>
          <div className="ywd-grid-2">
            {/* Company Preparation Progress */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Briefcase size={17} /></span>
                  <h3 className="np-card-title">Company-Wise Preparation Progress</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/company-prep')}>
                  Company Prep <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-progress-stack">
                {companies.slice(0, 4).map((comp) => {
                  const doneCount = centralStudent?.companyPrepProgress?.[comp.id]?.length || 0;
                  const pct = Math.min(100, Math.round((doneCount / 5) * 100));
                  return (
                    <ProgressBarItem
                      key={comp.id}
                      label={`${comp.name} (${comp.packageRange || comp.ctc || 'Product/IT'})`}
                      pct={pct}
                      detail={`${doneCount}/5 modules`}
                    />
                  );
                })}
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-primary" onClick={() => onNavigate('/company-prep')}>
                  <Briefcase size={14} /> Practice Company Tracks
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/skill-gap')}>
                  <Sparkles size={14} /> Advanced Skill Gap
                </button>
              </div>
            </section>

            {/* Placement Readiness, Aptitude, Technical & ATS Performance */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Target size={17} /></span>
                  <h3 className="np-card-title">Readiness, Performance &amp; ATS Score</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/readiness')}>
                  Full Breakdown <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-progress-stack">
                <ProgressBarItem
                  label="Placement Readiness Score"
                  pct={readiness?.overall || 0}
                  detail={`${readiness?.level || 'Preparing'} (Target ${readiness?.targetScore || 82})`}
                />
                <ProgressBarItem
                  label="Technical & Coding Performance"
                  pct={centralStudent?.codingStats?.accuracy || 78}
                  detail={`${centralStudent?.codingStats?.solved || 0} problems solved`}
                />
                <ProgressBarItem
                  label="Aptitude Avg Score"
                  pct={centralStudent?.aptitudeStats?.avgScore || 75}
                  detail={`Quant ${centralStudent?.aptitudeStats?.quant || 72}% • Logical ${centralStudent?.aptitudeStats?.logical || 76}%`}
                />
                <ProgressBarItem
                  label="Resume ATS Compatibility"
                  pct={latestAtsScore || 0}
                  detail={latestAtsScore ? 'ATS Verified' : 'Upload in ATS Checker'}
                />
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/resume-builder')}>
                  <FileText size={14} /> Advanced Resume Builder
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/resume-ats')}>
                  <FileCheck size={14} /> ATS Checker
                </button>
              </div>
            </section>
          </div>

          <div className="ywd-grid-3">
            {/* Eligible Companies */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Building2 size={17} /></span>
                  <h3 className="np-card-title">Eligible Companies ({eligibleCompanies.length})</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/eligibility')}>
                  Matcher <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-list">
                {companyMatches.slice(0, 4).map(({ company, evalResult }) => (
                  <button
                    key={company.id}
                    type="button"
                    className="ywd-list-row clickable"
                    onClick={() => onNavigate('/eligibility')}
                  >
                    <div>
                      <strong className="ywd-row-title">{company.name}</strong>
                      <span className="ywd-row-sub">
                        Min CGPA {company.eligibility?.minCgpa} • {evalResult?.matchPercentage || 0}% skill match
                      </span>
                    </div>
                    <span className={`ywd-pill ${evalResult?.status === 'Eligible' ? 'done' : 'amber'}`}>
                      {evalResult?.status}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Mock Interviews, GD & Interview Recommendations */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Mic size={17} /></span>
                  <h3 className="np-card-title">Mock Interview &amp; GD Readiness</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/interviews')}>
                  Book Slot <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-stat-trio">
                <div className="ywd-mini-stat blue">
                  <strong>{centralStudent?.interviewStats?.technicalMock || 0}</strong>
                  <span>Tech Mocks</span>
                </div>
                <div className="ywd-mini-stat purple">
                  <strong>{centralStudent?.interviewStats?.hrMock || 0}</strong>
                  <span>HR Mocks</span>
                </div>
                <div className="ywd-mini-stat green">
                  <strong>{centralStudent?.interviewStats?.communicationScore || 78}%</strong>
                  <span>GD &amp; Comm</span>
                </div>
              </div>
              <div className="ywd-recommendations">
                {(readiness?.recommendedActivities || []).slice(0, 2).map((rec, idx) => (
                  <div key={idx} className="ywd-rec-item">
                    <Sparkles size={14} /> <span>{rec}</span>
                  </div>
                ))}
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/practice-tracker')}>
                  Mock Interviews
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/gd-practice')}>
                  GD Practice
                </button>
              </div>
            </section>

            {/* Internships, Alerts, Chatbot & Referrals */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Compass size={17} /></span>
                  <h3 className="np-card-title">Career Action Center</h3>
                </div>
              </div>
              <div className="ywd-quick-tiles">
                <QuickFeatureButton icon={BookOpen} label="Internship Tracker" sub={`${internshipApplications.length} Applied`} onClick={() => onNavigate('/internships')} />
                <QuickFeatureButton icon={CalendarCheck} label="Interview Booking" sub="Reserve Mock Slot" onClick={() => onNavigate('/interviews')} />
                <QuickFeatureButton icon={Bell} label="Company Alerts" sub={`${notifications.filter((n) => n.unread).length} Unread`} onClick={() => onNavigate('/notifications')} />
                <QuickFeatureButton icon={Bot} label="Placement Chatbot" sub="24/7 Prep AI" onClick={() => onNavigate('/chatbot')} />
                <QuickFeatureButton icon={Share2} label="Alumni Referrals" sub="Referral Connect" onClick={() => onNavigate('/referrals')} />
                <QuickFeatureButton icon={Layers} label="Internship Logbook" sub="Weekly Milestones" onClick={() => onNavigate('/logbook')} />
              </div>
            </section>
          </div>
        </>
      )}

      {/* ===================================================================== */}
      {/* FOURTH YEAR – ATTEND INTERVIEWS & GET PLACED (Placement Stage)        */}
      {/* ===================================================================== */}
      {year === 4 && (
        <>
          <div className="ywd-grid-2">
            {/* Live Placement Drives */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Radio size={17} /></span>
                  <h3 className="np-card-title">Live Placement Drives</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/live-drives')}>
                  Live Tracker <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-list">
                {liveDrives.slice(0, 3).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className="ywd-list-row clickable"
                    onClick={() => onNavigate('/live-drives')}
                  >
                    <div>
                      <strong className="ywd-row-title">{d.company_name} — {d.title}</strong>
                      <span className="ywd-row-sub">
                        {d.drive_date} • {(d.rounds || []).filter((r) => r.status === 'Completed').length}/{d.rounds?.length || 0} rounds completed
                      </span>
                    </div>
                    <span className={`ywd-pill ${d.status === 'Live' ? 'done' : 'info'}`}>{d.status}</span>
                  </button>
                ))}
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-primary" onClick={() => onNavigate('/drives')}>
                  <Briefcase size={14} /> Browse Eligible Campus Drives
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/applications')}>
                  <Layers size={14} /> Application Tracker
                </button>
              </div>
            </section>

            {/* Final Placement Readiness, Interviews & Eligible Companies */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Target size={17} /></span>
                  <h3 className="np-card-title">Final Placement Readiness &amp; Interview Progress</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/readiness')}>
                  Readiness <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-progress-stack">
                <ProgressBarItem
                  label="Final Placement Readiness Score"
                  pct={readiness?.overall || 0}
                  detail={`Target ${readiness?.targetScore || 90}/100 • ${readiness?.level || 'Placement Ready'}`}
                />
                <ProgressBarItem
                  label="Final Resume & ATS Score"
                  pct={latestAtsScore || 0}
                  detail={latestAtsScore ? 'ATS Checked' : 'Verify Final Resume'}
                />
                <ProgressBarItem
                  label="Technical & HR Mock Readiness"
                  pct={centralStudent?.interviewStats?.communicationScore || 82}
                  detail={`${(centralStudent?.interviewStats?.technicalMock || 0) + (centralStudent?.interviewStats?.hrMock || 0)} mock interviews logged`}
                />
              </div>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/interviews')}>
                  <CalendarCheck size={14} /> Interview Booking Tracker
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/company-prep')}>
                  <Briefcase size={14} /> Company Interview Prep
                </button>
              </div>
            </section>
          </div>

          <div className="ywd-grid-3">
            {/* Eligible Companies & Application Status */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Building2 size={17} /></span>
                  <h3 className="np-card-title">Eligible Companies &amp; Applications</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/eligibility')}>
                  Matcher <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-list">
                {companyMatches.slice(0, 4).map(({ company, evalResult }) => (
                  <button
                    key={company.id}
                    type="button"
                    className="ywd-list-row clickable"
                    onClick={() => onNavigate('/applications')}
                  >
                    <div>
                      <strong className="ywd-row-title">{company.name}</strong>
                      <span className="ywd-row-sub">
                        {evalResult?.matchPercentage || 0}% skill match • Min CGPA {company.eligibility?.minCgpa}
                      </span>
                    </div>
                    <span className={`ywd-pill ${evalResult?.status === 'Eligible' ? 'done' : 'amber'}`}>
                      {evalResult?.status}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Received Offers, Comparison & Rejection Insights */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><Scale size={17} /></span>
                  <h3 className="np-card-title">Offers &amp; Rejection Analysis</h3>
                </div>
                <button type="button" className="np-view-all" onClick={() => onNavigate('/placement-tools/offer-comparison')}>
                  Compare <ArrowRight size={13} />
                </button>
              </div>
              <div className="ywd-stat-trio">
                <div className="ywd-mini-stat green">
                  <strong>{offers.length}</strong>
                  <span>Offers</span>
                </div>
                <div className="ywd-mini-stat blue">
                  <strong>{offerSummary?.highestCtcLabel || '—'}</strong>
                  <span>Highest CTC</span>
                </div>
                <div className="ywd-mini-stat amber">
                  <strong>{rejectionStats?.total || rejections.length}</strong>
                  <span>Rejections Logged</span>
                </div>
              </div>
              <p className="ywd-muted" style={{ marginTop: 10 }}>
                {rejectionStats?.topStage
                  ? `Top improvement focus: ${rejectionStats.topStage} stage`
                  : 'Log interview feedback to turn rejections into actionable insights.'}
              </p>
              <div className="ywd-action-strip">
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/offer-comparison')}>
                  <Scale size={14} /> Offer Comparison
                </button>
                <button type="button" className="np-btn-outline" onClick={() => onNavigate('/placement-tools/rejection-insights')}>
                  <TrendingDown size={14} /> Rejection Insights
                </button>
              </div>
            </section>

            {/* Placement Cell, Alerts, Digest & Referrals */}
            <section className="np-card ywd-card">
              <div className="np-card-header">
                <div className="np-card-title-group">
                  <span className="np-card-icon"><ShieldCheck size={17} /></span>
                  <h3 className="np-card-title">Placement Command Center</h3>
                </div>
              </div>
              <div className="ywd-quick-tiles">
                <QuickFeatureButton icon={ShieldCheck} label="Placement Cell" sub="Stats & Notices" onClick={() => onNavigate('/placement-cell')} />
                <QuickFeatureButton icon={Share2} label="Alumni Referrals" sub="Referral Board" onClick={() => onNavigate('/referrals')} />
                <QuickFeatureButton icon={Bell} label="Smart Alerts" sub="Weekly Digest" onClick={() => onNavigate('/notifications')} />
                <QuickFeatureButton icon={FileCheck} label="Final Resume & ATS" sub={`${latestAtsScore || 0}% Score`} onClick={() => onNavigate('/placement-tools/resume-ats')} />
                <QuickFeatureButton icon={CalendarCheck} label="Interview Tracker" sub="Booked Slots" onClick={() => onNavigate('/interviews')} />
                <QuickFeatureButton icon={Bot} label="AI Prep Assistant" sub="Interview Q&A" onClick={() => onNavigate('/chatbot')} />
              </div>
            </section>
          </div>
        </>
      )}

      {/* Common Activity & Contribution Footer across all 4 years */}
      <div className="row-bottom-two">
        <ContributionsHeatmap contributionData={CONTRIBUTION_DATA} />
        <RecentActivity activities={RECENT_ACTIVITIES} />
      </div>
    </div>
  );
}

function ProgressBarItem({ label, pct, detail }) {
  const clamped = Math.min(100, Math.max(0, Number(pct) || 0));
  return (
    <div className="ywd-prog-item">
      <div className="ywd-prog-head">
        <span className="ywd-prog-label">{label}</span>
        <span className="ywd-prog-meta">
          {detail ? `${detail} • ` : ''}
          <strong>{clamped}%</strong>
        </span>
      </div>
      <div className="ywd-prog-track">
        <div className="ywd-prog-fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

function QuickFeatureButton({ icon: Icon, label, sub, onClick }) {
  return (
    <button type="button" className="ywd-quick-btn" onClick={onClick}>
      <span className="ywd-quick-icon">
        <Icon size={16} />
      </span>
      <span className="ywd-quick-text">
        <strong>{label}</strong>
        <small>{sub}</small>
      </span>
    </button>
  );
}
