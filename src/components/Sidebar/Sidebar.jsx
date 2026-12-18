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
  X,
} from 'lucide-react';
import craffixLogo from '../../assets/craffixweb-logo.png';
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

const STAFF_ROLES = ['faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'hr', 'admin'];

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  academicYear = 3,
  userRole = 'student',
  featureVisibility = {},
}) {
  const year = Math.min(4, Math.max(1, Number(academicYear) || 3));
  const isStudent = userRole === 'student';
  const stageMeta = getYearStageMeta(year);

  const studentItems = (YEAR_SIDEBAR_NAV[year] || YEAR_SIDEBAR_NAV[3]).filter(
    (item) => !item.visKey || featureVisibility[item.visKey] !== false
  );

  const nonStudentItems =
    userRole === 'alumni'
      ? [
          { id: 'Alumni Connect', label: 'Mentorship', icon: Users },
          { id: 'Alumni Referrals', label: 'Referrals', icon: Share2 },
          { id: 'Doubt Forum', label: 'Doubt Forum', icon: MessageCircleQuestion },
          { id: 'Notifications & Digest', label: 'Alerts', icon: Bell },
        ]
      : STAFF_NAV_ITEMS.filter((item) => {
          if (item.visKey && featureVisibility[item.visKey] === false) return false;
          if (item.adminOnly && userRole !== 'admin') return false;
          if (item.staffOnly && !STAFF_ROLES.includes(userRole)) return false;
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
            title={`NeoPAT • ${stageMeta.badgeText}`}
            aria-label="NeoPAT Dashboard"
            onClick={() => {
              onSelectNav('Dashboard', '/dashboard');
              onCloseMobile();
            }}
          >
            <img src={craffixLogo} alt="NeoPAT" className="sidebar-brand-img" />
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
