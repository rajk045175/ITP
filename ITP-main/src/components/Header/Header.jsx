import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Award,
  ChevronDown,
  Menu,
  User,
  LogOut,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { getYearStageMeta } from '../../config/yearConfig';
import './Header.css';

export default function Header({
  student,
  userRole = 'student',
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onOpenMobileMenu,
  onOpenProfileModal,
  onOpenYearSelector,
  onOpenCertificates,
  certificatesCount = 0,
  onLogout,
  onNotify,
}) {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    function handleOutsideClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="np-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="header-search">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search courses, activities, or drives"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="header-right">
        {userRole !== 'student' && (
          <span
            className="header-stage-pill"
            style={{
              background:
                userRole === 'super_admin'
                  ? '#fef2f2'
                  : userRole === 'console_manager'
                  ? '#eef2ff'
                  : '#eff6ff',
              color:
                userRole === 'super_admin'
                  ? '#b91c1c'
                  : userRole === 'console_manager'
                  ? '#4338ca'
                  : '#1d4ed8',
              borderColor: '#cbd5e1',
            }}
          >
            <span>
              {userRole === 'super_admin'
                ? 'ITP • Super Admin'
                : userRole === 'console_manager'
                ? 'ITP • Console Manager'
                : `ITP • ${userRole.replace('_', ' ').toUpperCase()}`}
            </span>
          </span>
        )}
        {userRole === 'student' && (() => {
          const meta = getYearStageMeta(student?.academicYear);
          return (
            <button
              type="button"
              className="header-stage-pill"
              style={{ background: meta.accentBg, color: meta.accentColor, borderColor: `${meta.accentColor}33` }}
              onClick={() => onOpenYearSelector?.()}
              title="Academic Year & Stage — click to update"
            >
              <GraduationCap size={14} />
              <span>{meta.badgeText}</span>
            </button>
          );
        })()}
        <div className="header-dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="header-icon-btn"
            onClick={() => setShowNotifMenu((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>

          {showNotifMenu && (
            <div className="header-dropdown notif-dropdown">
              <div className="dropdown-head">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button type="button" onClick={onMarkAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              <div className="dropdown-list">
                {notifications.map((item) => (
                  <div key={item.id} className={`notif-item ${item.unread ? 'unread' : ''}`}>
                    <CheckCircle2 size={15} className="notif-item-icon" />
                    <div>
                      <p className="notif-title">{item.title}</p>
                      <span className="notif-time">{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="header-icon-btn"
          onClick={() => onOpenCertificates?.()}
          aria-label="My Certificates"
          title="My Certificates"
        >
          <Award size={18} />
          {certificatesCount > 0 && (
            <span className="notif-badge">{certificatesCount}</span>
          )}
        </button>

        <div className="header-dropdown-wrap" ref={userRef}>
          <button
            type="button"
            className="user-menu-trigger"
            onClick={() => setShowUserMenu((prev) => !prev)}
          >
            <span className="user-avatar-sm">
              <User size={14} />
            </span>
            <span className="user-short-name">{student.shortName}</span>
            <ChevronDown size={14} className="chevron-icon" />
          </button>

          {showUserMenu && (
            <div className="header-dropdown user-dropdown">
              <div className="user-dropdown-header">
                <strong>{student.name}</strong>
                <span>{student.email}</span>
              </div>
              <button
                type="button"
                className="dropdown-action"
                onClick={() => {
                  setShowUserMenu(false);
                  onOpenProfileModal();
                }}
              >
                <User size={15} />
                <span>View Profile &amp; Portfolio</span>
              </button>
              {userRole === 'student' && onOpenYearSelector && (
                <button
                  type="button"
                  className="dropdown-action"
                  onClick={() => {
                    setShowUserMenu(false);
                    onOpenYearSelector();
                  }}
                >
                  <GraduationCap size={15} />
                  <span>Academic Year ({student?.yearLabel || 'Select'})</span>
                </button>
              )}
              <div className="dropdown-divider" />
              <button
                type="button"
                className="dropdown-action danger"
                onClick={() => {
                  setShowUserMenu(false);
                  if (onLogout) {
                    onLogout();
                  } else {
                    onNotify('Demo session active — sign out disabled.');
                  }
                }}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
