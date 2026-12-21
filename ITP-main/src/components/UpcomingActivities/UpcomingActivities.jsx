import React from 'react';
import {
  CalendarDays,
  FlaskConical,
  FileCode2,
  FileText,
  ChevronRight,
} from 'lucide-react';
import './UpcomingActivities.css';

const TYPE_ICONS = {
  lab: FlaskConical,
  test: FileCode2,
  submission: FileText,
};

export default function UpcomingActivities({ activities, onSelectActivity, onViewAll }) {
  return (
    <section className="np-card upcoming-card">
      <div className="np-card-header">
        <div className="np-card-title-group">
          <span className="np-card-icon">
            <CalendarDays size={18} />
          </span>
          <h3 className="np-card-title">Upcoming Activities</h3>
        </div>
        <button type="button" className="np-view-all" onClick={onViewAll}>
          View All
        </button>
      </div>

      <div className="upcoming-list">
        {activities.length === 0 ? (
          <div className="upcoming-empty">No upcoming activities found.</div>
        ) : (
          activities.map((item) => {
            const Icon = TYPE_ICONS[item.type] || FileText;
            return (
              <button
                key={item.id}
                type="button"
                className="upcoming-item"
                onClick={() => onSelectActivity(item)}
              >
                <div
                  className="upcoming-icon-box"
                  style={{ backgroundColor: item.badgeColor, color: item.iconColor }}
                >
                  <Icon size={16} />
                </div>

                <div className="upcoming-details">
                  <span className="upcoming-title">{item.title}</span>
                  <span className="upcoming-time">{item.dateTime}</span>
                </div>

                <ChevronRight size={16} className="upcoming-chevron" />
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
