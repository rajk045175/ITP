import React from 'react';
import {
  LayoutGrid,
  BookOpen,
  FlaskConical,
  FileCheck2,
  Code2,
  BarChart3,
  Briefcase,
  GraduationCap,
  Building2,
} from 'lucide-react';
import './QuickAccess.css';

const ICON_MAP = {
  BookOpen,
  FlaskConical,
  FileCheck2,
  Code2,
  BarChart3,
  Briefcase,
  GraduationCap,
  Building2,
};

export default function QuickAccess({ items, onQuickNavigate }) {
  return (
    <section className="np-card quick-access-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <LayoutGrid size={18} />
          </span>
          <h3 className="np-card-title">Quick Access</h3>
        </div>
      </div>

      <div className="quick-access-grid">
        {items.map((item) => {
          const Icon = ICON_MAP[item.icon] || BookOpen;
          return (
            <button
              key={item.id}
              type="button"
              className="quick-tile"
              onClick={() => onQuickNavigate(item)}
            >
              <span className="quick-tile-icon">
                <Icon size={18} strokeWidth={1.85} />
              </span>
              <span className="quick-tile-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
