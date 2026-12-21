import React from 'react';
import { X, User, Mail, GraduationCap, Building2, Hash, Award } from 'lucide-react';
import './ProfileModal.css';

export default function ProfileModal({ student, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-head">
          <h3>Student Profile</h3>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="profile-modal-body">
          <div className="modal-avatar-header">
            <div className="modal-avatar-circle">
              <User size={32} />
            </div>
            <div>
              <h4>{student.name}</h4>
              <span>{student.semester} • {student.rank}</span>
            </div>
          </div>

          <div className="modal-info-grid">
            <div className="modal-info-item">
              <Mail size={15} />
              <div>
                <label>Email</label>
                <p>{student.email}</p>
              </div>
            </div>
            <div className="modal-info-item">
              <Hash size={15} />
              <div>
                <label>Register Number</label>
                <p>{student.registerNumber}</p>
              </div>
            </div>
            <div className="modal-info-item">
              <GraduationCap size={15} />
              <div>
                <label>Degree & Batch</label>
                <p>{student.degree} ({student.batch})</p>
              </div>
            </div>
            <div className="modal-info-item">
              <Award size={15} />
              <div>
                <label>Current CGPA</label>
                <p>{student.cgpa}</p>
              </div>
            </div>
            <div className="modal-info-item full">
              <Building2 size={15} />
              <div>
                <label>College</label>
                <p>{student.college}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
