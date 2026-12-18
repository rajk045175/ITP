import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Clock,
  History,
  TrendingUp,
  Shuffle,
  CheckCircle2,
  Volume2,
  AlertTriangle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  GD_TOPICS,
  HR_QUESTIONS,
  SELF_INTRO_PROMPTS,
  evaluateResponse,
  loadPracticeHistory,
  savePracticeEntry,
  computeProgressSummary,
} from './gdService';
import './GDPractice.css';

const MODES = [
  { key: 'gd-technical', label: 'GD: Technical', prompts: GD_TOPICS.technical },
  { key: 'gd-nontechnical', label: 'GD: Non-Technical', prompts: GD_TOPICS['non-technical'] },
  { key: 'hr', label: 'HR Interview Qs', prompts: HR_QUESTIONS },
  { key: 'self-intro', label: 'Self Introduction', prompts: SELF_INTRO_PROMPTS },
];

const SPEECH_LANGS = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
];

const SESSION_SECONDS = 90;
const INITIAL_BARS = Array.from({ length: 12 }, () => 8);

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function GDPractice({ student, onNotify }) {
  const registerNumber = student?.registerNumber;
  const [modeKey, setModeKey] = useState(MODES[0].key);
  const [prompt, setPrompt] = useState(MODES[0].prompts[0]);
  const [response, setResponse] = useState('');
  const [interimText, setInterimText] = useState('');
  const [timeLeft, setTimeLeft] = useState(SESSION_SECONDS);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [history, setHistory] = useState(() => loadPracticeHistory(registerNumber));
  const [view, setView] = useState('practice'); // practice | history

  // Voice Recognition & Audio Analysis State
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const [speechLang, setSpeechLang] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [audioBars, setAudioBars] = useState(INITIAL_BARS);
  const [speakingSeconds, setSpeakingSeconds] = useState(0);
  const [pauseCount, setPauseCount] = useState(0);
  const [usedVoice, setUsedVoice] = useState(false);

  const timerRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const mediaStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const animFrameRef = useRef(null);
  const volumeSamplesRef = useRef([]);
  const lastSpeechAtRef = useRef(0);

  const mode = MODES.find((m) => m.key === modeKey);
  const summary = useMemo(() => computeProgressSummary(history), [history]);

  // Live word count & WPM preview while user speaks or types
  const liveWordCount = useMemo(() => {
    const combined = `${response} ${interimText}`.trim();
    if (!combined) return 0;
    return (combined.match(/[a-zA-Z']+/g) || []).length;
  }, [response, interimText]);

  const liveWpm = useMemo(() => {
    const secs = speakingSeconds > 2 ? speakingSeconds : elapsed;
    if (!secs || liveWordCount === 0) return 0;
    return Math.round((liveWordCount / secs) * 60);
  }, [liveWordCount, speakingSeconds, elapsed]);

  const stopAudioMeter = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioBars(INITIAL_BARS);
  }, []);

  const stopVoiceCapture = useCallback(() => {
    listeningRef.current = false;
    setIsListening(false);
    setInterimText('');
    clearInterval(voiceTimerRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition errors
      }
      recognitionRef.current = null;
    }
    stopAudioMeter();
  }, [stopAudioMeter]);

  // Countdown timer effect
  useEffect(() => {
    if (!running) return undefined;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          stopVoiceCapture();
          return 0;
        }
        return t - 1;
      });
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running, stopVoiceCapture]);

  // Cleanup mic & recognition on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearInterval(voiceTimerRef.current);
      stopVoiceCapture();
    };
  }, [stopVoiceCapture]);

  async function startAudioMeter() {
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let frameTick = 0;

      const sampleVolume = () => {
        if (!listeningRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        frameTick += 1;

        if (frameTick % 3 === 0) {
          const bars = [];
          let sum = 0;
          for (let i = 0; i < 12; i += 1) {
            const val = dataArray[i] || 0;
            sum += val;
            bars.push(Math.max(8, Math.min(100, Math.round((val / 255) * 100))));
          }
          const avg = Math.round(sum / 12);
          if (avg > 4) {
            volumeSamplesRef.current.push(avg);
          }
          setAudioBars(bars);
        }

        animFrameRef.current = requestAnimationFrame(sampleVolume);
      };

      animFrameRef.current = requestAnimationFrame(sampleVolume);
    } catch {
      // SpeechRecognition may still run even if AudioContext meter is blocked;
      // recognition.onerror will surface explicit mic permission errors if denied.
    }
  }

  function startVoiceCapture() {
    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition) {
      setVoiceError(
        'Live voice recognition is not supported in this browser. Please use Chrome or Edge, or type your response below.'
      );
      return;
    }

    setVoiceError('');
    setFeedback(null);
    setUsedVoice(true);
    listeningRef.current = true;
    setIsListening(true);
    lastSpeechAtRef.current = Date.now();

    if (!running && timeLeft > 0) {
      setRunning(true);
    }

    clearInterval(voiceTimerRef.current);
    voiceTimerRef.current = setInterval(() => {
      if (listeningRef.current) {
        setSpeakingSeconds((s) => s + 1);
      }
    }, 1000);

    startAudioMeter();

    const createAndStart = () => {
      if (!listeningRef.current) return;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = speechLang;

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        const now = Date.now();

        if (lastSpeechAtRef.current && now - lastSpeechAtRef.current >= 2200) {
          setPauseCount((p) => p + 1);
        }
        lastSpeechAtRef.current = now;

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcriptPart = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalChunk += transcriptPart;
          } else {
            interimChunk += transcriptPart;
          }
        }

        if (finalChunk.trim()) {
          const cleaned = finalChunk.trim();
          setResponse((prev) => {
            const trimmedPrev = prev.trimEnd();
            if (!trimmedPrev) {
              return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
            }
            return `${trimmedPrev} ${cleaned}`;
          });
        }
        setInterimText(interimChunk.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError('Microphone permission denied. Please allow mic access in your browser address bar.');
          stopVoiceCapture();
        } else if (event.error === 'audio-capture') {
          setVoiceError('No microphone detected. Check your audio input device and try again.');
          stopVoiceCapture();
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setVoiceError(`Speech recognition issue (${event.error}). You can continue typing or retry mic.`);
        }
      };

      recognition.onend = () => {
        if (listeningRef.current) {
          // Keep continuous speech-to-text running until user stops or timer ends
          setTimeout(() => {
            if (listeningRef.current) createAndStart();
          }, 150);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        // Ignore rapid restart error
      }
    };

    createAndStart();
  }

  function toggleVoiceCapture() {
    if (isListening) {
      stopVoiceCapture();
    } else {
      startVoiceCapture();
    }
  }

  function shufflePrompt() {
    const list = mode.prompts;
    const next = list[Math.floor(Math.random() * list.length)];
    setPrompt(next);
    resetSession();
  }

  function resetSession() {
    stopVoiceCapture();
    clearInterval(timerRef.current);
    setRunning(false);
    setTimeLeft(SESSION_SECONDS);
    setElapsed(0);
    setSpeakingSeconds(0);
    setPauseCount(0);
    setUsedVoice(false);
    setVoiceError('');
    volumeSamplesRef.current = [];
    setResponse('');
    setInterimText('');
    setFeedback(null);
  }

  function handleModeChange(key) {
    setModeKey(key);
    const next = MODES.find((m) => m.key === key);
    setPrompt(next.prompts[0]);
    resetSession();
  }

  function startSession() {
    setRunning(true);
    if (speechSupported && !isListening) {
      startVoiceCapture();
    }
  }

  function pauseSession() {
    setRunning(false);
    if (isListening) {
      stopVoiceCapture();
    }
  }

  function submitResponse() {
    const finalTranscript = `${response}${interimText ? ` ${interimText}` : ''}`.trim();
    if (!finalTranscript) return;

    stopVoiceCapture();
    clearInterval(timerRef.current);
    setRunning(false);
    setResponse(finalTranscript);

    const samples = volumeSamplesRef.current;
    const avgVolume =
      samples.length > 0
        ? Math.round(samples.reduce((acc, v) => acc + v, 0) / samples.length)
        : 0;

    const voiceMetrics = usedVoice
      ? {
          usedVoice: true,
          speakingSeconds: speakingSeconds || elapsed || 1,
          pauseCount,
          avgVolume,
        }
      : null;

    const result = evaluateResponse(finalTranscript, elapsed || 1, voiceMetrics);
    setFeedback(result);

    const entry = {
      type: mode.label,
      prompt,
      response: finalTranscript,
      feedback: result,
      timeTakenSeconds: elapsed || speakingSeconds,
      completedAt: new Date().toISOString(),
    };
    setHistory(savePracticeEntry(registerNumber, entry));
    if (onNotify) onNotify('Voice & speech analysis complete — review your feedback below.');
  }

  return (
    <div className="gd-page">
      <div className="gd-header-row">
        <div>
          <h1 className="gd-heading">GD &amp; Communication Practice</h1>
          <p className="gd-subheading">
            Speak aloud using your microphone for real-time speech-to-text transcription and instant
            analysis of your pace, filler words, voice projection, and clarity.
          </p>
        </div>
        <div className="gd-view-toggle">
          <button
            type="button"
            className={view === 'practice' ? 'active' : ''}
            onClick={() => setView('practice')}
          >
            Practice
          </button>
          <button
            type="button"
            className={view === 'history' ? 'active' : ''}
            onClick={() => setView('history')}
          >
            <History size={14} /> History
          </button>
        </div>
      </div>

      <div className="gd-summary-row">
        <div className="gd-summary-card">
          <TrendingUp size={18} />
          <div>
            <strong>{summary.totalSessions}</strong>
            <span>Sessions Completed</span>
          </div>
        </div>
        <div className="gd-summary-card">
          <CheckCircle2 size={18} />
          <div>
            <strong>{summary.avgClarity || 0}%</strong>
            <span>Avg. Clarity Score</span>
          </div>
        </div>
        <div className="gd-summary-card">
          <Mic size={18} />
          <div>
            <strong>{summary.voiceSessions || 0}</strong>
            <span>Voice Analyses</span>
          </div>
        </div>
      </div>

      {view === 'practice' ? (
        <div className="gd-panel">
          <div className="gd-mode-row">
            {MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                className={`gd-mode-btn ${modeKey === m.key ? 'active' : ''}`}
                onClick={() => handleModeChange(m.key)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="gd-prompt-card">
            <div className="gd-prompt-header">
              <Sparkles size={15} />
              <span>Topic / Question</span>
              <button type="button" className="gd-shuffle-btn" onClick={shufflePrompt}>
                <Shuffle size={13} /> New Topic
              </button>
            </div>
            <p className="gd-prompt-text">{prompt}</p>
          </div>

          {/* Timer + Voice Controls */}
          <div className="gd-controls-bar">
            <div className="gd-timer-row">
              <Clock size={16} />
              <span className={timeLeft <= 10 && running ? 'gd-timer-critical' : ''}>
                {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
              </span>
              {!running ? (
                <button
                  type="button"
                  className="gd-primary-btn"
                  onClick={startSession}
                  disabled={timeLeft === 0}
                >
                  Start Timed Session
                </button>
              ) : (
                <button type="button" className="gd-secondary-btn" onClick={pauseSession}>
                  Pause
                </button>
              )}
              <button type="button" className="gd-secondary-btn" onClick={resetSession}>
                Reset
              </button>
            </div>

            <div className="gd-voice-controls">
              <select
                aria-label="Speech Recognition Accent"
                className="gd-lang-select"
                value={speechLang}
                disabled={isListening}
                onChange={(e) => setSpeechLang(e.target.value)}
              >
                {SPEECH_LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={toggleVoiceCapture}
                disabled={!speechSupported || timeLeft === 0}
                className={`gd-mic-btn ${isListening ? 'listening' : ''}`}
              >
                {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                <span>{isListening ? 'Stop Speaking' : 'Start Voice Input'}</span>
              </button>
            </div>
          </div>

          {/* Live Voice Status, Waveform & Real-Time Metrics */}
          <div className={`gd-voice-studio ${isListening ? 'active' : ''}`}>
            <div className="gd-voice-status">
              <span className={`gd-rec-dot ${isListening ? 'live' : ''}`} />
              <div>
                <strong>
                  {isListening
                    ? 'Listening to your voice — speak naturally...'
                    : speechSupported
                    ? 'Voice Recognition Ready'
                    : 'Voice Recognition Unavailable'}
                </strong>
                <span>
                  {isListening
                    ? 'Words appear automatically in the transcript below as you speak.'
                    : 'Click "Start Voice Input" or "Start Timed Session" to convert speech to text.'}
                </span>
              </div>
            </div>

            <div className="gd-waveform" aria-hidden="true">
              <Volume2 size={14} className="gd-wave-icon" />
              {audioBars.map((height, idx) => (
                <span
                  key={idx}
                  className="gd-wave-bar"
                  style={{ height: `${isListening ? height : 12}%` }}
                />
              ))}
            </div>

            <div className="gd-live-pills">
              <span>
                <strong>{liveWordCount}</strong> words
              </span>
              <span>
                <strong>{liveWpm}</strong> WPM
              </span>
              <span>
                <strong>{speakingSeconds}s</strong> voiced
              </span>
              <span>
                <strong>{pauseCount}</strong> pauses
              </span>
            </div>
          </div>

          {voiceError && (
            <div className="gd-voice-error" role="alert">
              <AlertTriangle size={15} />
              <span>{voiceError}</span>
            </div>
          )}

          {/* Live Interim Speech Preview */}
          {isListening && (
            <div className="gd-interim-box" aria-live="polite">
              <span className="gd-interim-label">Live Hearing:</span>
              <span className="gd-interim-text">
                {interimText || 'Waiting for speech...'}
              </span>
            </div>
          )}

          {/* Spoken / Editable Transcript Box */}
          <div className="gd-transcript-wrap">
            <div className="gd-transcript-head">
              <label htmlFor="gd-transcript-input">Live Speech Transcript (editable)</label>
              {response && (
                <button
                  type="button"
                  className="gd-clear-btn"
                  onClick={() => {
                    setResponse('');
                    setInterimText('');
                    setFeedback(null);
                  }}
                >
                  <Trash2 size={12} /> Clear Text
                </button>
              )}
            </div>
            <textarea
              id="gd-transcript-input"
              className="gd-response-box"
              rows={7}
              placeholder="Click 'Start Voice Input' and speak aloud — your spoken words will appear here automatically. You can also type or edit text."
              value={response}
              onChange={(e) => setResponse(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="gd-primary-btn"
            onClick={submitResponse}
            disabled={!response.trim() && !interimText.trim()}
          >
            Analyze Speech &amp; Get Feedback
          </button>

          {feedback && (
            <div className="gd-feedback-card">
              <div className="gd-scores-cluster">
                <div className="gd-feedback-score">
                  <strong>{feedback.clarityScore}%</strong>
                  <span>Clarity</span>
                </div>
                <div className="gd-feedback-score fluency">
                  <strong>{feedback.fluencyScore}%</strong>
                  <span>Fluency</span>
                </div>
              </div>

              <div className="gd-feedback-body">
                <div className="gd-feedback-grid">
                  <div className="gd-metric-pill">
                    <span>Words Spoken</span>
                    <strong>{feedback.wordCount}</strong>
                  </div>
                  <div className="gd-metric-pill">
                    <span>Speaking Pace</span>
                    <strong>
                      {feedback.wordsPerMinute ?? '—'} WPM ({feedback.paceLabel})
                    </strong>
                  </div>
                  <div className="gd-metric-pill">
                    <span>Voice Projection</span>
                    <strong>{feedback.projectionLabel}</strong>
                  </div>
                  <div className="gd-metric-pill">
                    <span>Long Pauses</span>
                    <strong>{feedback.pauseCount}</strong>
                  </div>
                  <div className="gd-metric-pill">
                    <span>Vocabulary Variety</span>
                    <strong>{feedback.vocabularyRatio}%</strong>
                  </div>
                  <div className="gd-metric-pill">
                    <span>Structuring Cues</span>
                    <strong>{feedback.transitionCount}</strong>
                  </div>
                </div>

                {feedback.fillerWordsFound.length > 0 && (
                  <div className="gd-filler-row">
                    <span className="gd-filler-title">Filler Words Detected:</span>
                    {feedback.fillerWordsFound.map((word) => (
                      <span key={word} className="gd-filler-chip">
                        &ldquo;{word}&rdquo; × {feedback.fillerCounts[word]}
                      </span>
                    ))}
                  </div>
                )}

                <ul className="gd-suggestion-list">
                  {feedback.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="gd-panel">
          {history.length === 0 ? (
            <div className="gd-empty-state">
              <History size={30} strokeWidth={1.5} />
              <h3>No practice sessions yet</h3>
              <p>Complete a voice or typed session in the Practice tab to see your history here.</p>
            </div>
          ) : (
            <div className="gd-history-list">
              {history.map((h) => (
                <div className="gd-history-row" key={h.id}>
                  <div className="gd-history-top">
                    <div className="gd-history-badges">
                      <span className="gd-history-type">{h.type}</span>
                      <span className={`gd-source-badge ${h.feedback?.usedVoice ? 'voice' : 'typed'}`}>
                        {h.feedback?.usedVoice ? 'Voice Analysis' : 'Text'}
                      </span>
                    </div>
                    <span className="gd-history-date">
                      {new Date(h.completedAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="gd-history-prompt">{h.prompt}</p>
                  <p className="gd-history-transcript">&ldquo;{h.response}&rdquo;</p>
                  <div className="gd-history-stats">
                    <span>Clarity: {h.feedback.clarityScore}%</span>
                    {h.feedback.fluencyScore !== undefined && (
                      <span>Fluency: {h.feedback.fluencyScore}%</span>
                    )}
                    <span>{h.feedback.wordCount} words</span>
                    {h.feedback.wordsPerMinute && <span>{h.feedback.wordsPerMinute} WPM</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
