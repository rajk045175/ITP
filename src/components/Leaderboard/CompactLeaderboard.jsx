import React, { useMemo } from 'react';
import { Trophy, Crown, Medal, Award, ArrowRight } from 'lucide-react';
import { buildRankedLeaderboard } from '../../data/leaderboardData';
import './CompactLeaderboard.css';

export default function CompactLeaderboard({ onViewFullLeaderboard }) {
  const { allRanked } = useMemo(
    () =>
      buildRankedLeaderboard({
        timeframe: 'All Time',
        department: 'All Departments',
        academicYear: '2026-2027',
      }),
    []
  );

  const topThree = allRanked.slice(0, 3);
  const nextPreview = allRanked.slice(3, 6);

  return (
    <section className="np-card compact-lb-card" aria-label="Leaderboard Preview">
      <div className="compact-lb-head">
        <div className="compact-lb-title-group">
          <span className="compact-lb-icon">
            <Trophy size={17} />
          </span>
          <div>
            <h3 className="compact-lb-title">Leaderboard</h3>
            <p className="compact-lb-sub">Top performers across departments (All Time)</p>
          </div>
        </div>

        <button
          type="button"
          className="compact-lb-view-all"
          onClick={onViewFullLeaderboard}
        >
          <span>View Full Leaderboard</span>
          <ArrowRight size={14} />
        </button>
      </div>

      <div className="compact-lb-body">
        {/* Top 3 Performers */}
        <div className="compact-lb-podium">
          {topThree.map((stu, idx) => {
            const rankNum = idx + 1;
            const tier = rankNum === 1 ? 'gold' : rankNum === 2 ? 'silver' : 'bronze';
            const RankIcon = rankNum === 1 ? Crown : rankNum === 2 ? Medal : Award;
            return (
              <div key={stu.id} className={`compact-podium-item ${tier}`}>
                <div className="compact-podium-rank">
                  <RankIcon size={14} />
                  <span>#{rankNum}</span>
                </div>
                <div className="compact-podium-info">
                  <strong className="compact-podium-name">{stu.name}</strong>
                  <span className="compact-podium-dept">{stu.department}</span>
                </div>
                <div className="compact-podium-pts">
                  <strong>{stu.points}</strong>
                  <span>pts</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Ranking Preview of Other Students */}
        <div className="compact-lb-list">
          {nextPreview.map((stu, idx) => {
            const rankNum = stu.rank || idx + 4;
            return (
              <div
                key={stu.id}
                className={`compact-lb-row ${stu.isCurrentUser ? 'is-user' : ''}`}
              >
                <span className="compact-row-rank">#{rankNum}</span>
                <span className="compact-row-name">
                  {stu.name}
                  {stu.isCurrentUser && <em className="compact-you-tag">You</em>}
                </span>
                <span className="compact-row-dept">{stu.department}</span>
                <span className="compact-row-pts">{stu.points} pts</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
