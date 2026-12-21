import React, { useState, useMemo } from 'react';
import {
  ScanSearch,
  LayoutDashboard,
  FolderSearch,
  Award,
  Zap,
} from 'lucide-react';
import { MYSTERY_CASES } from '../../../data/techDetectiveData';
import {
  computeDetectiveStats,
  getCaseStatus,
  updateStreakForToday,
} from '../../../utils/techDetectiveStorage';
import TechDetectiveDashboard from './TechDetectiveDashboard';
import MysteryCases from './MysteryCases';
import InvestigationReport from './InvestigationReport';
import EvidenceBoard from './EvidenceBoard';
import SolutionSubmission from './SolutionSubmission';
import InvestigationResults from './InvestigationResults';
import DetectiveAchievements from './DetectiveAchievements';
import './TechDetective.css';

export default function TechDetectivePage({
  student,
  tdState,
  onUpdateTdState,
  onNotify,
}) {
  // Views: 'dashboard' | 'cases' | 'report' | 'evidence' | 'solution' | 'results' | 'achievements'
  const [view, setView] = useState('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState('case-001');
  const [latestResult, setLatestResult] = useState(null);

  // Mystery Cases filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const stats = useMemo(() => computeDetectiveStats(tdState, MYSTERY_CASES), [tdState]);

  const activeCase = useMemo(
    () => MYSTERY_CASES.find((c) => c.id === selectedCaseId) || MYSTERY_CASES[0],
    [selectedCaseId]
  );

  function touchRecentCase(prev, caseId) {
    const rest = (prev.recentCaseIds || []).filter((id) => id !== caseId);
    return [caseId, ...rest].slice(0, 8);
  }

  function handleOpenCaseReport(caseId) {
    setSelectedCaseId(caseId);
    onUpdateTdState((prev) => ({
      ...updateStreakForToday(prev),
      recentCaseIds: touchRecentCase(prev, caseId),
    }));
    setView('report');
  }

  function handleBeginInvestigation(caseId) {
    const targetId = caseId || activeCase.id;
    setSelectedCaseId(targetId);
    onUpdateTdState((prev) => {
      const next = updateStreakForToday(prev);
      const existing = next.activeCases?.[targetId];
      return {
        ...next,
        recentCaseIds: touchRecentCase(next, targetId),
        activeCases: {
          ...next.activeCases,
          [targetId]: existing || {
            startedAt: Date.now(),
            investigatedClueIds: [],
            attempts: 0,
            lastUpdatedAt: Date.now(),
          },
        },
      };
    });
    setView('evidence');
  }

  function handleOpenEvidenceBoard(caseId) {
    handleBeginInvestigation(caseId);
  }

  function handleToggleClueInvestigated(clueId) {
    onUpdateTdState((prev) => {
      const next = updateStreakForToday(prev);
      const curr = next.activeCases?.[activeCase.id] || {
        startedAt: Date.now(),
        investigatedClueIds: [],
        attempts: 0,
      };
      const list = curr.investigatedClueIds || [];
      const exists = list.includes(clueId);
      const updatedList = exists
        ? list.filter((id) => id !== clueId)
        : [...list, clueId];

      return {
        ...next,
        activeCases: {
          ...next.activeCases,
          [activeCase.id]: {
            ...curr,
            investigatedClueIds: updatedList,
            lastUpdatedAt: Date.now(),
          },
        },
      };
    });
  }

  function handleSubmitSolution({ selectedOptionIndex, explanation, recommendedSolution }) {
    const isCorrect = selectedOptionIndex === activeCase.correctOptionIndex;
    const activeRecord = tdState.activeCases?.[activeCase.id] || {
      startedAt: Date.now(),
      investigatedClueIds: [],
      attempts: 0,
    };
    const attempts = (activeRecord.attempts || 0) + 1;
    const timeTakenSec = Math.max(
      12,
      Math.round((Date.now() - (activeRecord.startedAt || Date.now())) / 1000)
    );
    const accuracy = isCorrect ? Math.max(50, 100 - (attempts - 1) * 15) : 0;
    const xpEarned = isCorrect
      ? Math.max(Math.round(activeCase.xpReward * 0.6), activeCase.xpReward - (attempts - 1) * 20)
      : 0;

    const resultPayload = {
      isCorrect,
      selectedOptionIndex,
      explanation,
      recommendedSolution,
      attempts,
      timeTakenSec,
      accuracy,
      xpEarned,
      investigatedCount: (activeRecord.investigatedClueIds || []).length,
      completedAt: new Date().toISOString(),
    };

    onUpdateTdState((prev) => {
      const next = updateStreakForToday(prev);
      const updatedActive = {
        ...next.activeCases,
        [activeCase.id]: {
          ...activeRecord,
          attempts,
          draftOptionIndex: selectedOptionIndex,
          draftExplanation: explanation,
          draftSolution: recommendedSolution,
          lastUpdatedAt: Date.now(),
        },
      };

      const updatedCompleted = isCorrect
        ? {
            ...next.completedCases,
            [activeCase.id]: resultPayload,
          }
        : next.completedCases;

      return {
        ...next,
        recentCaseIds: touchRecentCase(next, activeCase.id),
        activeCases: updatedActive,
        completedCases: updatedCompleted,
      };
    });

    setLatestResult(resultPayload);
    setView('results');

    if (isCorrect) {
      onNotify?.(`${activeCase.caseNumber} solved! +${xpEarned} XP earned.`);
    } else {
      onNotify?.('Incorrect hypothesis. Review the Evidence Board and try again!');
    }
  }

  function handleOpenSavedResults(caseId) {
    const saved = tdState.completedCases?.[caseId];
    if (saved) {
      setSelectedCaseId(caseId);
      setLatestResult(saved);
      setView('results');
    } else {
      handleOpenCaseReport(caseId);
    }
  }

  const currentCaseIndex = MYSTERY_CASES.findIndex((c) => c.id === activeCase.id);
  const nextUnlockedCase = MYSTERY_CASES.slice(currentCaseIndex + 1).find(
    (c) => getCaseStatus(c, tdState, stats) !== 'locked'
  );

  const activeCaseData = tdState.activeCases?.[activeCase.id] || {};
  const activeCaseStatus = getCaseStatus(activeCase, tdState, stats);

  return (
    <div className="td-shell">
      {/* Top TechDetective Command Bar */}
      <header className="td-topbar">
        <div className="td-brand">
          <div className="td-brand-icon">
            <ScanSearch size={22} />
          </div>
          <div>
            <div className="td-brand-title">TECHDETECTIVE</div>
            <div className="td-brand-tag">Investigate. Discover. Solve.</div>
          </div>
        </div>

        <nav className="td-nav-tabs" aria-label="TechDetective Sections">
          <button
            type="button"
            className={`td-nav-tab ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            <LayoutDashboard size={15} /> Investigation Hub
          </button>
          <button
            type="button"
            className={`td-nav-tab ${
              view === 'cases' || view === 'report' || view === 'evidence' || view === 'solution' || view === 'results'
                ? 'active'
                : ''
            }`}
            onClick={() => setView('cases')}
          >
            <FolderSearch size={15} /> Mystery Cases
          </button>
          <button
            type="button"
            className={`td-nav-tab ${view === 'achievements' ? 'active' : ''}`}
            onClick={() => setView('achievements')}
          >
            <Award size={15} /> Ranks &amp; Rewards
          </button>
        </nav>

        <div className="td-xp-pill">
          <Zap size={14} color="#fcd34d" />
          <span>{stats.totalXp} XP</span>
          <span style={{ opacity: 0.5 }}>•</span>
          <span>{stats.currentRank.name}</span>
        </div>
      </header>

      {/* Active Screen */}
      {view === 'dashboard' && (
        <TechDetectiveDashboard
          student={student}
          state={tdState}
          stats={stats}
          onOpenCaseReport={handleOpenCaseReport}
          onOpenEvidenceBoard={handleOpenEvidenceBoard}
          onBrowseCategory={(catId) => {
            setCategoryFilter(catId);
            setDifficultyFilter('all');
            setStatusFilter('all');
            setView('cases');
          }}
          onBrowseDifficulty={(diff) => {
            setDifficultyFilter(diff);
            setCategoryFilter('all');
            setStatusFilter('all');
            setView('cases');
          }}
          onOpenCasesCatalogue={() => {
            setCategoryFilter('all');
            setDifficultyFilter('all');
            setStatusFilter('all');
            setView('cases');
          }}
          onOpenAchievements={() => setView('achievements')}
        />
      )}

      {view === 'cases' && (
        <MysteryCases
          state={tdState}
          stats={stats}
          searchQuery={searchQuery}
          categoryFilter={categoryFilter}
          difficultyFilter={difficultyFilter}
          statusFilter={statusFilter}
          onSearchChange={setSearchQuery}
          onCategoryChange={setCategoryFilter}
          onDifficultyChange={setDifficultyFilter}
          onStatusChange={setStatusFilter}
          onOpenCaseReport={handleOpenCaseReport}
          onOpenEvidenceBoard={handleOpenEvidenceBoard}
          onOpenResults={handleOpenSavedResults}
        />
      )}

      {view === 'report' && (
        <InvestigationReport
          caseItem={activeCase}
          status={activeCaseStatus}
          investigatedCount={(activeCaseData.investigatedClueIds || []).length}
          onBack={() => setView('cases')}
          onBeginInvestigation={() => handleBeginInvestigation(activeCase.id)}
        />
      )}

      {view === 'evidence' && (
        <EvidenceBoard
          caseItem={activeCase}
          investigatedClueIds={activeCaseData.investigatedClueIds || []}
          onToggleClueInvestigated={handleToggleClueInvestigated}
          onBackToReport={() => setView('report')}
          onProceedToSolution={() => setView('solution')}
        />
      )}

      {view === 'solution' && (
        <SolutionSubmission
          caseItem={activeCase}
          investigatedClueIds={activeCaseData.investigatedClueIds || []}
          initialOptionIndex={activeCaseData.draftOptionIndex}
          initialExplanation={activeCaseData.draftExplanation}
          initialSolution={activeCaseData.draftSolution}
          onBackToBoard={() => setView('evidence')}
          onSubmitSolution={handleSubmitSolution}
        />
      )}

      {view === 'results' && (
        <InvestigationResults
          caseItem={activeCase}
          result={latestResult || tdState.completedCases?.[activeCase.id]}
          onRetry={() => setView('evidence')}
          onBackToCases={() => setView('cases')}
          hasNextCase={Boolean(nextUnlockedCase)}
          onNextCase={() => nextUnlockedCase && handleOpenCaseReport(nextUnlockedCase.id)}
        />
      )}

      {view === 'achievements' && (
        <DetectiveAchievements
          state={tdState}
          stats={stats}
          onBackToDashboard={() => setView('dashboard')}
          onOpenResults={handleOpenSavedResults}
        />
      )}
    </div>
  );
}
