import React from 'react';
import {
  LayoutGrid,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Code2,
  FolderKanban,
  Sparkles,
  Target,
  Building2,
  Trophy,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  Users,
  Bell,
  ShieldCheck,
  Award,
  FileCheck,
  FileText,
  Mic,
  Scale,
  TrendingDown,
  MessageCircleQuestion,
  MessageSquare,
  Brain,
  Share2,
  Radio,
  Bot,
  FileBarChart,
  Shield,
  Layers,
  Crown,
  Sliders,
  X,
} from 'lucide-react';
import ItpLogo from '../Brand/ItpLogo';
import { YEAR_SIDEBAR_NAV, getYearStageMeta } from '../../config/yearConfig';
import './Sidebar.css';

const ICON_MAP = {
  LayoutGrid,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Code2,
  FolderKanban,
  Sparkles,
  Target,
  Building2,
  Trophy,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  Users,
  Bell,
  ShieldCheck,
  Award,
  FileCheck,
  FileText,
  Mic,
  Scale,
  TrendingDown,
  MessageCircleQuestion,
  MessageSquare,
  Brain,
  Share2,
  Radio,
  Bot,
  FileBarChart,
  Shield,
  Layers,
};

const STAFF_NAV_ITEMS = [
  { id: 'Dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'Readiness Score', label: 'Readiness', icon: Target, visKey: 'readinessScore' },
  { id: 'Eligibility Matcher', label: 'Eligibility', icon: Building2, visKey: 'eligibilityMatcher' },
  { id: 'Gamification', label: 'Gamification', icon: Trophy, visKey: 'gamification' },
  { id: 'Company Prep', label: 'Company Prep', icon: Briefcase, visKey: 'companyPrepHub' },
  { id: 'Practice & Track', label: 'Practice & Track', icon: BarChart3, visKey: 'practiceTracker' },
  { id: 'Interview Booking', label: 'Interviews', icon: CalendarCheck },
  { id: 'Alumni Connect', label: 'Alumni Connect', icon: Users },
  { id: 'Skill Gap Analyzer', label: 'Skill Gap', icon: Sparkles },
  { id: 'Notifications & Digest', label: 'Notifications', icon: Bell },
  { id: 'Internship Logbook', label: 'Logbook', icon: BookOpen },
  { id: 'Doubt Forum', label: 'Doubt Forum', icon: MessageCircleQuestion },
  { id: 'Alumni Referrals', label: 'Referrals', icon: Share2 },
  { id: 'Live Drive Tracker', label: 'Live Drives', icon: Radio },
  { id: 'Company CRM', label: 'Company CRM', icon: Building2 },
  { id: 'AI Assistant', label: 'AI Assistant', icon: Bot },
  { id: 'Reports & Exports', label: 'Reports', icon: FileBarChart, staffOnly: true },
  { id: 'Role Hub', label: 'Placement Hub', icon: ShieldCheck, staffOnly: true },
  { id: 'Policy Governance', label: 'Governance', icon: Shield, adminOnly: true },
];

const SUPER_ADMIN_NAV_ITEMS = [
  { id: 'Super Admin Console', label: 'Super Admin', icon: Crown },
  { id: 'Feature Control Center', label: 'Feature Control', icon: Sliders },
  { id: 'Dashboard', label: 'Platform Overview', icon: LayoutGrid },
  { id: 'Role Hub', label: 'Placement Hub', icon: ShieldCheck },
  { id: 'Reports & Exports', label: 'Reports', icon: FileBarChart },
  { id: 'Policy Governance', label: 'Governance', icon: Shield },
  { id: 'Notifications & Digest', label: 'Notifications', icon: Bell },
];

const CONSOLE_MANAGER_NAV_ITEMS = [
  { id: 'Feature Control Center', label: 'Feature Control', icon: Sliders },
  { id: 'Dashboard', label: 'Console Overview', icon: LayoutGrid },
  { id: 'Notifications & Digest', label: 'Notifications', icon: Bell },
];

const STAFF_ROLES = ['faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'hr', 'admin', 'super_admin'];

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  academicYear = 3,
  userRole = 'student',
  featureVisibility = {},
  routeRestrictions = {},
  userPermissions = [],
}) {
  const year = Math.min(4, Math.max(1, Number(academicYear) || 3));
  const isStudent = userRole === 'student';
  const stageMeta = getYearStageMeta(year);

  const studentItems = (YEAR_SIDEBAR_NAV[year] || YEAR_SIDEBAR_NAV[3]).filter(
    (item) =>
      (!item.visKey || featureVisibility[item.visKey] !== false) &&
      !routeRestrictions[item.id]
  );

  const permSet = new Set(userPermissions || []);
  const hasPerm = (key) => userRole === 'super_admin' || permSet.size === 0 || permSet.has(key) || permSet.has('*');

  const nonStudentItems =
    userRole === 'super_admin'
      ? SUPER_ADMIN_NAV_ITEMS
      : userRole === 'console_manager'
      ? CONSOLE_MANAGER_NAV_ITEMS
      : userRole === 'alumni'
      ? [
          { id: 'Alumni Connect', label: 'Mentorship', icon: Users },
          { id: 'Alumni Referrals', label: 'Referrals', icon: Share2 },
          { id: 'Doubt Forum', label: 'Doubt Forum', icon: MessageCircleQuestion },
          { id: 'Notifications & Digest', label: 'Alerts', icon: Bell },
        ].filter((item) => !routeRestrictions[item.id])
      : STAFF_NAV_ITEMS.filter((item) => {
          if (item.visKey && featureVisibility[item.visKey] === false) return false;
          if (routeRestrictions[item.id]) return false;
          if (item.adminOnly && !['admin', 'super_admin'].includes(userRole)) return false;
          if (item.staffOnly && !STAFF_ROLES.includes(userRole)) return false;
          if (userRole === 'admin' && item.id === 'Reports & Exports' && !hasPerm('analytics.view')) return false;
          return true;
        });

  const navItems = isStudent ? studentItems : nonStudentItems;

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside className={`np-sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div className="sidebar-top">
          <button
            type="button"
            className="sidebar-brand-btn"
            title={`ITP — Integrated Training Platform • ${stageMeta.badgeText}`}
            aria-label="ITP Dashboard"
            onClick={() => {
              onSelectNav('Dashboard', '/dashboard');
              onCloseMobile();
            }}
          >
            <ItpLogo />
          </button>
          <button
            className="sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {isStudent && (
          <div className="sidebar-year-pill" title={`${stageMeta.optionLabel}: ${stageMeta.stageTitle}`}>
            <span>Y{year}</span>
            <span className="sidebar-year-pill-full">{stageMeta.shortLabel} • {stageMeta.subtitle}</span>
          </div>
        )}

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = typeof item.icon === 'string' ? ICON_MAP[item.icon] || LayoutGrid : item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectNav(item.id, item.route);
                  onCloseMobile();
                }}
                title={item.label}
              >
                <span className="sidebar-nav-icon">
                  <Icon size={16} strokeWidth={2} />
                </span>
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
