import React, { useState } from 'react';
import {
  Bot,
  Cpu,
  Globe,
  Cloud,
  ShieldCheck,
  Database,
  Layers,
  ArrowLeft,
  ArrowRight,
  Lock,
  CheckCircle2,
  Award,
  Zap,
} from 'lucide-react';
import {
  THIRD_YEAR_MISSIONS,
  THIRD_YEAR_RANKS,
  computeThirdYearCodexSummary,
  isThirdYearMissionUnlocked,
} from '../../../data/thirdYearCodexData';
import AiMlStudioLab from './AiMlStudioLab';
import FullStackStudioLab from './FullStackStudioLab';
import CloudDevOpsLab from './CloudDevOpsLab';
import CyberDefenceLab from './CyberDefenceLab';
import DatabaseEngLab from './DatabaseEngLab';
import SystemDesignLab from './SystemDesignLab';
import '../../SecondYear/CodeXLab/CodeXLabPage.css';
import './ThirdYearStationLabs.css';

const STATION_ICONS = {
  aiml: Cpu,
  fullstack: Globe,
  cloud: Cloud,
  cyber: ShieldCheck,
  db: Database,
  sysdesign: Layers,
};

export default function ThirdYearCodeXLabPage({
  progress,
  onSelectStation,
  onCompleteMission,
}) {
  const [activeStationId, setActiveStationId] = useState(null);
  const summary = computeThirdYearCodexSummary(progress);
  const completedMissions = progress?.completedMissions || [];

  function enterStation(stationId) {
    setActiveStationId(stationId);
    onSelectStation?.(stationId);
  }

  // Dedicated Station Workspace View
  if (activeStationId) {
    const stationMeta = summary.stationStatuses.find((s) => s.id === activeStationId);
    const StationIcon = STATION_ICONS[activeStationId] || Cpu;

    return (
      <div className="fy-page">
        <div className="cx-station-topbar">
          <button
            type="button"
            className="fy-btn fy-btn-secondary"
            onClick={() => setActiveStationId(null)}
          >
            <ArrowLeft size={14} /> Back to Virtual Lab Map
          </button>

          <div className="cx-station-title-pill">
            <StationIcon size={17} color={stationMeta?.accent} />
            <strong>{stationMeta?.title}</strong>
            <span className="fy-badge fy-badge-blue">{stationMeta?.code}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="fy-badge fy-badge-purple">{summary.currentRank.name}</span>
            <span className="fy-badge fy-badge-amber">{summary.xp} XP</span>
          </div>
        </div>

        {activeStationId === 'aiml' && (
          <AiMlStudioLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeStationId === 'fullstack' && (
          <FullStackStudioLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeStationId === 'cloud' && (
          <CloudDevOpsLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeStationId === 'cyber' && (
          <CyberDefenceLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeStationId === 'db' && (
          <DatabaseEngLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeStationId === 'sysdesign' && (
          <SystemDesignLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
      </div>
    );
  }

  // Main Third-Year Virtual Engineering Lab Hub (Exact Second-Year UI Structure)
  return (
    <div className="fy-page">
      {/* Command Header + Animated Lab Assistant */}
      <div className="cx-hub-hero">
        <div className="cx-hub-hero-left">
          <div className="cx-guide-row">
            <div className="cx-bot-avatar" aria-hidden="true">
              <Bot size={26} />
            </div>
            <div>
              <span className="cx-rank-pill">
                <ShieldCheck size={13} /> {summary.currentRank.badge} • {summary.currentRank.name}
              </span>
              <h1 className="fy-hero-title" style={{ marginTop: 6 }}>
                CodeX Lab — Third-Year Engineering Command
              </h1>
              <p className="fy-hero-sub">
                <strong>AXON-3 Assistant:</strong> Welcome, Engineer! Enter any virtual laboratory station below, run live industry simulations, and complete missions to advance your rank.
              </p>
            </div>
          </div>
        </div>

        <div className="fy-hero-stats">
          <div className="fy-stat-chip">
            <strong>{summary.xp} XP</strong>
            <span>Engineering XP</span>
          </div>
          <div className="fy-stat-chip">
            <strong>
              {summary.completedCount}/{summary.totalMissions}
            </strong>
            <span>Completed Missions</span>
          </div>
          <div className="fy-stat-chip">
            <strong>{summary.pct}%</strong>
            <span>Lab Clearance</span>
          </div>
        </div>
      </div>

      {/* Continue Experiment + Engineer Rank Progression */}
      <div className="cx-top-strip">
        <div className="fy-card cx-continue-card">
          <div>
            <span className="pf-section-label">Continue Experiment</span>
            <h3 className="fy-card-title">
              {summary.nextMission.code}: {summary.nextMission.title}
            </h3>
            <p className="fy-card-sub">{summary.nextMission.scenario}</p>
          </div>
          <button
            type="button"
            className="fy-btn fy-btn-primary"
            onClick={() => enterStation(summary.nextMission.stationId)}
          >
            Enter Laboratory <ArrowRight size={14} />
          </button>
        </div>

        <div className="fy-card cx-rank-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="pf-section-label">Engineer Progression</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              {summary.nextRank
                ? `${summary.nextRank.minXp - summary.xp} XP to ${summary.nextRank.name}`
                : 'Max Rank Achieved!'}
            </span>
          </div>
          <div className="cx-ranks-track">
            {THIRD_YEAR_RANKS.map((rk) => {
              const reached = summary.xp >= rk.minXp;
              return (
                <div key={rk.name} className={`cx-rank-step ${reached ? 'reached' : ''}`}>
                  <Award size={14} />
                  <span>{rk.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Central Interactive Virtual Laboratory Map (6 Stations) */}
      <div
        className="cx-stations-grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}
      >
        {summary.stationStatuses.map((st) => {
          const Icon = STATION_ICONS[st.id] || Cpu;
          return (
            <article
              key={st.id}
              className="cx-station-card"
              onClick={() => enterStation(st.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  enterStation(st.id);
                }
              }}
            >
              <div className="cx-station-head">
                <span className="cx-station-code">{st.code}</span>
                <span
                  className={`fy-badge ${
                    st.status === 'Completed'
                      ? 'fy-badge-green'
                      : st.status === 'Active'
                      ? 'fy-badge-blue'
                      : 'fy-badge-purple'
                  }`}
                >
                  {st.status}
                </span>
              </div>

              <div className="cx-station-visual">
                <span
                  className="cx-station-emblem"
                  style={{ background: st.softBg, color: st.accent }}
                >
                  <Icon size={26} />
                </span>
                <div className="cx-mini-telemetry" aria-hidden="true">
                  <span style={{ height: '42%', background: st.accent }} />
                  <span style={{ height: '78%', background: st.accent }} />
                  <span style={{ height: '58%', background: st.accent }} />
                  <span style={{ height: '92%', background: st.accent }} />
                </div>
              </div>

              <h3 className="cx-station-title">{st.title}</h3>
              <p className="cx-station-sub">{st.tagline}</p>

              <div className="cx-station-foot">
                <span>
                  Missions: <strong>{st.missionsDone}/{st.missionsTotal}</strong>
                </span>
                <span className="cx-enter-link">
                  Enter Lab <ArrowRight size={14} />
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Engineering Mission Control Board */}
      <div className="fy-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div>
            <h2 className="fy-card-title">Engineering Mission Control</h2>
            <p className="fy-card-sub">
              Complete live simulations inside each laboratory station to clear missions and earn Engineering XP.
            </p>
          </div>
          <span className="fy-badge fy-badge-amber">
            <Zap size={12} /> {completedMissions.length} / {THIRD_YEAR_MISSIONS.length} Completed
          </span>
        </div>

        <div className="cx-missions-grid">
          {THIRD_YEAR_MISSIONS.map((m) => {
            const unlocked = isThirdYearMissionUnlocked(m, completedMissions);
            const done = completedMissions.includes(m.id);
            return (
              <div
                key={m.id}
                className={`cx-mission-card ${done ? 'done' : ''} ${!unlocked ? 'locked' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="fy-badge fy-badge-blue">{m.code}</span>
                  <span className="fy-badge fy-badge-amber">+{m.xp} XP</span>
                </div>
                <h4 className="cx-mission-title">{m.title}</h4>
                <p className="cx-mission-obj">{m.objective}</p>
                <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                  {done ? (
                    <span className="fy-badge fy-badge-green">
                      <CheckCircle2 size={13} /> Mission Cleared
                    </span>
                  ) : !unlocked ? (
                    <span className="fy-badge" style={{ background: '#f1f5f9', color: '#64748b' }}>
                      <Lock size={12} /> Complete previous mission first
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="fy-btn fy-btn-primary"
                      style={{ width: '100%', padding: '7px 12px', fontSize: 12.5 }}
                      onClick={() => enterStation(m.stationId)}
                    >
                      Launch in Lab <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
