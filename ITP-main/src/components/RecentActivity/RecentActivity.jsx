import React from 'react';
import { History, Code2, BookOpen, FlaskConical, FileCheck2 } from 'lucide-react';
import './RecentActivity.css';

const ACTIVITY_ICONS = {
  coding: { Icon: Code2, bg: '#eff6ff', color: '#2563eb' },
  course: { Icon: BookOpen, bg: '#f3e8ff', color: '#7c3aed' },
  lab: { Icon: FlaskConical, bg: '#fef3c7', color: '#d97706' },
  test: { Icon: FileCheck2, bg: '#dcfce7', color: '#16a34a' },
};

export default function RecentActivity({ activities }) {
  return (
    <section className="np-card recent-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <History size={18} />
          </span>
          <h3 className="np-card-title">Recent Activity</h3>
        </div>
      </div>

      <div className="recent-list">
        {activities.map((act) => {
          const cfg = ACTIVITY_ICONS[act.type] || ACTIVITY_ICONS.coding;
          const Icon = cfg.Icon;
          return (
            <div key={act.id} className="recent-item">
              <div
                className="recent-icon"
                style={{ backgroundColor: cfg.bg, color: cfg.color }}
              >
                <Icon size={15} />
              </div>

              <div className="recent-info">
                <p className="recent-title">{act.title}</p>
                <span className="recent-sub">
                  {act.category} • {act.time}
                </span>
              </div>

              <span className="recent-meta-badge">{act.meta}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
