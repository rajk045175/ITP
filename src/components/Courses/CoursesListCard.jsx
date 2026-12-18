import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  List,
  LayoutGrid,
  FileText,
  Terminal,
  BarChart2,
  FolderOpen,
} from 'lucide-react';
import './CoursesListCard.css';

const TYPE_ICONS = {
  doc: { Icon: FileText, bg: '#e0e7ff', color: '#2563eb' },
  code: { Icon: Terminal, bg: '#f3e8ff', color: '#7c3aed' },
  chart: { Icon: BarChart2, bg: '#ede9fe', color: '#6d28d9' },
};

export default function CoursesListCard({ courses, globalSearch, onSelectCourse }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [localSearch, setLocalSearch] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [selectedIds, setSelectedIds] = useState([]);

  const categories = ['All Categories', ...new Set(courses.map((c) => c.category))];

  const counts = {
    All: courses.length,
    'In Progress': courses.filter((c) => c.status === 'In Progress').length,
    'Not Started': courses.filter((c) => c.status === 'Not Started').length,
    Completed: courses.filter((c) => c.status === 'Completed').length,
  };

  const combinedQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = courses.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesCat = categoryFilter === 'All Categories' || c.category === categoryFilter;
    const matchesQuery =
      !combinedQuery ||
      c.name.toLowerCase().includes(combinedQuery) ||
      c.category.toLowerCase().includes(combinedQuery);
    return matchesStatus && matchesCat && matchesQuery;
  });

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((c) => selectedIds.includes(c.id));

  function toggleSelectAll() {
    if (allVisibleSelected) {
      const visibleSet = new Set(filtered.map((c) => c.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filtered.map((c) => c.id)]);
      setSelectedIds(Array.from(merged));
    }
  }

  function toggleSelectOne(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section className="np-card courses-list-card">
      <div className="courses-card-toolbar">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <BookOpen size={18} />
          </span>
          <h3 className="np-card-title">Courses ({courses.length})</h3>
          {selectedIds.length > 0 && (
            <span className="selected-count-pill">{selectedIds.length} selected</span>
          )}
        </div>

        <div className="courses-toolbar-right">
          <div className="courses-status-pills">
            {['All', 'In Progress', 'Not Started', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                className={`crs-pill ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st} ({counts[st]})
              </button>
            ))}
          </div>

          <div className="courses-search-controls">
            <div className="crs-inline-search">
              <Search size={13} />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search in courses..."
                aria-label="Search in courses"
              />
            </div>

            <select
              className="crs-cat-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter courses by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="view-toggle-group" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List View"
                aria-label="List View"
              >
                <List size={15} />
              </button>
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
                aria-label="Grid View"
              >
                <LayoutGrid size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="crs-empty-state">
          <FolderOpen size={30} strokeWidth={1.5} />
          <p>No courses match your current filters</p>
          <button
            type="button"
            className="np-btn-outline"
            onClick={() => {
              setStatusFilter('All');
              setCategoryFilter('All Categories');
              setLocalSearch('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="crs-table-wrap">
          <table className="crs-table">
            <thead>
              <tr>
                <th className="col-check">
                  <label className="crs-select-all">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                    />
                    <span>Select All</span>
                  </label>
                </th>
                <th>Course Name</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Last Accessed</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((course) => {
                const iconCfg = TYPE_ICONS[course.typeIcon] || TYPE_ICONS.doc;
                const Icon = iconCfg.Icon;
                const isChecked = selectedIds.includes(course.id);
                const statusSlug = course.status.toLowerCase().replace(/\s+/g, '-');

                return (
                  <tr
                    key={course.id}
                    className={isChecked ? 'row-selected' : ''}
                    onClick={() => onSelectCourse(course)}
                  >
                    <td className="col-check" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelectOne(course.id)}
                        aria-label={`Select ${course.name}`}
                      />
                    </td>
                    <td>
                      <div className="crs-name-cell">
                        <span
                          className="crs-type-icon"
                          style={{ backgroundColor: iconCfg.bg, color: iconCfg.color }}
                        >
                          <Icon size={14} />
                        </span>
                        <span className="crs-name-text" title={course.name}>
                          {course.name}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="crs-progress-cell">
                        <div className="crs-progress-track">
                          <div
                            className="crs-progress-fill"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                        <span className="crs-progress-val">{course.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`crs-status-badge ${statusSlug}`}>{course.status}</span>
                    </td>
                    <td className="crs-last-col">{course.lastAccessed}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="crs-compact-grid">
          {filtered.map((course) => {
            const iconCfg = TYPE_ICONS[course.typeIcon] || TYPE_ICONS.doc;
            const Icon = iconCfg.Icon;
            const statusSlug = course.status.toLowerCase().replace(/\s+/g, '-');
            return (
              <div
                key={course.id}
                className="crs-mini-card"
                onClick={() => onSelectCourse(course)}
              >
                <div className="crs-mini-top">
                  <span
                    className="crs-type-icon"
                    style={{ backgroundColor: iconCfg.bg, color: iconCfg.color }}
                  >
                    <Icon size={14} />
                  </span>
                  <span className={`crs-status-badge ${statusSlug}`}>{course.status}</span>
                </div>
                <h4 className="crs-mini-title" title={course.name}>
                  {course.name}
                </h4>
                <div className="crs-mini-footer">
                  <div className="crs-progress-track">
                    <div
                      className="crs-progress-fill"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                  <span className="crs-progress-val">{course.progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
