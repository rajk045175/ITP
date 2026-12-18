// Adapter connecting ADVANCED_ROADMAP_CURRICULUM milestones to the centralized NeoPAT Exam Engine
import { ADVANCED_ROADMAP_CURRICULUM } from './advancedRoadmapData';

export function getAllCurriculumMilestones() {
  const all = [];
  for (const yearKey of Object.keys(ADVANCED_ROADMAP_CURRICULUM)) {
    const curr = ADVANCED_ROADMAP_CURRICULUM[yearKey];
    (curr.milestones || []).forEach((m) => {
      all.push({ ...m, year: curr.year, roadmapTitle: curr.title });
    });
  }
  return all;
}

export function getRoadmapAssessmentById(assessmentId) {
  const all = getAllCurriculumMilestones();
  const milestone = all.find(
    (m) => m.id === assessmentId || `rm-${m.id}` === assessmentId
  );
  if (!milestone || !milestone.assessment) return null;

  const assess = milestone.assessment;
  const questions = (assess.questions || []).map((q, idx) => ({
    id: `${milestone.id}-${q.id || `q${idx + 1}`}`,
    type: q.type || (q.codeSnippet ? 'code-output' : 'mcq'),
    category: q.topic || milestone.title,
    topic: q.topic || milestone.title,
    difficulty: milestone.number >= 3 ? 'Hard' : milestone.number === 2 ? 'Medium' : 'Easy',
    marks: q.marks || 4,
    question: q.prompt || q.question,
    codeSnippet: q.codeSnippet || null,
    options: q.options || [],
    correctAnswer: q.answerIdx,
    correctAnswers: q.answerIndices,
    explanation: q.explanation || `Review ${q.topic || milestone.title} concepts in the Learn section.`,
  }));

  const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 4), 0);

  return {
    id: `rm-${milestone.id}`,
    milestoneId: milestone.id,
    milestoneNumber: milestone.number,
    milestoneTitle: milestone.title,
    companyId: 'roadmap',
    companyName: `Milestone ${milestone.number}`,
    title: assess.title || `Milestone ${milestone.number} Assessment – ${milestone.title}`,
    category: milestone.title,
    testType: 'Milestone Assessment',
    durationMinutes: assess.durationMinutes || 15,
    difficulty: milestone.number >= 3 ? 'Hard' : milestone.number === 2 ? 'Medium' : 'Easy',
    negativeMarking: 0.25,
    passingPercentage: assess.passingScore || 60,
    maxWarnings: 3,
    inactivityTimeoutSeconds: 120,
    requireCamera: false,
    allowRetake: true,
    xpReward: assess.xp || 45,
    questions,
    totalMarks,
  };
}

export function getRoadmapPracticeExam(milestoneId, activityId) {
  const all = getAllCurriculumMilestones();
  const milestone = all.find((m) => m.id === milestoneId);
  if (!milestone) return null;

  const activity = (milestone.practiceItems || []).find((p) => p.id === activityId);
  if (!activity) return null;

  const difficulty =
    activity.difficulty ||
    (milestone.number >= 3 ? 'Hard' : milestone.number === 2 ? 'Medium' : 'Easy');

  if (activity.type === 'coding') {
    const sampleTestCases = (activity.testCases || []).map((tc) => ({
      input: tc.label || JSON.stringify(tc.input),
      callArgs: tc.input,
      expectedOutput: String(tc.expected),
    }));

    const jsStarter = activity.starterCode || 'function solve(input) {\n  return input;\n}';
    const examples = (activity.testCases || []).slice(0, 2).map((tc) => ({
      input: tc.label || JSON.stringify(tc.input),
      output: String(tc.expected),
    }));
    const questions = [
      {
        id: `${activity.id}-q1`,
        type: 'coding',
        category: activity.topic || 'Coding',
        topic: activity.topic || 'Coding',
        difficulty,
        marks: activity.xp || 25,
        question: `${activity.title}\n\n${activity.prompt}`,
        examples,
        constraints: 'Write a clean, efficient solution in your selected language.',
        sampleTestCases,
        supportedLanguages: ['javascript', 'python', 'java', 'cpp', 'c'],
        starterCode: {
          javascript: jsStarter,
          python: `def solve(*args):\n    # Write your solution here\n    pass\n`,
          java: `import java.util.*;\npublic class Solution {\n    // Write your solution here\n}\n`,
          cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    // Write your solution here\n    return 0;\n}\n`,
          c: `#include <stdio.h>\nint main() {\n    // Write your solution here\n    return 0;\n}\n`,
        },
        expectedKeywords: ['return', 'for', 'while', 'if'],
        explanation: `Verify edge cases and return the expected result for ${activity.topic}.`,
      },
    ];

    return {
      id: `rmp-${milestone.id}-${activity.id}`,
      milestoneId: milestone.id,
      activityId: activity.id,
      milestoneNumber: milestone.number,
      milestoneTitle: milestone.title,
      companyId: 'roadmap',
      companyName: `Milestone ${milestone.number} (${milestone.title})`,
      title: `Practice Assessment – ${activity.title}`,
      category: activity.topic || 'Coding',
      testType: 'Monitored Practice',
      durationMinutes: 12,
      difficulty,
      negativeMarking: 0,
      passingPercentage: 60,
      maxWarnings: 3,
      inactivityTimeoutSeconds: 120,
      requireCamera: false,
      allowRetake: true,
      xpReward: activity.xp || 25,
      questions,
      totalMarks: activity.xp || 25,
    };
  }

  // Quiz / Theory practice activity
  const questions = (activity.questions || []).map((q, idx) => ({
    id: `${activity.id}-${q.id || `q${idx + 1}`}`,
    type: 'mcq',
    category: activity.topic || 'Concept Quiz',
    topic: activity.topic || 'Concept Quiz',
    difficulty,
    marks: 2,
    question: q.prompt || q.question,
    options: q.options || [],
    correctAnswer: q.answerIdx,
    explanation: q.explanation || `Review ${activity.topic} concepts in Learn.`,
  }));

  return {
    id: `rmp-${milestone.id}-${activity.id}`,
    milestoneId: milestone.id,
    activityId: activity.id,
    milestoneNumber: milestone.number,
    companyId: 'roadmap',
    companyName: `Milestone ${milestone.number}`,
    title: `Practice Assessment – ${activity.title}`,
    category: activity.topic || 'Concept Quiz',
    testType: 'Monitored Practice',
    durationMinutes: 10,
    difficulty,
    negativeMarking: 0.25,
    passingPercentage: 60,
    maxWarnings: 3,
    inactivityTimeoutSeconds: 120,
    requireCamera: false,
    allowRetake: true,
    xpReward: activity.xp || 20,
    questions,
    totalMarks: questions.reduce((s, q) => s + q.marks, 0),
  };
}
