import React, { useState, useEffect } from 'react';
import {
  Compass,
  Brain,
  Code2,
  Cpu,
  Bug,
  Rocket,
  CheckCircle2,
  ArrowRight,
  Play,
  Target,
  AlertCircle,
  Lock,
  Sparkles,
  Swords,
  Crown,
  MapPin,
  Bot,
} from 'lucide-react';
import { ADVENTURE_WORLDS, NODE_TYPE_META } from '../../../data/codeAdventureData';
import { executeCode } from '../../../utils/codeRunner';
import './CodeAdventurePage.css';

const WORLD_ICONS = {
  logic: Brain,
  coding: Code2,
  digital: Cpu,
  debugging: Bug,
  creation: Rocket,
};

const NODE_ICONS = {
  location: MapPin,
  mystery: Sparkles,
  hidden: Code2,
  miniboss: Swords,
  final: Crown,
};

export default function CodeAdventurePage({
  progress,
  onCompleteChallenge,
  onNavigateRoute,
}) {
  const [selectedWorldId, setSelectedWorldId] = useState(ADVENTURE_WORLDS[0].id);
  const activeWorld =
    ADVENTURE_WORLDS.find((w) => w.id === selectedWorldId) || ADVENTURE_WORLDS[0];

  const [activeChallengeIdx, setActiveChallengeIdx] = useState(0);
  const challenge = activeWorld.challenges[activeChallengeIdx] || activeWorld.challenges[0];

  const [mcqChoice, setMcqChoice] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [codeDraft, setCodeDraft] = useState(challenge?.starterCode || '');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setActiveChallengeIdx(0);
  }, [selectedWorldId]);

  useEffect(() => {
    setMcqChoice(null);
    setTextInput('');
    setCodeDraft(challenge?.starterCode || '');
    setFeedback(null);
  }, [challenge?.id]);

  const completedIds = progress?.adventureCompleted || [];
  const totalChallenges = ADVENTURE_WORLDS.reduce(
    (sum, w) => sum + w.challenges.length,
    0
  );
  const overallPct = Math.round((completedIds.length / totalChallenges) * 100);

  const nodeMeta = NODE_TYPE_META[challenge?.nodeType] || NODE_TYPE_META.location;

  function isNodeUnlocked(world, idx) {
    if (idx === 0) return true;
    const prev = world.challenges[idx - 1];
    const curr = world.challenges[idx];
    return completedIds.includes(prev.id) || completedIds.includes(curr.id);
  }

  function handleValidateChallenge() {
    const xpReward = nodeMeta.xp;

    if (challenge.type === 'mcq') {
      if (mcqChoice === null) return;
      if (mcqChoice === challenge.correctIdx) {
        setFeedback({
          ok: true,
          text: `Cleared ${challenge.locationName}! ${challenge.explanation} (+${xpReward} XP)`,
        });
        onCompleteChallenge(challenge.id);
      } else {
        setFeedback({
          ok: false,
          text: 'Not quite right. Re-read the prompt and try another option.',
        });
      }
      return;
    }

    if (challenge.type === 'input') {
      const clean = textInput.trim().toLowerCase();
      if (!clean) return;
      if (clean === challenge.expectedAnswer.toLowerCase()) {
        setFeedback({
          ok: true,
          text: `Cleared ${challenge.locationName}! ${challenge.explanation} (+${xpReward} XP)`,
        });
        onCompleteChallenge(challenge.id);
      } else {
        setFeedback({
          ok: false,
          text: `Incorrect answer "${textInput.trim()}". Double-check your calculation and try again.`,
        });
      }
      return;
    }

    if (challenge.type === 'code') {
      const res = executeCode(challenge.language, codeDraft);
      const out = res.outputLines.join('\n').trim();
      if (res.status === 'success' && out === challenge.expectedOutput) {
        setFeedback({
          ok: true,
          text: `Output verified (${out})! ${challenge.explanation} (+${xpReward} XP)`,
        });
        onCompleteChallenge(challenge.id);
      } else {
        setFeedback({
          ok: false,
          text:
            res.status === 'error'
              ? res.outputLines.join('\n')
              : `Expected "${challenge.expectedOutput}", got "${out}".`,
        });
      }
    }
  }

  const nextUnlockedIdx = activeWorld.challenges.findIndex(
    (c, i) => isNodeUnlocked(activeWorld, i) && !completedIds.includes(c.id)
  );
  const guideStatusMsg = completedIds.includes(challenge.id)
    ? `Nice work! ${challenge.locationName} is cleared. Select the next unlocked node on the map!`
    : challenge.nodeType === 'miniboss'
    ? `Heads up! You are facing the ${activeWorld.title} Mini-Boss. Take your time and verify carefully.`
    : challenge.nodeType === 'final'
    ? `Final Trial ahead! Clear ${challenge.locationName} to master ${activeWorld.title}.`
    : activeWorld.guideIntro;

  return (
    <div className="fy-page">
      <div className="fy-hero-header">
        <div>
          <h1 className="fy-hero-title">
            <Compass size={22} /> First-Year Code Adventure
          </h1>
          <p className="fy-hero-sub">
            Explore five interactive worlds with unlockable locations, mystery levels, hidden coding challenges, mini-bosses, and special final trials.
          </p>
        </div>
        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>
              {completedIds.length} / {totalChallenges}
            </strong>
            <span>Locations Cleared</span>
          </div>
          <div className="fy-stat-chip">
            <strong>{overallPct}%</strong>
            <span>Journey Progress</span>
          </div>
        </div>
      </div>

      {/* 5 Worlds Selector */}
      <div className="adv-worlds-grid">
        {ADVENTURE_WORLDS.map((world, idx) => {
          const Icon = WORLD_ICONS[world.id] || Compass;
          const done = world.challenges.filter((c) => completedIds.includes(c.id)).length;
          const pct = Math.round((done / world.challenges.length) * 100);
          const isSelected = world.id === selectedWorldId;

          return (
            <button
              key={world.id}
              type="button"
              className={`adv-world-card ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedWorldId(world.id)}
            >
              <div className="adv-world-top">
                <span
                  className="adv-world-icon"
                  style={{ background: world.softBg, color: world.accent }}
                >
                  <Icon size={20} />
                </span>
                <span className="adv-world-step">World {idx + 1}</span>
              </div>
              <h3 className="adv-world-title">{world.title}</h3>
              <p className="adv-world-sub">{world.subtitle}</p>
              <div className="adv-world-progress">
                <div className="fy-progress-bar">
                  <div
                    className="fy-progress-fill"
                    style={{ width: `${pct}%`, background: world.accent }}
                  />
                </div>
                <span>
                  {done}/{world.challenges.length}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Adventure Map + Animated Guide Character */}
      <div className="fy-card adv-map-card">
        <div className="adv-guide-banner">
          <div className="adv-guide-avatar" aria-hidden="true">
            <Bot size={24} />
          </div>
          <div className="adv-guide-bubble">
            <strong>NeoBot Guide • {activeWorld.title}</strong>
            <p>{guideStatusMsg}</p>
          </div>
        </div>

        <div className="adv-map-track" role="list" aria-label={`${activeWorld.title} Adventure Map`}>
          {activeWorld.challenges.map((ch, idx) => {
            const unlocked = isNodeUnlocked(activeWorld, idx);
            const cleared = completedIds.includes(ch.id);
            const isSelected = idx === activeChallengeIdx;
            const NodeIcon = NODE_ICONS[ch.nodeType] || MapPin;
            const meta = NODE_TYPE_META[ch.nodeType] || NODE_TYPE_META.location;
            const isHiddenLocked = ch.nodeType === 'hidden' && !unlocked;

            return (
              <div key={ch.id} className="adv-map-node-wrap" role="listitem">
                <button
                  type="button"
                  disabled={!unlocked}
                  className={`adv-map-node ${isSelected ? 'selected' : ''} ${
                    cleared ? 'cleared' : ''
                  } ${!unlocked ? 'locked' : ''}`}
                  style={{
                    borderColor: isSelected ? activeWorld.accent : undefined,
                  }}
                  onClick={() => setActiveChallengeIdx(idx)}
                >
                  {isSelected && (
                    <span className="adv-guide-pin" title="NeoBot is here">
                      <Bot size={13} />
                    </span>
                  )}
                  <span
                    className="adv-node-circle"
                    style={{
                      background: cleared
                        ? '#16a34a'
                        : unlocked
                        ? activeWorld.softBg
                        : '#f1f5f9',
                      color: cleared
                        ? '#ffffff'
                        : unlocked
                        ? activeWorld.accent
                        : '#94a3b8',
                    }}
                  >
                    {!unlocked ? (
                      <Lock size={16} />
                    ) : cleared ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <NodeIcon size={17} />
                    )}
                  </span>
                  <span className="adv-node-type">{meta.label}</span>
                  <strong className="adv-node-name">
                    {isHiddenLocked ? '??? (Hidden Node)' : ch.locationName}
                  </strong>
                  <span className="adv-node-xp">+{meta.xp} XP</span>
                </button>
                {idx < activeWorld.challenges.length - 1 && (
                  <div
                    className={`adv-map-connector ${cleared ? 'cleared' : ''}`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active World Objectives & Challenge Workspace */}
      <div className="adv-workspace-grid">
        <aside className="fy-card adv-world-info">
          <span
            className="fy-badge"
            style={{ background: activeWorld.softBg, color: activeWorld.accent }}
          >
            {activeWorld.title}
          </span>
          <h2 className="fy-card-title" style={{ marginTop: 10 }}>
            Learning Objectives
          </h2>
          <ul className="adv-objectives-list">
            {activeWorld.objectives.map((obj) => (
              <li key={obj}>
                <Target size={14} style={{ color: activeWorld.accent, flexShrink: 0 }} />
                <span>{obj}</span>
              </li>
            ))}
          </ul>

          {nextUnlockedIdx !== -1 && nextUnlockedIdx !== activeChallengeIdx && (
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={() => setActiveChallengeIdx(nextUnlockedIdx)}
            >
              Jump to Next Unlocked Node <ArrowRight size={14} />
            </button>
          )}

          {activeWorld.linkedRoute && (
            <button
              type="button"
              className="fy-btn fy-btn-secondary adv-linked-btn"
              onClick={() => onNavigateRoute(activeWorld.linkedRoute)}
            >
              <span>{activeWorld.linkedLabel}</span>
              <ArrowRight size={14} />
            </button>
          )}
        </aside>

        <section className="fy-card adv-challenge-pane">
          <div className="adv-challenge-head">
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                <span className={`fy-badge ${nodeMeta.badge}`}>{nodeMeta.label}</span>
                <span className="fy-badge fy-badge-blue">
                  {challenge.locationName} • +{nodeMeta.xp} XP
                </span>
              </div>
              <h2 className="pf-lesson-title">{challenge.title}</h2>
            </div>
            {completedIds.includes(challenge.id) && (
              <span className="fy-badge fy-badge-green">
                <CheckCircle2 size={13} /> Cleared
              </span>
            )}
          </div>

          <p className="adv-prompt">{challenge.prompt}</p>

          {challenge.type === 'mcq' && (
            <div className="adv-options-list">
              {challenge.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  className={`adv-option-btn ${mcqChoice === idx ? 'selected' : ''}`}
                  onClick={() => setMcqChoice(idx)}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {challenge.type === 'input' && (
            <div className="adv-input-wrap">
              <input
                type="text"
                className="adv-text-input"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={challenge.placeholder}
              />
            </div>
          )}

          {challenge.type === 'code' && (
            <div className="adv-code-wrap">
              <span className="fy-badge fy-badge-purple" style={{ marginBottom: 8 }}>
                Language: {challenge.language.toUpperCase()}
              </span>
              <textarea
                className="pf-code-editor"
                rows={7}
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value)}
                spellCheck={false}
              />
            </div>
          )}

          <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="fy-btn fy-btn-primary"
              onClick={handleValidateChallenge}
            >
              <Play size={14} /> Check &amp; Complete
            </button>
          </div>

          {feedback && (
            <div
              className={`fy-feedback-box ${feedback.ok ? 'success' : 'error'}`}
              style={{ marginTop: 14 }}
            >
              {feedback.ok ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              {feedback.text}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
