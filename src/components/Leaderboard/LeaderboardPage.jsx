import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Crown,
  Medal,
  Award,
  BookOpen,
  FlaskConical,
  Search,
  Calendar,
  Sparkles,
} from 'lucide-react';
import {
  buildRankedLeaderboard,
  SCORING_RULES,
} from '../../data/leaderboardData';
import './LeaderboardPage.css';

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function LeaderboardPage({ globalSearch = '' }) {
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [timeframe, setTimeframe] = useState('All Time');
  const [department, setDepartment] = useState('All Departments');
  const [localSearch, setLocalSearch] = useState('');

  const { allRanked, departmentRanked } = useMemo(
    () => buildRankedLeaderboard({ timeframe, department, academicYear }),
    [timeframe, department, academicYear]
  );

  const currentUser =
    allRanked.find((s) => s.isCurrentUser) || allRanked[0];

  const topThree = departmentRanked.slice(0, 3);
  // Display podium in classic 2nd - 1st - 3rd visual order on desktop
  const podiumOrder =
    topThree.length === 3
      ? [
          { ...topThree[1], place: 2, tier: 'silver', label: '2nd Place' },
          { ...topThree[0], place: 1, tier: 'gold', label: '1st Place' },
          { ...topThree[2], place: 3, tier: 'bronze', label: '3rd Place' },
        ]
      : topThree.map((s, idx) => ({
          ...s,
          place: idx + 1,
          tier: idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze',
          label: `${idx + 1} Place`,
        }));

  const query = (localSearch || globalSearch).trim().toLowerCase();
  const tableRows = departmentRanked.filter(
    (s) =>
      !query ||
      s.name.toLowerCase().includes(query) ||
      s.department.toLowerCase().includes(query) ||
      s.registerNumber.includes(query)
  );

  return (
    <div className="leaderboard-page">
      {/* 1. Leaderboard Header */}
      <div className="lb-header">
        <div>
          <div className="lb-title-row">
            <span className="lb-title-icon">
              <Trophy size={20} />
            </span>
            <h1 className="dashboard-heading">My Leaderboard</h1>
          </div>
          <p className="courses-page-subtitle">
            Track your performance and see where you stand among your peers.
          </p>
        </div>

        <div className="lb-header-filters">
          <div className="date-filter-wrap">
            <Calendar size={14} className="date-filter-icon" />
            <select
              className="contrib-select date-filter-select"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              aria-label="Academic Year"
            >
              <option value="2026-2027">AY 2026–2027</option>
              <option value="2025-2026">AY 2025–2026</option>
            </select>
          </div>

          <div className="lb-timeframe-pills" role="group" aria-label="Timeframe filter">
            {['All Time', 'This Month', 'This Week'].map((tf) => (
              <button
                key={tf}
                type="button"
                className={`crs-pill ${timeframe === tf ? 'active' : ''}`}
                onClick={() => setTimeframe(tf)}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. My Ranking Summary */}
      <section className="lb-my-summary" aria-label="My Ranking Summary">
        <div className="lb-summary-card accent-blue">
          <span className="lb-sum-icon blue">
            <Trophy size={18} />
          </span>
          <div>
            <span className="lb-sum-label">My Current Rank</span>
            <strong className="lb-sum-val">#{currentUser?.rank}</strong>
          </div>
        </div>

        <div className="lb-summary-card">
          <span className="lb-sum-icon amber">
            <Sparkles size={18} />
          </span>
          <div>
            <span className="lb-sum-label">My Total Points</span>
            <strong className="lb-sum-val">
              {currentUser?.totalPoints.toLocaleString()} pts
            </strong>
          </div>
        </div>

        <div className="lb-summary-card">
          <span className="lb-sum-icon indigo">
            <BookOpen size={18} />
          </span>
          <div>
            <span className="lb-sum-label">My Completed Courses</span>
            <strong className="lb-sum-val">{currentUser?.coursesCompleted}</strong>
          </div>
        </div>

        <div className="lb-summary-card">
          <span className="lb-sum-icon teal">
            <FlaskConical size={18} />
          </span>
          <div>
            <span className="lb-sum-label">My Completed Labs</span>
            <strong className="lb-sum-val">{currentUser?.labsCompleted}</strong>
          </div>
        </div>

        <div className="lb-summary-card">
          <span className="lb-sum-icon purple">
            <Award size={18} />
          </span>
          <div>
            <span className="lb-sum-label">My Earned Badges</span>
            <strong className="lb-sum-val">{currentUser?.badges}</strong>
          </div>
        </div>
      </section>

      {/* 3. Top 3 Student Rankings Podium */}
      <section className="np-card lb-podium-section" aria-label="Top 3 Student Rankings">
        <div className="np-card-header">
          <div className="np-card-title-group">
            <span className="np-card-icon">
              <Crown size={18} />
            </span>
            <h2 className="np-card-title">Top Performers</h2>
          </div>

          <span className="lb-scoring-hint">
            Course: {SCORING_RULES.course} pts • Lab: {SCORING_RULES.lab} pts • Test:{' '}
            {SCORING_RULES.test} pts • Badge: {SCORING_RULES.badge} pts
          </span>
        </div>

        <div className="lb-podium-grid">
          {podiumOrder.map((stu) => (
            <div key={stu.id} className={`lb-podium-card tier-${stu.tier}`}>
              <div className="lb-podium-badge">
                {stu.place === 1 ? <Crown size={14} /> : <Medal size={14} />}
                <span>{stu.label}</span>
              </div>

              <div className={`lb-podium-avatar tier-${stu.tier}`}>
                {getInitials(stu.name)}
              </div>

              <h3 className="lb-podium-name">
                {stu.name}
                {stu.isCurrentUser && <span className="lb-you-pill">You</span>}
              </h3>

              <span className="lb-dept-pill">{stu.department}</span>

              <div className="lb-podium-points">
                <strong>{stu.totalPoints.toLocaleString()}</strong>
                <span>Points</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Leaderboard Ranking Table */}
      <section className="np-card lb-table-card" aria-label="Leaderboard Ranking Table">
        <div className="lb-table-toolbar">
          <div className="lb-dept-pills" role="group" aria-label="Department Filter">
            {['All Departments', 'CSE', 'ECE', 'EEE', 'IT'].map((dept) => (
              <button
                key={dept}
                type="button"
                className={`crs-pill ${department === dept ? 'active' : ''}`}
                onClick={() => setDepartment(dept)}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="mc-search-box">
            <Search size={14} />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search student or department..."
              aria-label="Search leaderboard students"
            />
          </div>
        </div>

        <div className="lb-table-scroll">
          <table className="lb-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Department</th>
                <th>Courses Completed</th>
                <th>Labs Completed</th>
                <th>Tests Completed</th>
                <th>Badges</th>
                <th>Total Points</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="lb-empty-row">
                    No students match &ldquo;{localSearch || globalSearch}&rdquo;.{' '}
                    <button
                      type="button"
                      className="np-view-all"
                      onClick={() => {
                        setLocalSearch('');
                        setDepartment('All Departments');
                      }}
                    >
                      Clear search
                    </button>
                  </td>
                </tr>
              ) : (
                tableRows.map((stu) => {
                  const rankNum =
                    department === 'All Departments' ? stu.rank : stu.displayRank;
                  const rankTier =
                    rankNum === 1
                      ? 'gold'
                      : rankNum === 2
                      ? 'silver'
                      : rankNum === 3
                      ? 'bronze'
                      : '';

                  return (
                    <tr
                      key={stu.id}
                      className={stu.isCurrentUser ? 'lb-current-user-row' : ''}
                    >
                      <td>
                        <span className={`lb-rank-badge ${rankTier}`}>
                          #{rankNum}
                        </span>
                      </td>
                      <td>
                        <div className="lb-student-cell">
                          <span className="lb-mini-avatar">{getInitials(stu.name)}</span>
                          <div>
                            <strong className="lb-student-name">
                              {stu.name}
                              {stu.isCurrentUser && (
                                <span className="lb-you-pill">You</span>
                              )}
                            </strong>
                            <span className="lb-reg-no">{stu.registerNumber}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="lb-dept-pill">{stu.department}</span>
                      </td>
                      <td>{stu.coursesCompleted}</td>
                      <td>{stu.labsCompleted}</td>
                      <td>{stu.testsCompleted}</td>
                      <td>{stu.badges}</td>
                      <td className="lb-points-cell">
                        {stu.totalPoints.toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
