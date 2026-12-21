import React, { useState, useEffect } from 'react';
import { Brain, Bug } from 'lucide-react';
import LogicBuilderPage from '../LogicBuilder/LogicBuilderPage';
import BugHunterPage from '../../Shared/BugHunterPage';

export default function LogicDebuggingLabPage({
  initialTab = 'logic',
  academicYear = 1,
  solvedPuzzles = [],
  onSolvePuzzle,
  solvedBugs = [],
  onSolveBug,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="fy-page">
      <div className="fy-card" style={{ padding: '12px 16px' }}>
        <div className="fy-tabs-row" role="tablist" aria-label="Logic and Debugging Lab Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'logic'}
            className={`fy-tab-btn ${activeTab === 'logic' ? 'active' : ''}`}
            onClick={() => setActiveTab('logic')}
          >
            <Brain size={15} /> Logic Builder
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bug'}
            className={`fy-tab-btn ${activeTab === 'bug' ? 'active' : ''}`}
            onClick={() => setActiveTab('bug')}
          >
            <Bug size={15} /> Bug Hunter
          </button>
        </div>
      </div>

      {activeTab === 'logic' ? (
        <LogicBuilderPage
          solvedPuzzles={solvedPuzzles}
          onSolvePuzzle={onSolvePuzzle}
        />
      ) : (
        <BugHunterPage
          academicYear={academicYear}
          solvedBugs={solvedBugs}
          onSolveBug={onSolveBug}
        />
      )}
    </div>
  );
}
