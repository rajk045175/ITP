import React, { useState } from 'react';
import { PlayCircle, Blocks } from 'lucide-react';
import CodeInMotionPage from '../Interactive/CodeInMotionPage';
import CodeBuilderPage from '../Interactive/CodeBuilderPage';

export default function InteractiveCodingLabPage({
  progress,
  onCompleteSnippet,
  onCompleteBuilder,
}) {
  const [activeTab, setActiveTab] = useState('motion');

  return (
    <div className="fy-page">
      <div className="fy-card" style={{ padding: '12px 16px' }}>
        <div className="fy-tabs-row" role="tablist" aria-label="Interactive Coding Lab Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'motion'}
            className={`fy-tab-btn ${activeTab === 'motion' ? 'active' : ''}`}
            onClick={() => setActiveTab('motion')}
          >
            <PlayCircle size={15} /> Code in Motion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'builder'}
            className={`fy-tab-btn ${activeTab === 'builder' ? 'active' : ''}`}
            onClick={() => setActiveTab('builder')}
          >
            <Blocks size={15} /> Drag-and-Drop Code Builder
          </button>
        </div>
      </div>

      {activeTab === 'motion' ? (
        <CodeInMotionPage
          progress={progress}
          onCompleteSnippet={onCompleteSnippet}
        />
      ) : (
        <CodeBuilderPage
          progress={progress}
          onCompleteChallenge={onCompleteBuilder}
        />
      )}
    </div>
  );
}
