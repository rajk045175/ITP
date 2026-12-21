import {
  INITIAL_STUDENTS_DATA,
  INITIAL_COMPANIES_DATA,
  INITIAL_GAMIFICATION_CONFIG,
  ROADMAP_BY_YEAR,
  SEQUENTIAL_ROADMAP_STAGES,
} from '../data/placementSystemData.js';
import { ADVANCED_ROADMAP_CURRICULUM } from '../data/advancedRoadmapData.js';

const STORAGE_KEY = 'neopat_central_placement_v1';

export function loadCentralState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    const parsed = JSON.parse(raw);
    return {
      students: Array.isArray(parsed.students) && parsed.students.length > 0 ? parsed.students : INITIAL_STUDENTS_DATA,
      companies: Array.isArray(parsed.companies) && parsed.companies.length > 0 ? parsed.companies : INITIAL_COMPANIES_DATA,
      gamificationConfig: {
        ...INITIAL_GAMIFICATION_CONFIG,
        ...(parsed.gamificationConfig || {}),
        xpRules: {
          ...INITIAL_GAMIFICATION_CONFIG.xpRules,
          ...(parsed.gamificationConfig?.xpRules || {}),
        },
        featureVisibility: {
          ...INITIAL_GAMIFICATION_CONFIG.featureVisibility,
          ...(parsed.gamificationConfig?.featureVisibility || {}),
        },
      },
      customAlerts: Array.isArray(parsed.customAlerts) ? parsed.customAlerts : [],
      readAlertIds: Array.isArray(parsed.readAlertIds) ? parsed.readAlertIds : [],
      lastUpdated: parsed.lastUpdated || new Date().toISOString(),
    };
  } catch {
    return createDefaultState();
  }
}

export function createDefaultState() {
  return {
    students: INITIAL_STUDENTS_DATA,
    companies: INITIAL_COMPANIES_DATA,
    gamificationConfig: INITIAL_GAMIFICATION_CONFIG,
    customAlerts: [],
    readAlertIds: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function saveCentralState(state) {
  try {
    const payload = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }
}

export function resetCentralState() {
  const def = createDefaultState();
  saveCentralState(def);
  return def;
}

export const YEAR_READINESS_CONFIG = {
  1: {
    targetScore: 60,
    focusAreas: ['Programming fundamentals', 'Basic coding', 'Logical thinking', 'Learning progress'],
    expectedSolved: 30,
    expectedProjects: 1,
    expectedCerts: 1,
    expectedSkills: 4,
    expectedMocks: 1,
  },
  2: {
    targetScore: 72,
    focusAreas: ['Data structures', 'Algorithms', 'Technical foundations', 'Mini projects'],
    expectedSolved: 75,
    expectedProjects: 2,
    expectedCerts: 2,
    expectedSkills: 6,
    expectedMocks: 2,
  },
  3: {
    targetScore: 82,
    focusAreas: ['Advanced programming', 'Projects', 'Technical skills', 'Internship preparation'],
    expectedSolved: 130,
    expectedProjects: 2,
    expectedCerts: 2,
    expectedSkills: 7,
    expectedMocks: 4,
  },
  4: {
    targetScore: 90,
    focusAreas: ['Company-specific skills', 'Aptitude', 'Coding rounds', 'Interview preparation', 'Resume and project readiness'],
    expectedSolved: 200,
    expectedProjects: 3,
    expectedCerts: 3,
    expectedSkills: 8,
    expectedMocks: 6,
  },
};

export function calculateReadinessScore(student) {
  if (!student) return null;
  const year = Number(student.academicYear) || 3;
  const cfg = YEAR_READINESS_CONFIG[year] || YEAR_READINESS_CONFIG[3];

  // 1. Academic Performance (20%)
  const cgpaNum = Math.min(10, Math.max(0, Number(student.cgpa) || 0));
  const backlogPenalty = (Number(student.activeBacklogs) || 0) * 18;
  const academicScore = Math.max(0, Math.min(100, Math.round((cgpaNum / 10) * 100 - backlogPenalty)));

  // 2. Technical Skills (25%)
  const techValues = Object.values(student.techStats || {});
  const avgTech = techValues.length > 0 ? techValues.reduce((a, b) => a + b, 0) / techValues.length : 50;
  const skillCoverage = Math.min(100, Math.round(((student.skills?.length || 0) / cfg.expectedSkills) * 100));
  const technicalScore = Math.round(avgTech * 0.6 + skillCoverage * 0.4);

  // 3. Coding & Problem Solving (20%)
  const solvedRatio = Math.min(100, Math.round(((student.codingStats?.solved || 0) / cfg.expectedSolved) * 100));
  const accuracy = Math.min(100, Number(student.codingStats?.accuracy) || 0);
  const codingScore = Math.round(solvedRatio * 0.65 + accuracy * 0.35);

  // 4. Projects & Practical Experience (15%)
  const projectCount = student.projects?.length || 0;
  const projectScore = Math.min(100, Math.round((projectCount / cfg.expectedProjects) * 100));

  // 5. Certifications (10%)
  const certCount = student.certifications?.length || 0;
  const certificationScore = Math.min(100, Math.round((certCount / cfg.expectedCerts) * 100));

  // 6. Communication & Interview Skills (10%)
  const mocksDone = (student.interviewStats?.technicalMock || 0) + (student.interviewStats?.hrMock || 0);
  const mockRatio = Math.min(100, Math.round((mocksDone / cfg.expectedMocks) * 100));
  const commScore = Number(student.interviewStats?.communicationScore) || 60;
  const interviewScore = Math.round(mockRatio * 0.5 + commScore * 0.5);

  const categories = [
    { key: 'academic', label: 'Academic Performance', weight: 20, score: academicScore },
    { key: 'technical', label: 'Technical Skills', weight: 25, score: technicalScore },
    { key: 'coding', label: 'Coding & Problem Solving', weight: 20, score: codingScore },
    { key: 'projects', label: 'Projects & Practical Experience', weight: 15, score: projectScore },
    { key: 'certifications', label: 'Certifications', weight: 10, score: certificationScore },
    { key: 'interview', label: 'Communication & Interview Skills', weight: 10, score: interviewScore },
  ];

  const overall = Math.round(
    categories.reduce((sum, c) => sum + (c.score * c.weight) / 100, 0)
  );

  let level = 'Needs Attention';
  let levelColor = '#ef4444';
  if (overall >= 85) {
    level = 'Placement Star';
    levelColor = '#16a34a';
  } else if (overall >= 72) {
    level = 'Job Ready';
    levelColor = '#2563eb';
  } else if (overall >= 55) {
    level = 'Developing';
    levelColor = '#d97706';
  }

  const strengths = categories.filter((c) => c.score >= 75).map((c) => c.label);
  const weaknesses = categories.filter((c) => c.score < 65).map((c) => c.label);

  const coreExpectedSkills =
    year === 1
      ? ['C', 'Python', 'Problem Solving', 'HTML']
      : year === 2
      ? ['Data Structures', 'Algorithms', 'SQL', 'Java']
      : year === 3
      ? ['Data Structures', 'Algorithms', 'SQL', 'React', 'REST APIs']
      : ['Data Structures', 'Algorithms', 'SQL', 'System Design', 'REST APIs'];

  const studentSkillSet = new Set((student.skills || []).map((s) => s.toLowerCase()));
  const skillsToImprove = coreExpectedSkills.filter((s) => !studentSkillSet.has(s.toLowerCase()));

  const recommendedActivities = [];
  if (codingScore < 75) {
    recommendedActivities.push(`Solve ${Math.max(5, cfg.expectedSolved - (student.codingStats?.solved || 0))} more coding problems in Practice & Track.`);
  }
  if (technicalScore < 75) {
    recommendedActivities.push(`Take Core CS Technical Assessments (${cfg.focusAreas[0]} & ${cfg.focusAreas[1]}).`);
  }
  if (projectScore < 80) {
    recommendedActivities.push('Build and log a hands-on project in your Portfolio / Roadmap.');
  }
  if (certificationScore < 80) {
    recommendedActivities.push('Complete a verified technical certification to boost your profile.');
  }
  if (interviewScore < 75) {
    recommendedActivities.push('Complete 1 Technical & 1 HR mock interview in Practice & Track.');
  }
  if (Number(student.activeBacklogs) > 0) {
    recommendedActivities.push('Prioritize clearing active academic backlogs to unlock company drives.');
  }
  if (recommendedActivities.length === 0) {
    recommendedActivities.push('Maintain your streak and complete Company-Wise Mock Assessments!');
  }

  return {
    overall,
    targetScore: cfg.targetScore,
    level,
    levelColor,
    focusAreas: cfg.focusAreas,
    categories,
    strengths: strengths.length > 0 ? strengths : ['Consistent Effort'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['None critical — keep polishing!'],
    skillsToImprove,
    recommendedActivities,
  };
}

export function evaluateCompanyEligibility(student, company) {
  if (!student || !company) return null;
  const elig = company.eligibility || {};
  const studentCgpa = Number(student.cgpa) || 0;
  const minCgpa = Number(elig.minCgpa) || 0;
  const studentBacklogs = Number(student.activeBacklogs) || 0;
  const maxBacklogs = Number(elig.maxBacklogs) ?? 0;
  const year = Number(student.academicYear) || 3;
  const eligibleYears = Array.isArray(elig.eligibleYears) ? elig.eligibleYears : [3, 4];

  const studentSkillsLower = new Set((student.skills || []).map((s) => s.toLowerCase()));
  const studentLangsLower = new Set((student.languages || []).map((l) => l.toLowerCase()));
  const studentCertsLower = new Set((student.certifications || []).map((c) => c.toLowerCase()));

  const reqSkills = elig.requiredSkills || [];
  const matchingSkills = reqSkills.filter((s) => studentSkillsLower.has(s.toLowerCase()));
  const missingSkills = reqSkills.filter((s) => !studentSkillsLower.has(s.toLowerCase()));

  const reqLangs = elig.requiredLanguages || [];
  const hasRequiredLanguage =
    reqLangs.length === 0 || reqLangs.some((l) => studentLangsLower.has(l.toLowerCase()));

  const reqCerts = elig.requiredCertifications || [];
  const missingCerts = reqCerts.filter((c) => !studentCertsLower.has(c.toLowerCase()));

  const cgpaOk = studentCgpa >= minCgpa;
  const cgpaClose = !cgpaOk && studentCgpa >= minCgpa - 0.5;
  const backlogOk = studentBacklogs <= maxBacklogs;
  const yearOk = eligibleYears.includes(year);

  let status = 'Not Yet Eligible';
  if (cgpaOk && backlogOk && yearOk && missingSkills.length === 0 && hasRequiredLanguage && missingCerts.length === 0) {
    status = 'Eligible';
  } else if (
    backlogOk &&
    (cgpaOk || cgpaClose) &&
    missingSkills.length <= 2 &&
    missingCerts.length <= 1
  ) {
    status = 'Almost Eligible';
  }

  const suggestions = [];
  if (!yearOk) {
    suggestions.push(`Typically open for Year ${eligibleYears.join(' & ')} students; start early preparation now.`);
  }
  if (!cgpaOk) {
    suggestions.push(`Improve academic performance (need ${minCgpa.toFixed(2)} CGPA, currently ${studentCgpa.toFixed(2)}).`);
  }
  if (!backlogOk) {
    suggestions.push(`Clear ${studentBacklogs - maxBacklogs} active backlog(s) to meet policy.`);
  }
  if (missingSkills.length > 0) {
    suggestions.push(`Complete skill preparation in: ${missingSkills.join(', ')}.`);
  }
  if (!hasRequiredLanguage) {
    suggestions.push(`Gain proficiency in at least one required language: ${reqLangs.join(' / ')}.`);
  }
  if (missingCerts.length > 0) {
    suggestions.push(`Earn required certification(s): ${missingCerts.join(', ')}.`);
  }
  if (suggestions.length === 0) {
    suggestions.push('You meet all criteria! Complete the Company Prep Hub assessment to stay sharp.');
  }

  return {
    company,
    status,
    minCgpa,
    studentCgpa,
    cgpaOk,
    backlogOk,
    yearOk,
    requiredSkills: reqSkills,
    matchingSkills,
    missingSkills,
    missingCerts,
    hasRequiredLanguage,
    suggestion: suggestions.join(' '),
  };
}

export function generateSmartAlerts(student, companies, customAlerts = [], readAlertIds = []) {
  if (!student) return [];
  const alerts = [];
  const readiness = calculateReadinessScore(student);

  companies.forEach((comp) => {
    const evalRes = evaluateCompanyEligibility(student, comp);
    if (evalRes.status === 'Eligible') {
      alerts.push({
        id: `elig-${comp.id}`,
        type: 'success',
        title: `Eligible for ${comp.name} (${comp.tier})`,
        message: `Your profile (${student.cgpa} CGPA) meets ${comp.name}'s criteria. Complete the sample assessment in Company Prep Hub.`,
        unread: !readAlertIds.includes(`elig-${comp.id}`),
      });
    } else if (evalRes.status === 'Almost Eligible' && evalRes.missingSkills.length > 0) {
      alerts.push({
        id: `skill-gap-${comp.id}`,
        type: 'warning',
        title: `Missing Skill for ${comp.name}: ${evalRes.missingSkills[0]}`,
        message: evalRes.suggestion,
        unread: !readAlertIds.includes(`skill-gap-${comp.id}`),
      });
    }
  });

  if (student.streak?.broken) {
    alerts.push({
      id: 'streak-broken',
      type: 'danger',
      title: 'Learning Streak Broken!',
      message: 'Complete the Streak Restore Coding Challenge in Gamification to recover your streak.',
      unread: !readAlertIds.includes('streak-broken'),
    });
  }

  const advRoadmap = getAdvancedRoadmapState(student);
  const nextPendingMilestone = advRoadmap.milestones.find((m) => m.unlocked && !m.isCompleted);
  if (nextPendingMilestone) {
    alerts.push({
      id: 'roadmap-pending',
      type: 'info',
      title: `Milestone ${nextPendingMilestone.number}: ${nextPendingMilestone.title}`,
      message: nextPendingMilestone.recommendedNext,
      unread: !readAlertIds.includes('roadmap-pending'),
    });
  }

  if (readiness && readiness.overall < readiness.targetScore) {
    alerts.push({
      id: 'readiness-gap',
      type: 'info',
      title: `Placement Readiness at ${readiness.overall}/100 (Target: ${readiness.targetScore})`,
      message: readiness.recommendedActivities[0],
      unread: !readAlertIds.includes('readiness-gap'),
    });
  }

  customAlerts.forEach((ca) => {
    alerts.unshift({
      ...ca,
      unread: !readAlertIds.includes(ca.id),
    });
  });

  return alerts;
}

export function evaluateBadges(student, badgesConfig = INITIAL_GAMIFICATION_CONFIG.badges) {
  if (!student) return [];
  const readiness = calculateReadinessScore(student);
  const solved = student.codingStats?.solved || 0;
  const projects = student.projects?.length || 0;
  const dsaScore = student.techStats?.dsa || 0;
  const longestStreak = Math.max(student.streak?.longest || 0, student.streak?.current || 0);
  const totalMocks = (student.interviewStats?.technicalMock || 0) + (student.interviewStats?.hrMock || 0);

  return badgesConfig.map((b) => {
    let unlocked = false;
    if (b.id === 'first-code') unlocked = solved >= 1;
    else if (b.id === 'coding-explorer') unlocked = solved >= 25;
    else if (b.id === 'problem-solver') unlocked = solved >= 75;
    else if (b.id === 'project-builder') unlocked = projects >= 2;
    else if (b.id === 'dsa-master') unlocked = dsaScore >= 75;
    else if (b.id === 'consistency-champion') unlocked = longestStreak >= 7;
    else if (b.id === 'interview-ready') unlocked = totalMocks >= 3;
    else if (b.id === 'placement-star') unlocked = (readiness?.overall || 0) >= 80;

    return { ...b, unlocked };
  });
}

export function getAdvancedRoadmapState(student, passingOverride = null) {
  const year = Number(student?.academicYear) || 1;
  const curriculum = ADVANCED_ROADMAP_CURRICULUM[year] || ADVANCED_ROADMAP_CURRICULUM[1];
  const details = student?.roadmapDetails?.[year] || {};

  const learnedSet = new Set(details.learnedIds || []);
  const practicedSet = new Set(details.practicedIds || []);
  const analyzedSet = new Set(details.analyzedMilestoneIds || []);
  const practiceAttempts = Array.isArray(details.practiceAttempts) ? details.practiceAttempts : [];
  const assessmentAttempts = Array.isArray(details.assessmentAttempts) ? details.assessmentAttempts : [];

  let prevCompleted = true;
  const milestones = curriculum.milestones.map((m, idx) => {
    const learnTotal = m.learnItems.length;
    const learnDone = m.learnItems.filter((l) => learnedSet.has(l.id)).length;
    const learnPct = learnTotal > 0 ? Math.round((learnDone / learnTotal) * 100) : 100;

    const practiceTotal = m.practiceItems.length;
    const practiceDone = m.practiceItems.filter((p) => practicedSet.has(p.id)).length;
    const practicePct = practiceTotal > 0 ? Math.round((practiceDone / practiceTotal) * 100) : 100;

    const passThreshold = passingOverride ?? m.assessment?.passingScore ?? 60;
    const mAssessAttempts = assessmentAttempts.filter((a) => a.milestoneId === m.id);
    const bestAssessScore = mAssessAttempts.length > 0
      ? Math.max(...mAssessAttempts.map((a) => Number(a.scorePct ?? a.score ?? 0)))
      : null;
    const assessPassed = bestAssessScore !== null && bestAssessScore >= passThreshold;
    const assessUnlocked = learnDone === learnTotal && practiceDone === practiceTotal;
    const analysisViewed = analyzedSet.has(m.id);

    const isCompleted = assessUnlocked && assessPassed && analysisViewed;
    const unlocked = idx === 0 || prevCompleted;
    prevCompleted = isCompleted;

    let statusLabel = 'Not Started';
    if (isCompleted) statusLabel = 'Completed';
    else if (assessUnlocked && !assessPassed) statusLabel = 'Assessment Pending';
    else if (assessUnlocked && assessPassed && !analysisViewed) statusLabel = 'Review Analysis';
    else if (practiceDone > 0 || learnDone === learnTotal) statusLabel = 'Practice in Progress';
    else if (learnDone > 0) statusLabel = 'Learning in Progress';

    const overallPct = Math.round(
      learnPct * 0.3 +
      practicePct * 0.35 +
      (assessPassed ? 25 : 0) +
      (analysisViewed ? 10 : 0)
    );

    let recommendedNext = `Complete "${m.learnItems.find((l) => !learnedSet.has(l.id))?.title || 'Learn'}"`;
    if (learnDone === learnTotal && practiceDone < practiceTotal) {
      recommendedNext = `Practise "${m.practiceItems.find((p) => !practicedSet.has(p.id))?.title || 'Exercise'}"`;
    } else if (assessUnlocked && !assessPassed) {
      recommendedNext = `Pass "${m.assessment.title}" (${passThreshold}%+ required)`;
    } else if (assessPassed && !analysisViewed) {
      recommendedNext = 'Open ANALYSE tab & confirm Performance Report to complete milestone';
    } else if (isCompleted) {
      recommendedNext = 'Milestone completed! Proceed to next milestone.';
    }

    // Real analytics for this milestone
    const mPracticeIds = new Set(m.practiceItems.map((p) => p.id));
    const mPracticeAttempts = practiceAttempts.filter((a) => mPracticeIds.has(a.itemId));
    const allAttempts = [...mPracticeAttempts, ...mAssessAttempts];
    const totalQuestionsAttempted = allAttempts.reduce((sum, a) => sum + (a.total || 0), 0);
    const totalCorrect = allAttempts.reduce((sum, a) => sum + (a.correct || 0), 0);
    const totalIncorrect = Math.max(0, totalQuestionsAttempted - totalCorrect);
    const accuracyPct = totalQuestionsAttempted > 0
      ? Math.round((totalCorrect / totalQuestionsAttempted) * 100)
      : 0;
    const avgTimeSec = allAttempts.length > 0
      ? Math.round(allAttempts.reduce((sum, a) => sum + (a.timeSec || 0), 0) / allAttempts.length)
      : 0;

    // Topic-wise aggregation
    const topicMap = {};
    allAttempts.forEach((a) => {
      const t = a.topic || 'General';
      if (!topicMap[t]) topicMap[t] = { correct: 0, total: 0 };
      topicMap[t].correct += a.correct || 0;
      topicMap[t].total += a.total || 0;
    });
    const topicBreakdown = Object.entries(topicMap).map(([topic, vals]) => ({
      topic,
      accuracy: vals.total > 0 ? Math.round((vals.correct / vals.total) * 100) : 0,
    }));
    const strongestTopics = topicBreakdown.filter((t) => t.accuracy >= 75).map((t) => t.topic);
    const weakTopics = topicBreakdown.filter((t) => t.accuracy < 65).map((t) => t.topic);

    const improvementDelta =
      mAssessAttempts.length >= 2
        ? mAssessAttempts[mAssessAttempts.length - 1].scorePct - mAssessAttempts[0].scorePct
        : null;

    let recommendation = 'Complete Learn and Practice activities, then take the Assessment to generate personalized analytics.';
    if (allAttempts.length > 0) {
      if (weakTopics.length > 0) {
        recommendation = `Your accuracy in ${weakTopics.join(', ')} is below 65%. Revisit those LEARN concepts and re-attempt practice before retaking the assessment.`;
      } else if (accuracyPct >= 80) {
        recommendation = `Strong performance (${accuracyPct}% accuracy). You are ready to advance!`;
      } else {
        recommendation = `Current accuracy is ${accuracyPct}%. Review incorrect answers in practice to push above 80%.`;
      }
    }

    return {
      ...m,
      unlocked,
      isCompleted,
      statusLabel,
      learnDone,
      learnTotal,
      learnPct,
      practiceDone,
      practiceTotal,
      practicePct,
      assessUnlocked,
      assessPassed,
      bestAssessScore,
      passThreshold,
      assessAttempts: mAssessAttempts,
      analysisViewed,
      overallPct,
      recommendedNext,
      learnedSet,
      practicedSet,
      projectNotes: details.projectNotes || {},
      analytics: {
        activitiesAttempted: learnDone + mPracticeAttempts.length + mAssessAttempts.length,
        activitiesCompleted: learnDone + practiceDone + (assessPassed ? 1 : 0),
        questionsAttempted: totalQuestionsAttempted,
        correctAnswers: totalCorrect,
        incorrectAnswers: totalIncorrect,
        accuracyPct,
        avgTimeSec,
        topicBreakdown,
        strongestTopics,
        weakTopics,
        improvementDelta,
        recommendation,
        attemptHistory: mAssessAttempts.map((a, i) => ({
          label: `Try ${i + 1}`,
          value: a.scorePct,
        })),
      },
    };
  });

  const completedCount = milestones.filter((m) => m.isCompleted).length;
  const totalCount = milestones.length;
  const percentage =
    totalCount > 0
      ? Math.round(milestones.reduce((sum, m) => sum + m.overallPct, 0) / totalCount)
      : 0;
  const currentMilestone =
    milestones.find((m) => m.unlocked && !m.isCompleted) || milestones[milestones.length - 1];

  return {
    year,
    title: curriculum.title,
    objective: curriculum.objective,
    lmsIntegrationLabel: curriculum.lmsIntegrationLabel,
    milestones,
    completedCount,
    totalCount,
    percentage,
    isYearCompleted: completedCount === totalCount,
    currentMilestoneId: currentMilestone?.id,
    currentMilestoneNumber: currentMilestone?.number || 1,
    allAssessmentAttempts: assessmentAttempts,
  };
}

export function getRoadmapStats(student) {
  const adv = getAdvancedRoadmapState(student);
  return {
    title: adv.title,
    subtitle: adv.objective,
    stages: adv.milestones,
    completedCount: adv.completedCount,
    totalCount: adv.totalCount,
    percentage: adv.percentage,
    completedYearsCount: adv.isYearCompleted ? 1 : 0,
    isPlacementReady: adv.year === 4 && adv.isYearCompleted,
    currentStageYear: adv.year,
    currentMilestoneNumber: adv.currentMilestoneNumber,
    allAssessmentAttempts: adv.allAssessmentAttempts,
  };
}

export function getCompanyPrepDashboard(student, company) {
  const topics = [
    { id: 'overview', label: 'Company Overview & Eligibility' },
    { id: 'aptitude', label: 'Aptitude Preparation' },
    { id: 'logical', label: 'Logical Reasoning' },
    { id: 'tech_mcq', label: 'Technical MCQs' },
    { id: 'coding', label: 'Coding Questions' },
    { id: 'concepts', label: 'Programming Concepts' },
    { id: 'interview', label: 'Technical & HR Interview Prep' },
  ];
  const completed = student?.companyPrepProgress?.[company.id] || [];
  const completedTopics = topics.filter((t) => completed.includes(t.id));
  const pendingTopics = topics.filter((t) => !completed.includes(t.id));
  const percentage = Math.round((completedTopics.length / topics.length) * 100);
  const evalRes = evaluateCompanyEligibility(student, company);

  return {
    percentage,
    completedTopics,
    pendingTopics,
    nextRecommended: pendingTopics[0]?.label || 'Take Sample Placement Assessment',
    skillGaps: evalRes?.missingSkills || [],
  };
}
