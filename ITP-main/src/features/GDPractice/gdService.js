// src/features/GDPractice/gdService.js
import { loadFeatureData, saveFeatureData, makeId } from '../../utils/featureStorage';

const HISTORY_NAMESPACE = 'gdPracticeHistory';

export const GD_TOPICS = {
  technical: [
    'Is Artificial Intelligence a threat to software jobs?',
    'Should every engineering student learn Data Structures before graduating?',
    'Cloud computing vs on-premise infrastructure — which wins for startups?',
    'Is low-code/no-code development the future of software engineering?',
  ],
  'non-technical': [
    'Should attendance be made optional in colleges?',
    'Is social media doing more harm than good?',
    'Should India adopt a four-day work week?',
    'Is online education as effective as classroom learning?',
  ],
};

export const HR_QUESTIONS = [
  'Tell me about yourself.',
  'What are your greatest strengths and weaknesses?',
  'Why should we hire you?',
  'Where do you see yourself in five years?',
  'Describe a challenge you faced and how you overcame it.',
  'Why do you want to work at our company?',
];

export const SELF_INTRO_PROMPTS = [
  'Give a 60-second self-introduction for a campus placement interview.',
  'Introduce yourself as if meeting a company recruiter for the first time.',
];

const FILLER_WORDS = [
  'um',
  'uh',
  'erm',
  'ah',
  'like',
  'basically',
  'actually',
  'literally',
  'you know',
  'sort of',
  'kind of',
  'so yeah',
];

const TRANSITION_PATTERNS =
  /\b(first|firstly|second|secondly|third|finally|however|moreover|additionally|furthermore|therefore|on the other hand|in conclusion|to summarize|for example|for instance)\b/gi;

function tokenWords(text) {
  return text.match(/[a-zA-Z']+/g) || [];
}

function countFillerMatches(lowerText) {
  const counts = {};
  let total = 0;

  FILLER_WORDS.forEach((phrase) => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches && matches.length > 0) {
      counts[phrase] = matches.length;
      total += matches.length;
    }
  });

  return { counts, total };
}

/**
 * Evaluates spoken (voice-transcribed) or typed GD / HR responses,
 * combining linguistic structure, filler detection, pace (WPM), and
 * optional microphone delivery metrics (pauses & voice projection).
 */
export function evaluateResponse(text, timeTakenSeconds, voiceMetrics = null) {
  const words = tokenWords(text);
  const wordCount = words.length;
  // Spoken transcripts often omit punctuation; estimate clauses safely
  const explicitSentences = (text.match(/[.!?]+/g) || []).length;
  const sentences = explicitSentences > 0 ? explicitSentences : Math.max(1, Math.round(wordCount / 16));
  const avgWordsPerSentence = wordCount > 0 ? Math.round(wordCount / sentences) : 0;

  const uniqueWords = new Set(words.map((w) => w.toLowerCase()));
  const vocabularyRatio = wordCount > 0 ? Math.round((uniqueWords.size / wordCount) * 100) : 0;

  const lowerText = text.toLowerCase();
  const { counts: fillerCounts, total: fillerTotal } = countFillerMatches(lowerText);
  const fillerHits = Object.keys(fillerCounts);

  const transitionMatches = text.match(TRANSITION_PATTERNS) || [];
  const transitionCount = transitionMatches.length;

  const effectiveSeconds =
    voiceMetrics?.speakingSeconds && voiceMetrics.speakingSeconds > 2
      ? voiceMetrics.speakingSeconds
      : timeTakenSeconds;

  const wpm = effectiveSeconds > 0 ? Math.round((wordCount / effectiveSeconds) * 60) : null;

  let paceLabel = 'Measured';
  if (wpm !== null) {
    if (wpm < 85) paceLabel = 'Slow';
    else if (wpm <= 150) paceLabel = 'Ideal (110–145 WPM)';
    else paceLabel = 'Fast';
  }

  let projectionLabel = 'Not measured (Typed)';
  if (voiceMetrics?.usedVoice) {
    const avgVol = voiceMetrics.avgVolume ?? 0;
    if (avgVol >= 32) projectionLabel = 'Strong & Confident';
    else if (avgVol >= 15) projectionLabel = 'Clear & Steady';
    else projectionLabel = 'Soft — Speak Closer';
  }

  const suggestions = [];
  let clarityScore = 100;
  let fluencyScore = 100;

  if (wordCount < 40) {
    suggestions.push('Your response is quite brief — aim for at least 50–80 words with a concrete example.');
    clarityScore -= 20;
    fluencyScore -= 12;
  }

  if (explicitSentences > 0 && avgWordsPerSentence > 28) {
    suggestions.push('Some sentences run very long — pause briefly between points for clearer delivery.');
    clarityScore -= 10;
  }

  if (fillerTotal > 0) {
    const breakdown = fillerHits.map((f) => `"${f}" (${fillerCounts[f]}×)`).join(', ');
    suggestions.push(`Filler words detected: ${breakdown} — replace fillers with a brief silent pause.`);
    clarityScore -= Math.min(fillerTotal * 4, 22);
    fluencyScore -= Math.min(fillerTotal * 5, 25);
  }

  if (wpm !== null && wpm < 85) {
    suggestions.push(`Your speaking pace (${wpm} WPM) is slow — aim for 110–145 WPM to sound more fluent.`);
    fluencyScore -= 10;
  } else if (wpm !== null && wpm > 160) {
    suggestions.push(`Your pace (${wpm} WPM) is quite fast — slow down slightly on key takeaways.`);
    clarityScore -= 8;
    fluencyScore -= 8;
  }

  if (transitionCount === 0) {
    suggestions.push('Use structuring cues (e.g. "firstly", "for example", "in conclusion") to organize your point.');
    clarityScore -= 6;
  }

  if (vocabularyRatio < 45 && wordCount >= 35) {
    suggestions.push('Try varying your phrasing to avoid repeating the same words too frequently.');
    clarityScore -= 5;
  }

  if (voiceMetrics?.usedVoice) {
    if ((voiceMetrics.pauseCount || 0) >= 4) {
      suggestions.push(`Detected ${voiceMetrics.pauseCount} long pauses — outline 2–3 bullet points mentally before speaking.`);
      fluencyScore -= Math.min((voiceMetrics.pauseCount - 2) * 4, 15);
    }
    if ((voiceMetrics.avgVolume ?? 0) < 15) {
      suggestions.push('Your mic volume was quite low — project your voice clearly and keep the mic close.');
    }
  }

  if (suggestions.length === 0) {
    suggestions.push('Strong structure, clear pacing, and confident delivery — keep practicing!');
  }

  clarityScore = Math.max(0, Math.min(100, clarityScore));
  fluencyScore = Math.max(0, Math.min(100, fluencyScore));

  return {
    wordCount,
    sentences,
    avgWordsPerSentence,
    vocabularyRatio,
    transitionCount,
    fillerWordsFound: fillerHits,
    fillerCounts,
    fillerTotal,
    wordsPerMinute: wpm,
    paceLabel,
    projectionLabel,
    pauseCount: voiceMetrics?.pauseCount || 0,
    speakingSeconds: effectiveSeconds || 0,
    usedVoice: Boolean(voiceMetrics?.usedVoice),
    clarityScore,
    fluencyScore,
    suggestions,
  };
}

export function loadPracticeHistory(registerNumber) {
  return loadFeatureData(HISTORY_NAMESPACE, registerNumber, []);
}

export function savePracticeEntry(registerNumber, entry) {
  const next = [{ ...entry, id: makeId('practice') }, ...loadPracticeHistory(registerNumber)];
  saveFeatureData(HISTORY_NAMESPACE, registerNumber, next);
  return next;
}

export function computeProgressSummary(history) {
  if (history.length === 0) {
    return { totalSessions: 0, avgClarity: 0, voiceSessions: 0, byType: {} };
  }
  const byType = {};
  let clarityTotal = 0;
  let voiceSessions = 0;
  history.forEach((h) => {
    byType[h.type] = (byType[h.type] || 0) + 1;
    clarityTotal += h.feedback?.clarityScore || 0;
    if (h.feedback?.usedVoice) voiceSessions += 1;
  });
  return {
    totalSessions: history.length,
    avgClarity: Math.round(clarityTotal / history.length),
    voiceSessions,
    byType,
  };
}
