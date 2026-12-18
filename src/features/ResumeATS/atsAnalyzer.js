// src/features/ResumeATS/atsAnalyzer.js
//
// IMPORTANT: This analyzer runs fully on-device with transparent, rule-based
// checks. It does NOT guarantee that any real ATS (Applicant Tracking
// System) will score a resume the same way — real ATS software varies
// widely and is not something we can access from the browser. The score is
// a best-effort, explainable estimate meant to help students spot common
// structural issues.
//
// The function signature below is written so a real backend/AI service can
// be swapped in later: `analyzeResume` is the single entry point every
// component calls; replace its internals with a fetch() call to your own
// API and nothing else needs to change.

const SECTION_PATTERNS = {
  contact: /(email|phone|linkedin|github|contact)/i,
  education: /(education|b\.?tech|degree|university|college|cgpa|gpa)/i,
  experience: /(experience|internship|work history|employment)/i,
  projects: /(projects?|portfolio)/i,
  skills: /(skills|technologies|programming languages|tech stack)/i,
};

const COMMON_MISTAKES = [
  { pattern: /\brecieve\b/gi, message: 'Spelling: "recieve" should be "receive".' },
  { pattern: /\bteh\b/gi, message: 'Spelling: "teh" should be "the".' },
  { pattern: /\bacheive(d)?\b/gi, message: 'Spelling: "acheive" should be "achieve".' },
  { pattern: /\bresponsibile\b/gi, message: 'Spelling: "responsibile" should be "responsible".' },
  { pattern: /  +/g, message: 'Double spaces found — clean up spacing for a polished look.' },
  { pattern: /\t/g, message: 'Tab characters found — these often break formatting when parsed.' },
  { pattern: /[\u2022\u25CF]{2,}/g, message: 'Repeated bullet characters found — check for copy/paste artifacts.' },
];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'your', 'you', 'are', 'was', 'were',
  'will', 'have', 'has', 'had', 'our', 'their', 'a', 'an', 'in', 'on', 'of', 'to', 'is', 'as',
  'at', 'by', 'be', 'or', 'it', 'we', 'i',
]);

function tokenize(text) {
  return (text.toLowerCase().match(/[a-z][a-z0-9+#.]*/g) || []).filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function checkSections(text) {
  return Object.entries(SECTION_PATTERNS).map(([key, pattern]) => ({
    key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
    found: pattern.test(text),
  }));
}

function checkContactInfo(text) {
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(\+?\d[\d\s-]{8,}\d)/.test(text);
  const hasLinkedIn = /linkedin\.com/i.test(text);
  return { hasEmail, hasPhone, hasLinkedIn };
}

function checkFormatting(text) {
  const issues = [];
  COMMON_MISTAKES.forEach(({ pattern, message }) => {
    if (pattern.test(text)) issues.push(message);
  });
  const wordCount = tokenize(text).length;
  if (wordCount < 150) {
    issues.push('Resume looks quite short — consider adding more detail to projects/experience.');
  }
  if (wordCount > 1100) {
    issues.push('Resume looks very long — most recruiters prefer 1–2 pages of concise content.');
  }
  const bulletCount = (text.match(/^[\s]*[-•*]/gm) || []).length;
  if (bulletCount < 3) {
    issues.push('Few bullet points detected — bullet points are easier for both humans and ATS parsers to scan.');
  }
  return { issues, wordCount, bulletCount };
}

function matchKeywords(resumeText, jobDescription) {
  if (!jobDescription || !jobDescription.trim()) {
    return { matched: [], missing: [], matchRate: null };
  }
  const resumeWords = new Set(tokenize(resumeText));
  const jdWordCounts = {};
  tokenize(jobDescription).forEach((w) => {
    jdWordCounts[w] = (jdWordCounts[w] || 0) + 1;
  });
  // Focus on the most emphasised JD terms (mentioned 2+ times, or all if JD is short).
  const ranked = Object.entries(jdWordCounts).sort((a, b) => b[1] - a[1]);
  const keyTerms = ranked.filter(([, count]) => count >= 2).map(([w]) => w);
  const candidateTerms = (keyTerms.length >= 8 ? keyTerms : ranked.map(([w]) => w)).slice(0, 30);

  const matched = candidateTerms.filter((w) => resumeWords.has(w));
  const missing = candidateTerms.filter((w) => !resumeWords.has(w));
  const matchRate = candidateTerms.length ? Math.round((matched.length / candidateTerms.length) * 100) : null;

  return { matched, missing, matchRate };
}

/**
 * Transparent, explainable resume analysis.
 * @param {string} resumeText - plain text extracted/pasted from the resume.
 * @param {string} jobDescription - optional plain text job description to compare against.
 */
export function analyzeResume(resumeText, jobDescription = '') {
  const text = resumeText || '';
  const sections = checkSections(text);
  const contact = checkContactInfo(text);
  const formatting = checkFormatting(text);
  const keywords = matchKeywords(text, jobDescription);

  // --- Transparent scoring breakdown (every point is explainable) ---
  let score = 0;
  const breakdown = [];

  const sectionsFound = sections.filter((s) => s.found).length;
  const sectionPoints = Math.round((sectionsFound / sections.length) * 35);
  score += sectionPoints;
  breakdown.push({
    label: 'Standard sections present',
    points: sectionPoints,
    max: 35,
    detail: `${sectionsFound}/${sections.length} sections detected (${sections
      .filter((s) => s.found)
      .map((s) => s.label)
      .join(', ') || 'none'}).`,
  });

  const contactPoints = (contact.hasEmail ? 8 : 0) + (contact.hasPhone ? 7 : 0) + (contact.hasLinkedIn ? 5 : 0);
  score += contactPoints;
  breakdown.push({
    label: 'Contact information',
    points: contactPoints,
    max: 20,
    detail: `Email ${contact.hasEmail ? '✓' : '✗'}, Phone ${contact.hasPhone ? '✓' : '✗'}, LinkedIn ${
      contact.hasLinkedIn ? '✓' : '✗'
    }.`,
  });

  const formattingPenalty = Math.min(formatting.issues.length * 3, 20);
  const formattingPoints = 20 - formattingPenalty;
  score += formattingPoints;
  breakdown.push({
    label: 'Formatting & structure',
    points: formattingPoints,
    max: 20,
    detail: `${formatting.issues.length} issue(s) found. ${formatting.wordCount} words, ${formatting.bulletCount} bullet lines.`,
  });

  if (keywords.matchRate !== null) {
    const keywordPoints = Math.round((keywords.matchRate / 100) * 25);
    score += keywordPoints;
    breakdown.push({
      label: 'Job description keyword match',
      points: keywordPoints,
      max: 25,
      detail: `${keywords.matched.length}/${keywords.matched.length + keywords.missing.length} key terms from the job description found in the resume.`,
    });
  } else {
    // No JD provided — redistribute those points proportionally based on completeness so
    // the score still reflects overall resume health out of 100.
    const fallback = Math.round(((sectionPoints + contactPoints + formattingPoints) / 75) * 25);
    score += fallback;
    breakdown.push({
      label: 'Job description keyword match',
      points: fallback,
      max: 25,
      detail: 'No job description provided — paste one to get a real keyword match score.',
    });
  }

  score = Math.max(0, Math.min(100, score));

  return {
    score,
    breakdown,
    sections,
    contact,
    formattingIssues: formatting.issues,
    wordCount: formatting.wordCount,
    keywordMatch: keywords,
    generatedAt: new Date().toISOString(),
    disclaimer:
      'This score is a transparent, rule-based estimate — it does not guarantee how any specific company\u2019s real ATS software will score your resume.',
  };
}
