import React from 'react';
import { User } from 'lucide-react';
import './ProfileBanner.css';

export default function ProfileBanner({ student, onViewProfile }) {
  return (
    <section className="profile-banner-card np-card" aria-label="Student Profile Banner">
      <div className="profile-banner-art" aria-hidden="true">
        <div className="banner-wave-1" />
        <div className="banner-wave-2" />
        <div className="banner-pillar" />
      </div>

      <div className="profile-banner-body">
        <div className="profile-identity-group">
          <div className="profile-avatar-ring">
            <div className="profile-avatar-inner">
              <User size={44} strokeWidth={1.5} />
            </div>
          </div>

          <div className="profile-details">
            <h2 className="profile-name">{student.name}</h2>
            <p className="profile-email">{student.email}</p>

            <div className="profile-meta-row">
              <span>
                Register Number : <strong>{student.registerNumber}</strong>
              </span>
              <span className="meta-sep">|</span>
              <span>
                Degree : <strong>{student.degree}</strong>
              </span>
              <span className="meta-sep">|</span>
              <span>
                Batch : <strong>{student.batch}</strong>
              </span>
              <span className="meta-sep">|</span>
              <span>
                College : <strong>{student.college}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="profile-banner-actions">
          <button type="button" className="np-btn-outline" onClick={onViewProfile}>
            <User size={14} />
            <span>View Profile</span>
          </button>
        </div>
      </div>
    </section>
  );
}
