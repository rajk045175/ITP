import React, { useState, useRef, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import ProfileBanner from './components/ProfileBanner/ProfileBanner';
import ContinueLearning from './components/ContinueLearning/ContinueLearning';
import UpcomingActivities from './components/UpcomingActivities/UpcomingActivities';
import QuickAccess from './components/QuickAccess/QuickAccess';
import ProgressOverview from './components/ProgressOverview/ProgressOverview';
import AssessmentRow from './components/AssessmentRow/AssessmentRow';
import PerformanceCards from './components/PerformanceCards/PerformanceCards';
import ContributionsHeatmap from './components/ContributionsHeatmap/ContributionsHeatmap';
import RecentActivity from './components/RecentActivity/RecentActivity';
import CoursesPage from './components/Courses/CoursesPage';
import DrivesTab from './components/DashboardTabs/DrivesTab';
import DriveDetailsPage from './components/Drives/DriveDetailsPage';
import MyCoursesPage from './components/Courses/MyCoursesPage';
import CourseDetailsPage from './components/Courses/CourseDetailsPage';
import MyLabsPage from './components/Labs/MyLabsPage';
import LabDetailsPage from './components/Labs/LabDetailsPage';
import MyTestsPage from './components/Tests/MyTestsPage';
import TestDetailsPage from './components/Tests/TestDetailsPage';
import OpenIdePage from './components/OpenIDE/OpenIdePage';
import LeaderboardPage from './components/Leaderboard/LeaderboardPage';
import StudentProfilePage from './components/Profile/StudentProfilePage';
import ProfessionalCoursesPage from './components/ProfessionalCourses/ProfessionalCoursesPage';
import ProfessionalCourseDetailsPage from './components/ProfessionalCourses/ProfessionalCourseDetailsPage';
import CourseEnrollmentPage from './components/ProfessionalCourses/CourseEnrollmentPage';
import InternshipsPage from './components/Internships/InternshipsPage';
import InternshipDetailsPage from './components/Internships/InternshipDetailsPage';
import InternshipApplicationPage from './components/Internships/InternshipApplicationPage';
import MyCertificatesPage from './components/Certificates/MyCertificatesPage';
import ProfileModal from './components/ProfileModal/ProfileModal';
import LoginPage from './components/Login/LoginPage';
import WelcomeBoard from './components/WelcomeBoard/WelcomeBoard';
import CoursesHubPage from './components/Courses/CoursesHubPage';
import CompactLeaderboard from './components/Leaderboard/CompactLeaderboard';
import CodeAdventurePage from './components/FirstYear/CodeAdventure/CodeAdventurePage';
import PredictOutputPage from './components/FirstYear/Interactive/PredictOutputPage';
import ProjectStudioPage from './components/FirstYear/ProjectStudio/ProjectStudioPage';
import InteractiveCodingLabPage from './components/FirstYear/Labs/InteractiveCodingLabPage';
import LogicDebuggingLabPage from './components/FirstYear/Labs/LogicDebuggingLabPage';
import DigitalLogicLabPage from './components/FirstYear/Labs/DigitalLogicLabPage';
import FirstYearHighlights from './components/FirstYear/Dashboard/FirstYearHighlights';
import ActivityProfileCard from './components/FirstYear/Dashboard/ActivityProfileCard';
import CodeXLabPage from './components/SecondYear/CodeXLab/CodeXLabPage';
import ThirdYearCodeXLabPage from './components/ThirdYear/CodeXLab/ThirdYearCodeXLabPage';
import CareerStudioPage from './components/ThirdYear/CareerStudioPage';
import TechDetectivePage from './components/FourthYear/TechDetective/TechDetectivePage';
import {
  resolveStudentByEmail,
  getPortalConfig,
} from './data/studentProfiles';
import {
  loadFirstYearProgress,
  saveFirstYearProgress,
  computeFirstYearRewards,
  appendActivityEvent,
} from './utils/firstYearProgress';
import {
  loadCodexProgress,
  saveCodexProgress,
  computeCodexSummary,
} from './utils/codexLabProgress';
import { computeActivityProfile } from './utils/activityProfile';
import {
  STUDENT_PROFILE,
  CONTINUE_LEARNING,
  UPCOMING_ACTIVITIES,
  QUICK_ACCESS_ITEMS,
  PROGRESS_OVERVIEW,
  NEO_PAT_DATA,
  NEO_COLAB_DATA,
  SOLVED_QUESTIONS,
  PERFORMANCE_CARDS,
  CONTRIBUTION_DATA,
  RECENT_ACTIVITIES,
  PLACEMENT_DRIVES,
  NOTIFICATIONS,
} from './data/dashboardData';
import {
  MY_COURSES_CATALOG,
  COURSES_BADGES_SUMMARY,
} from './data/myCoursesData';
import {
  MY_LABS_CATALOG,
  computeLabsBadgesSummary,
} from './data/labsData';
import {
  MY_TESTS_CATALOG,
  computeTestsBadgesSummary,
} from './data/testsData';
import { STUDENT_CERTIFICATES } from './data/certificatesData';
import { PROFESSIONAL_COURSES, loadProCoursesEnrollment, saveProCoursesEnrollment, formatShortDate } from './data/professionalCoursesData';
import { loadStudentPortfolio, saveStudentPortfolio } from './data/portfolioData';
import { SAMPLE_INTERNSHIPS, loadInternshipApplications, saveInternshipApplications } from './data/internshipsData';
import { loadCareerStudioState, saveCareerStudioState } from './data/careerStudioData';
import { loadThirdYearCodexProgress, saveThirdYearCodexProgress, computeThirdYearCodexSummary } from './data/thirdYearCodexData';
import { loadTechDetectiveState, saveTechDetectiveState } from './utils/techDetectiveStorage';
import { ROLE_ACCOUNTS } from './data/placementSystemData';
import {
  loadCentralState,
  saveCentralState,
  resetCentralState,
  generateSmartAlerts,
} from './services/placementCentralService';
import PlacementReadinessPage from './features/placement-readiness/PlacementReadinessPage';
import EligibilityMatcherPage from './features/eligibility-matcher/EligibilityMatcherPage';
import GamificationPage from './features/gamification/GamificationPage';
import {
  applyXpEventToStudent,
  buildDailyQuests,
  STREAK_MILESTONES,
  getTodayIso,
} from './services/xpUniverseService';
import PersonalizedRoadmapPage from './features/personalized-roadmap/PersonalizedRoadmapPage';
import RoadmapMilestonePage from './features/personalized-roadmap/RoadmapMilestonePage';
import RoadmapLearnPage from './features/personalized-roadmap/RoadmapLearnPage';
import { RoadmapPracticeListPage, RoadmapPracticeActivityPage } from './features/personalized-roadmap/RoadmapPracticePages';
import RoadmapAssessPage from './features/personalized-roadmap/RoadmapAssessPage';
import RoadmapAnalysePage from './features/personalized-roadmap/RoadmapAnalysePage';
import RoadmapAnalyticsPage from './features/personalized-roadmap/RoadmapAnalyticsPage';
import { getRoadmapAssessmentById, getRoadmapPracticeExam } from './data/roadmapExamAdapter';
import { getAdvancedRoadmapState } from './services/placementCentralService';
import CompanyPrepHubPage from './features/company-preparation/CompanyPrepHubPage';
import AvailableTestsPage from './features/company-preparation/exam/AvailableTestsPage';
import TestInstructions from './features/company-preparation/exam/TestInstructions';
import SystemCheck from './features/company-preparation/exam/SystemCheck';
import CompanyExamPage from './features/company-preparation/exam/CompanyExamPage';
import SubmitConfirmationPage from './features/company-preparation/exam/SubmitConfirmationPage';
import TestResult from './features/company-preparation/exam/TestResult';
import QuestionReviewPage from './features/company-preparation/exam/QuestionReviewPage';
import CompanyPracticeTestPage from './features/company-preparation/exam/CompanyPracticeTestPage';
import { getTestById, getCompanyPracticeTest } from './data/companyTestsData';
import { getTestResult, clearExamSessionForRetake } from './utils/companyExamStorage';
import PracticeTrackerPage from './features/practice-tracker/PracticeTrackerPage';
import CodingPracticePage from './features/practice-tracker/CodingPracticePage';
import { getPracticeTestById } from './data/practiceTestsData';
import RolePortalOverview from './features/portals/RolePortalOverview';
import StudentPlacementWidget from './features/portals/StudentPlacementWidget';
import { api, getAuthToken, clearAuthToken } from './services/api';
// Raj's integrated modules
import InterviewBookingPage from './components/Interviews/InterviewBookingPage';
import AlumniConnectPage from './components/Alumni/AlumniConnectPage';
import SkillGapAnalyzerPage from './components/SkillGap/SkillGapAnalyzerPage';
import NotificationsDigestPage from './components/Notifications/NotificationsDigestPage';
import RolePortalPage from './components/RoleHub/RolePortalPage';
// Tharun's integrated modules
import ProjectShowcase from './features/ProjectShowcase/ProjectShowcase';
import CertificateVault from './features/CertificateVault/CertificateVault';
import ResumeATS from './features/ResumeATS/ResumeATS';
import GDPractice from './features/GDPractice/GDPractice';
import OfferComparison from './features/OfferComparison/OfferComparison';
import RejectionInsights from './features/RejectionInsights/RejectionInsights';
// Sriganth's integrated modules
import InternshipLogbookPage from './features/placemate-suite/InternshipLogbookPage';
import DoubtForumPage from './features/placemate-suite/DoubtForumPage';
import AlumniReferralsPage from './features/placemate-suite/AlumniReferralsPage';
import LiveDriveTrackerPage from './features/placemate-suite/LiveDriveTrackerPage';
import CompanyCrmPage from './features/placemate-suite/CompanyCrmPage';
import RejectionFeedbackPage from './features/placemate-suite/RejectionFeedbackPage';
import PlacementChatbotPage from './features/placemate-suite/PlacementChatbotPage';
import ReportsExportsPage from './features/placemate-suite/ReportsExportsPage';
import AdminGovernancePage from './features/placemate-suite/AdminGovernancePage';
import SuperAdminDashboard from './components/SuperAdmin/SuperAdminDashboard';
import ConsoleManagerDashboard from './components/ConsoleManager/ConsoleManagerDashboard';
// Year-wise personalization system & stage modules
import AcademicYearModal from './components/AcademicYearModal/AcademicYearModal';
import YearWiseDashboard from './components/Dashboards/YearWiseDashboard';
import AptitudePracticePage from './features/first-year/AptitudePracticePage';
import CommunicationPracticePage from './features/first-year/CommunicationPracticePage';
import HackathonsCalendarPage from './features/first-year/HackathonsCalendarPage';
import DSAPracticePage from './features/dsa/DSAPracticePage';
import ResumeBuilderPage from './features/resume-builder/ResumeBuilderPage';
import PlacementApplicationsPage from './features/fourth-year/PlacementApplicationsPage';
import PlacementCellDashboardPage from './features/fourth-year/PlacementCellDashboardPage';
import {
  getYearStageMeta,
  isPathAllowedForStudentYear,
  getActiveNavForPath,
} from './config/yearConfig';
import './App.css';

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/dashboard';
  return pathname;
}

const ROUTE_ROLES = {
  '/placement-tools/projects': ['student'],
  '/placement-tools/certificate-vault': ['student'],
  '/placement-tools/resume-ats': ['student'],
  '/placement-tools/gd-practice': ['student'],
  '/placement-tools/offer-comparison': ['student'],
  '/placement-tools/rejection-insights': ['student'],
  '/role-hub': ['faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'hr', 'admin', 'super_admin'],
  '/companies': ['student', 'faculty', 'mentor', 'tutor', 'hod', 'coordinator', 'hr', 'admin', 'super_admin'],
  '/reports': ['faculty', 'mentor', 'hod', 'coordinator', 'hr', 'admin', 'super_admin'],
  '/governance': ['admin', 'super_admin'],
  '/super-admin': ['super_admin'],
  '/console-manager': ['console_manager', 'super_admin'],
};

function isRouteAllowed(path, role) {
  const allowedRoles = ROUTE_ROLES[path];
  return !allowedRoles || allowedRoles.includes(role);
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('neopat_demo_auth') === 'true'
  );
  const [currentPath, setCurrentPath] = useState(() =>
    normalizePath(window.location.pathname)
  );
  const [activeTab, setActiveTab] = useState(() =>
    window.location.pathname === '/dashboard/courses' ? 'Course' : 'Skill'
  );
  const [returnToPath, setReturnToPath] = useState('/courses');
  const [myCoursesFilter, setMyCoursesFilter] = useState({
    search: '',
    sortBy: 'default',
    status: 'All',
  });
  const [labsCatalog, setLabsCatalog] = useState(MY_LABS_CATALOG);
  const [myLabsFilter, setMyLabsFilter] = useState({
    search: '',
    sortBy: 'default',
    status: 'All',
  });
  const [testsCatalog, setTestsCatalog] = useState(MY_TESTS_CATALOG);
  const [myTestsFilter, setMyTestsFilter] = useState({
    search: '',
    sortBy: 'default',
    status: 'All',
  });
  const [drivesCatalog, setDrivesCatalog] = useState(PLACEMENT_DRIVES);
  const [centralState, setCentralState] = useState(() => loadCentralState());
  const [currentRole, setCurrentRole] = useState(
    () => sessionStorage.getItem('neopat_demo_role') || 'student'
  );
  const [roleUser, setRoleUser] = useState(() => {
    const savedEmail = sessionStorage.getItem('neopat_demo_email');
    return savedEmail ? ROLE_ACCOUNTS[savedEmail.toLowerCase()] || null : null;
  });
  const [studentProfile, setStudentProfile] = useState(() => {
    const savedEmail = sessionStorage.getItem('neopat_demo_email');
    return resolveStudentByEmail(savedEmail) || { ...STUDENT_PROFILE, academicYear: 3, yearLabel: '3rd Year' };
  });
  const [firstYearProgress, setFirstYearProgress] = useState(() =>
    loadFirstYearProgress(studentProfile.registerNumber)
  );
  const [codexProgress, setCodexProgress] = useState(() =>
    loadCodexProgress(studentProfile.registerNumber)
  );
  const [y3CodexProgress, setY3CodexProgress] = useState(() =>
    loadThirdYearCodexProgress(studentProfile.registerNumber)
  );
  const [portfolio, setPortfolio] = useState(() =>
    loadStudentPortfolio(studentProfile)
  );
  const [proCoursesEnrollments, setProCoursesEnrollments] = useState(() =>
    loadProCoursesEnrollment(studentProfile.registerNumber)
  );
  const [internshipApplications, setInternshipApplications] = useState(() =>
    loadInternshipApplications(studentProfile.registerNumber)
  );
  const [careerState, setCareerState] = useState(() =>
    loadCareerStudioState(studentProfile.registerNumber)
  );
  const [techDetectiveState, setTechDetectiveState] = useState(() =>
    loadTechDetectiveState(studentProfile.registerNumber)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [authUser, setAuthUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showYearSelectorModal, setShowYearSelectorModal] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  function syncProfileData(data) {
    if (!data) return;
    if (data.user) {
      setAuthUser(data.user);
    }
    if (data.student) {
      setStudentProfile((prev) => ({
        ...prev,
        ...data.student,
      }));
      if (data.student.academicYear && data.student.registerNumber) {
        updateCentral((prev) => ({
          ...prev,
          students: prev.students.map((s) =>
            s.registerNumber === data.student.registerNumber
              ? {
                  ...s,
                  academicYear: Number(data.student.academicYear),
                  yearLabel: data.student.yearLabel || s.yearLabel,
                }
              : s
          ),
        }));
      }
    }
    if (data.portfolio) {
      setPortfolio((prev) => ({
        ...prev,
        ...data.portfolio,
      }));
      if (data.student?.registerNumber) {
        saveStudentPortfolio(data.student.registerNumber, data.portfolio);
      }
    }
  }

  async function refreshNotifications() {
    if (!getAuthToken()) return;
    try {
      const res = await api.getNotifications();
      if (res?.items) setNotifications(res.items);
    } catch {
      // keep existing notifications on transient error
    }
  }

  async function refreshDrives() {
    if (!getAuthToken()) return;
    try {
      const res = await api.getDrives();
      if (Array.isArray(res) && res.length > 0) {
        setDrivesCatalog(res);
      }
    } catch {
      // fallback to seeded catalog
    }
  }

  const [featureAccess, setFeatureAccess] = useState({
    maintenanceMode: false,
    maintenanceMessage: '',
    modules: {},
    routeRestrictions: {},
  });

  async function refreshFeatureAccess() {
    if (!getAuthToken()) return;
    try {
      const res = await api.getEffectiveFeatures();
      if (res) setFeatureAccess(res);
    } catch {
      // ignore transient error
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      const token = getAuthToken();
      if (!token) return;
      try {
        const me = await api.getMe();
        if (cancelled || !me?.user) return;
        const nextRole = me.user.role || 'student';
        setAuthUser(me.user);
        setCurrentRole(nextRole);
        if (me.featureAccess) setFeatureAccess(me.featureAccess);
        if (nextRole !== 'student') {
          setRoleUser({ ...me.user, roleLabel: me.user.yearLabel || nextRole, assignedStudentIds: [] });
        } else {
          setRoleUser(null);
          syncProfileData(me);
          if (me.user.yearConfirmed === false || me.student?.yearConfirmed === false) {
            setShowYearSelectorModal(true);
          }
        }
        setIsAuthenticated(true);
        await Promise.all([refreshNotifications(), refreshDrives()]);
      } catch {
        // token expired or invalid
      }
    }
    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function handlePopState() {
      const next = normalizePath(window.location.pathname);
      setCurrentPath(next);
      if (next === '/dashboard/courses') {
        setActiveTab('Course');
      } else if (next === '/dashboard') {
        setActiveTab((prev) => (prev === 'Drives' ? 'Drives' : 'Skill'));
      }
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateTo(path) {
    const normalized = normalizePath(path);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
  }

  function notify(msg) {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2800);
  }

  const portalConfig = useMemo(
    () => getPortalConfig(studentProfile.academicYear),
    [studentProfile.academicYear]
  );

  const dashboardTabs = useMemo(
    () => (portalConfig.showDrives ? ['Skill', 'Course', 'Drives'] : ['Skill', 'Course']),
    [portalConfig.showDrives]
  );

  const visibleQuickAccessItems = useMemo(
    () =>
      QUICK_ACCESS_ITEMS.filter((q) => {
        if (!portalConfig.showDrives && q.id === 'drives') return false;
        if (!portalConfig.showCompanyTests && q.id === 'tests') return false;
        return true;
      }),
    [portalConfig.showDrives, portalConfig.showCompanyTests]
  );

  function updateY3CodexProgress(updater, activityCategory = null, activityRef = null) {
    setY3CodexProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveThirdYearCodexProgress(studentProfile.registerNumber, next);
      return next;
    });
    if (activityCategory && activityRef) {
      updateFyProgress((prev) => appendActivityEvent(prev, activityCategory, activityRef));
      if (currentRole === 'student' && activeCentralStudent) {
        updateCentralStudent(activeCentralStudent.registerNumber, (s) =>
          applyXpEventToStudent(s, {
            dedupeKey: `y3-codex:${activityRef}`,
            amount: 20,
            title: `Year 3 Career Studio / CodeX: ${activityRef}`,
            category: 'year3',
            questType: 'roadmap',
          })
        );
      }
    }
  }

  function updateCodexProgress(updater, activityCategory = null, activityRef = null) {
    setCodexProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCodexProgress(studentProfile.registerNumber, next);
      return next;
    });
    if (activityCategory && activityRef) {
      updateFyProgress((prev) => appendActivityEvent(prev, activityCategory, activityRef));
      if (currentRole === 'student' && activeCentralStudent) {
        updateCentralStudent(activeCentralStudent.registerNumber, (s) =>
          applyXpEventToStudent(s, {
            dedupeKey: `y2-codex:${activityRef}`,
            amount: 20,
            title: `Year 2 CodeX Lab: ${activityRef}`,
            category: 'year2',
            questType: 'roadmap',
          })
        );
      }
    }
  }

  function updateFyProgress(updater) {
    setFirstYearProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveFirstYearProgress(studentProfile.registerNumber, next);
      return next;
    });
  }

  const FIELD_TO_ACTIVITY_CATEGORY = {
    fundamentalsCompleted: 'course',
    adventureCompleted: 'coding',
    codeBuilderCompleted: 'lab',
    codeInMotionWatched: 'lab',
    digitalLogicCompleted: 'lab',
    playgroundSolved: 'coding',
    practicalSolved: 'coding',
    bugHunterSolved: 'weekly',
    logicBuilderSolved: 'weekly',
  };

  function appendUniqueProgress(field, id) {
    let added = false;
    updateFyProgress((prev) => {
      const list = prev[field] || [];
      if (list.includes(id)) return prev;
      added = true;
      const updated = { ...prev, [field]: [...list, id] };
      const category = FIELD_TO_ACTIVITY_CATEGORY[field] || 'coding';
      return appendActivityEvent(updated, category, `${field}:${id}`);
    });
    if (added && currentRole === 'student' && activeCentralStudent) {
      updateCentralStudent(activeCentralStudent.registerNumber, (s) =>
        applyXpEventToStudent(s, {
          dedupeKey: `y1:${field}:${id}`,
          amount: 15,
          title: `Year 1 Mission Completed (${id})`,
          category: 'year1',
          questType: field === 'fundamentalsCompleted' ? 'roadmap' : 'coding',
        })
      );
    }
  }

  const firstYearRewards = useMemo(
    () => computeFirstYearRewards(firstYearProgress),
    [firstYearProgress]
  );

  function handleUpdatePortfolio(updater) {
    setPortfolio((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStudentPortfolio(studentProfile.registerNumber, next);
      updateCentralStudent(studentProfile.registerNumber, (s) => {
        const nextSkills = Array.isArray(next.skills)
          ? Array.from(new Set([...(s.skills || []), ...next.skills]))
          : s.skills;
        const nextCerts = Array.isArray(next.certifications)
          ? Array.from(
              new Set([
                ...(s.certifications || []),
                ...next.certifications.map((c) => c.title || c).filter(Boolean),
              ])
            )
          : s.certifications;
        const nextProjects = Array.isArray(next.projects) && next.projects.length > (s.projects?.length || 0)
          ? next.projects.map((p, i) => ({
              id: p.id || `port-${i}`,
              title: p.title,
              tech: p.techStack || p.tech || '',
            }))
          : s.projects;
        return {
          ...s,
          skills: nextSkills,
          certifications: nextCerts,
          projects: nextProjects,
        };
      });
      return next;
    });
  }

  function handleEnrollProCourse(course, startIso, deadlineIso) {
    setProCoursesEnrollments((prev) => {
      const next = {
        ...prev,
        [course.id]: {
          enrolled: true,
          paymentStatus: 'Simulated Payment (Demo)',
          startDate: startIso,
          deadlineDate: deadlineIso,
          completedDate: null,
          completedModules: [],
          progress: 0,
        },
      };
      saveProCoursesEnrollment(studentProfile.registerNumber, next);
      return next;
    });
    setNotifications((prev) => [
      {
        id: `notif-pro-${Date.now()}`,
        title: `Enrolled: ${course.title}. Deadline: ${formatShortDate(deadlineIso)}`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    notify(`Enrolled in ${course.title}! Deadline set to ${formatShortDate(deadlineIso)}.`);
  }

  function handleToggleProCourseModule(course, moduleId) {
    setProCoursesEnrollments((prev) => {
      const current = prev[course.id] || {};
      const existing = current.completedModules || [];
      const updatedMods = existing.includes(moduleId)
        ? existing.filter((id) => id !== moduleId)
        : [...existing, moduleId];
      const pct = Math.round((updatedMods.length / course.modules.length) * 100);
      const isDone = pct === 100;
      const next = {
        ...prev,
        [course.id]: {
          ...current,
          completedModules: updatedMods,
          progress: pct,
          completedDate: isDone ? current.completedDate || new Date().toISOString() : null,
        },
      };
      saveProCoursesEnrollment(studentProfile.registerNumber, next);
      return next;
    });
    notify('Course progress updated.');
  }

  function handleSendDeadlineReminder(course, daysLeft) {
    const label =
      daysLeft > 0 ? `${daysLeft} days remaining` : daysLeft === 0 ? 'Due today' : 'Overdue';
    setNotifications((prev) => [
      {
        id: `notif-dl-${Date.now()}`,
        title: `Course Deadline Reminder: ${course.title} (${label})`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    notify(`Deadline notification sent for ${course.title}.`);
  }

  async function handleApplyInternship(internship) {
    if (getAuthToken()) {
      try {
        await api.applyToInternship({
          internshipId: internship.id,
          company: internship.company,
          role: internship.role,
        });
        await refreshNotifications();
      } catch (err) {
        notify(err.message || 'Unable to apply for internship.');
        return;
      }
    }
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    setInternshipApplications((prev) => {
      if (prev.some((a) => a.internshipId === internship.id)) return prev;
      const next = [
        {
          internshipId: internship.id,
          company: internship.company,
          role: internship.role,
          status: 'Applied',
          appliedAt: today,
          updatedAt: today,
          history: [{ status: 'Applied', date: today }],
        },
        ...prev,
      ];
      saveInternshipApplications(studentProfile.registerNumber, next);
      return next;
    });
    setNotifications((prev) => [
      {
        id: `notif-int-${Date.now()}`,
        title: `Internship Applied: ${internship.company} — ${internship.role}`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    notify(`Applied to ${internship.company} — ${internship.role}!`);
  }

  function handleUpdateInternshipStatus(internshipId, newStatus) {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    setInternshipApplications((prev) => {
      const next = prev.map((app) => {
        if (app.internshipId !== internshipId) return app;
        return {
          ...app,
          status: newStatus,
          updatedAt: today,
          history: [...(app.history || []), { status: newStatus, date: today }],
        };
      });
      saveInternshipApplications(studentProfile.registerNumber, next);
      return next;
    });
    notify(`Application status updated to "${newStatus}".`);
  }

  function updateCareerState(updater) {
    setCareerState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCareerStudioState(studentProfile.registerNumber, next);
      return next;
    });
  }

  function updateTechDetectiveState(updater) {
    setTechDetectiveState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveTechDetectiveState(studentProfile.registerNumber, next);
      const prevSolved = prev?.solvedCases || [];
      const nextSolved = next?.solvedCases || [];
      const newlySolved = nextSolved.filter((c) => !prevSolved.includes(c));
      if (newlySolved.length > 0 && currentRole === 'student' && activeCentralStudent) {
        updateCentralStudent(activeCentralStudent.registerNumber, (s) =>
          applyXpEventToStudent(s, {
            dedupeKey: `y4-td:${newlySolved[0]}`,
            amount: 30,
            title: `Year 4 TechDetective Case Solved (${newlySolved[0]})`,
            category: 'year4',
            questType: 'practice',
          })
        );
      }
      return next;
    });
  }

  function handleSelectCareer(careerId) {
    updateCareerState((prev) => ({ ...prev, selectedCareerId: careerId }));
    navigateTo(`/career-studio/${careerId}`);
  }

  function handleToggleLesson(careerId, courseId, moduleId, lessonId) {
    const key = `${moduleId}:${lessonId}`;
    updateCareerState((prev) => {
      const list = prev.completedLessonIds || [];
      const exists = list.includes(key);
      return {
        ...prev,
        lastActiveLesson: { careerId, courseId, moduleId },
        completedLessonIds: exists ? list.filter((x) => x !== key) : [...list, key],
      };
    });
  }

  function handleCompleteExercise(course, mod) {
    const already = (careerState.completedExerciseIds || []).includes(mod.id);
    updateCareerState((prev) => {
      const list = prev.completedExerciseIds || [];
      return {
        ...prev,
        lastActiveLesson: {
          careerId: prev.selectedCareerId || routeCareerId,
          courseId: course.id,
          moduleId: mod.id,
        },
        completedExerciseIds: already ? list : [...list, mod.id],
      };
    });
    notify(`Exercise for "${mod.title}" completed!`);
  }

  function handleSaveQuizScore(course, mod, score) {
    updateCareerState((prev) => {
      const prevBest = prev.quizScores?.[mod.id] ?? -1;
      const best = Math.max(prevBest, score);
      const mods = prev.completedModuleIds || [];
      const shouldCompleteMod = score >= 50 && !mods.includes(mod.id);
      return {
        ...prev,
        quizScores: { ...(prev.quizScores || {}), [mod.id]: best },
        completedModuleIds: shouldCompleteMod ? [...mods, mod.id] : mods,
      };
    });
    notify(`Quiz submitted for "${mod.title}" — Score: ${score}%`);
  }

  function handleToggleModuleComplete(course, mod) {
    const wasDone = (careerState.completedModuleIds || []).includes(mod.id);
    updateCareerState((prev) => {
      const list = prev.completedModuleIds || [];
      return {
        ...prev,
        completedModuleIds: wasDone
          ? list.filter((id) => id !== mod.id)
          : [...list, mod.id],
      };
    });
    notify(wasDone ? `Marked "${mod.title}" incomplete.` : `Module "${mod.title}" completed!`);
  }

  function handleToggleCareerCourse(course) {
    const wasDone = (careerState.completedCourseIds || []).includes(course.id);
    updateCareerState((prev) => {
      const list = prev.completedCourseIds || [];
      const exists = list.includes(course.id);
      return {
        ...prev,
        lastActiveCourseId: course.id,
        completedCourseIds: exists ? list.filter((id) => id !== course.id) : [...list, course.id],
      };
    });
    if (!wasDone && course.skillsGained?.length) {
      handleUpdatePortfolio((prev) => {
        const existing = prev.skills || [];
        const merged = [...existing];
        course.skillsGained.forEach((sk) => {
          if (!merged.some((s) => s.toLowerCase() === sk.toLowerCase())) {
            merged.push(sk);
          }
        });
        return { ...prev, skills: merged };
      });
      notify(`Completed "${course.title}" and synced skills to your Portfolio!`);
    }
  }

  function handleSubmitCareerProject(project, repoUrl = '') {
    const already = (careerState.completedProjectIds || []).includes(project.id);
    updateCareerState((prev) => {
      const list = prev.completedProjectIds || [];
      return {
        ...prev,
        completedProjectIds: already ? list : [...list, project.id],
      };
    });
    handleUpdatePortfolio((prev) => {
      const projects = prev.projects || [];
      const existingIdx = projects.findIndex(
        (p) => p.title.toLowerCase() === project.title.toLowerCase()
      );
      if (existingIdx >= 0) {
        if (!repoUrl) return prev;
        return {
          ...prev,
          projects: projects.map((p, idx) =>
            idx === existingIdx ? { ...p, link: repoUrl } : p
          ),
        };
      }
      return {
        ...prev,
        projects: [
          ...projects,
          {
            id: `cs-${project.id}`,
            title: project.title,
            techStack: (project.requiredTechnologies || []).join(', '),
            description: project.expectedOutput || project.problemStatement,
            link: repoUrl || '',
          },
        ],
      };
    });
    notify(`Project "${project.title}" submitted and synced to your Portfolio!`);
  }

  function handleSubmitCareerCapstone(capstone) {
    const already = (careerState.completedCapstoneIds || []).includes(capstone.id);
    updateCareerState((prev) => {
      const list = prev.completedCapstoneIds || [];
      return {
        ...prev,
        completedCapstoneIds: already ? list : [...list, capstone.id],
      };
    });
    handleUpdatePortfolio((prev) => {
      const projects = prev.projects || [];
      if (projects.some((p) => p.title.toLowerCase() === capstone.title.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        projects: [
          ...projects,
          {
            id: `cs-${capstone.id}`,
            title: capstone.title,
            techStack: (capstone.requiredTechnologies || []).join(', '),
            description: capstone.expectedOutcome || capstone.problemStatement,
            link: '',
          },
        ],
      };
    });
    notify(`Capstone "${capstone.title}" submitted to your Portfolio!`);
  }

  function handleToggleCareerCert(cert) {
    const already = (careerState.completedCertIds || []).includes(cert.id);
    updateCareerState((prev) => {
      const list = prev.completedCertIds || [];
      return {
        ...prev,
        completedCertIds: already ? list.filter((id) => id !== cert.id) : [...list, cert.id],
      };
    });
    if (!already) {
      handleUpdatePortfolio((prev) => {
        const certs = prev.certifications || [];
        if (certs.some((c) => c.title.toLowerCase() === cert.title.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          certifications: [
            ...certs,
            {
              id: `cs-${cert.id}`,
              title: cert.title,
              issuer: cert.issuer,
              date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
              fileName: `${cert.id}.pdf`,
              fileUrl: null,
            },
          ],
        };
      });
      notify(`Certification "${cert.title}" added to your Portfolio!`);
    }
  }

  function updateCentral(updater) {
    setCentralState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveCentralState(next);
      return next;
    });
  }

  function updateCentralStudent(registerNumber, updater) {
    updateCentral((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.registerNumber === registerNumber ? updater(s) : s
      ),
    }));
  }

  const activeCentralStudent = useMemo(
    () =>
      centralState.students.find(
        (s) =>
          s.registerNumber === studentProfile.registerNumber ||
          (s.email &&
            s.email.toLowerCase() === String(studentProfile.email || '').toLowerCase()) ||
          Number(s.academicYear) === Number(studentProfile.academicYear)
      ) || centralState.students[0],
    [centralState.students, studentProfile.registerNumber, studentProfile.email, studentProfile.academicYear]
  );

  const combinedNotifications = useMemo(() => {
    if (currentRole !== 'student' || !activeCentralStudent) return notifications;
    const smart = generateSmartAlerts(
      activeCentralStudent,
      centralState.companies,
      centralState.customAlerts,
      centralState.readAlertIds
    ).map((a) => ({
      id: a.id,
      title: `${a.title} — ${a.message}`,
      time: 'Smart Alert',
      unread: a.unread,
    }));
    return [...smart.slice(0, 4), ...notifications];
  }, [currentRole, activeCentralStudent, centralState, notifications]);

  function handleCompleteLearnItem(registerNumber, item) {
    let awarded = false;
    updateCentralStudent(registerNumber, (s) => {
      const yr = Number(s.academicYear) || 1;
      const details = s.roadmapDetails?.[yr] || {};
      const learned = details.learnedIds || [];
      if (learned.includes(item.id)) return s;
      awarded = true;
      const xpVal = item.xp || 15;
      return {
        ...s,
        roadmapDetails: {
          ...(s.roadmapDetails || {}),
          [yr]: { ...details, learnedIds: [...learned, item.id] },
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      };
    });
    notify(
      awarded
        ? `Learned "${item.title}"! +${item.xp || 15} XP earned.`
        : `"${item.title}" already marked learned.`
    );
  }

  function handleCompletePracticeItem(registerNumber, milestoneId, pItem, stats, evidence = null) {
    let firstTime = false;
    updateCentralStudent(registerNumber, (s) => {
      const yr = Number(s.academicYear) || 1;
      const details = s.roadmapDetails?.[yr] || {};
      const practiced = details.practicedIds || [];
      firstTime = !practiced.includes(pItem.id);
      const xpVal = firstTime ? pItem.xp || 25 : 0;
      const attempts = details.practiceAttempts || [];
      const nextAttempts = [
        ...attempts,
        {
          itemId: pItem.id,
          milestoneId,
          topic: pItem.topic || 'General',
          correct: stats?.correct || 1,
          total: stats?.total || 1,
          timeSec: stats?.timeSec || 40,
          timestamp: Date.now(),
        },
      ];
      const nextProjectNotes =
        evidence !== null
          ? { ...(details.projectNotes || {}), [pItem.id]: evidence }
          : details.projectNotes || {};

      const cs = s.codingStats || { attempted: 0, solved: 0, easy: 0, medium: 0, hard: 0, accuracy: 75 };
      const nextCoding =
        firstTime && pItem.type === 'coding'
          ? {
              ...cs,
              attempted: cs.attempted + 1,
              solved: cs.solved + 1,
              easy: (cs.easy || 0) + 1,
              accuracy: Math.min(100, Math.round(((cs.solved + 1) / (cs.attempted + 1)) * 100)),
            }
          : cs;

      return {
        ...s,
        codingStats: nextCoding,
        roadmapDetails: {
          ...(s.roadmapDetails || {}),
          [yr]: {
            ...details,
            practicedIds: firstTime ? [...practiced, pItem.id] : practiced,
            practiceAttempts: nextAttempts,
            projectNotes: nextProjectNotes,
          },
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      };
    });
    notify(
      firstTime
        ? `Practice "${pItem.title}" completed! +${pItem.xp || 25} XP earned.`
        : `Practice attempt recorded for "${pItem.title}".`
    );
  }

  function handleSubmitRoadmapAssessment(registerNumber, milestoneId, attempt) {
    let firstPass = false;
    updateCentralStudent(registerNumber, (s) => {
      const yr = Number(s.academicYear) || 1;
      const details = s.roadmapDetails?.[yr] || {};
      const prevAttempts = details.assessmentAttempts || [];
      const hadPassed = prevAttempts.some((a) => a.milestoneId === milestoneId && a.passed);
      firstPass = attempt.passed && !hadPassed;
      const xpVal = firstPass ? attempt.xp || 45 : 0;
      return {
        ...s,
        roadmapDetails: {
          ...(s.roadmapDetails || {}),
          [yr]: {
            ...details,
            assessmentAttempts: [...prevAttempts, attempt],
          },
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      };
    });
    notify(
      firstPass
        ? `Assessment passed with ${attempt.scorePct}%! +${attempt.xp || 45} XP earned.`
        : `Assessment recorded: ${attempt.scorePct}%.`
    );
  }

  function handleConfirmRoadmapAnalysis(registerNumber, milestoneId, milestoneObj) {
    let firstTime = false;
    updateCentralStudent(registerNumber, (s) => {
      const yr = Number(s.academicYear) || 1;
      const details = s.roadmapDetails?.[yr] || {};
      const analyzed = details.analyzedMilestoneIds || [];
      if (analyzed.includes(milestoneId)) return s;
      firstTime = true;
      const xpVal = milestoneObj?.xpReward || 80;
      return {
        ...s,
        roadmapDetails: {
          ...(s.roadmapDetails || {}),
          [yr]: {
            ...details,
            analyzedMilestoneIds: [...analyzed, milestoneId],
          },
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      };
    });
    if (firstTime) {
      notify(`Milestone "${milestoneObj?.title}" completed! +${milestoneObj?.xpReward || 80} XP & next milestone unlocked!`);
    }
  }

  function handleUpdatePassingThreshold(val) {
    const clamped = Math.max(40, Math.min(95, Number(val) || 60));
    updateCentral((prev) => ({
      ...prev,
      gamificationConfig: {
        ...prev.gamificationConfig,
        roadmapPassingScore: clamped,
      },
    }));
    notify(`Roadmap milestone passing score updated to ${clamped}%.`);
  }

  function handleTogglePrepTopic(registerNumber, companyId, topicId) {
    const xpVal = centralState.gamificationConfig?.xpRules?.companyPrepTopic || 25;
    updateCentralStudent(registerNumber, (s) => {
      const cur = s.companyPrepProgress?.[companyId] || [];
      const exists = cur.includes(topicId);
      const nextTopics = exists ? cur.filter((id) => id !== topicId) : [...cur, topicId];
      const nextStudent = {
        ...s,
        companyPrepProgress: { ...(s.companyPrepProgress || {}), [companyId]: nextTopics },
      };
      if (exists) return nextStudent;
      return applyXpEventToStudent(nextStudent, {
        dedupeKey: `prep-topic:${companyId}:${topicId}`,
        amount: xpVal,
        title: `Completed ${companyId.toUpperCase()} Prep Topic`,
        category: 'roadmap',
        questType: 'roadmap',
      });
    });
    notify('Company preparation progress saved!');
  }

  function handleCompleteCompanyAssessment(registerNumber, company, correct, total) {
    const xpVal = centralState.gamificationConfig?.xpRules?.technicalAssessment || 40;
    updateCentralStudent(registerNumber, (s) =>
      applyXpEventToStudent(s, {
        dedupeKey: null,
        amount: xpVal,
        title: `${company.name} Assessment (${correct}/${total})`,
        category: 'practice',
        questType: 'practice',
      })
    );
    notify(`${company.name} sample assessment completed: ${correct}/${total} (+${xpVal} XP)`);
  }

  function handleRecordCodingSolve(registerNumber, problem, lang) {
    const xpVal = problem.xp || centralState.gamificationConfig?.xpRules?.codingSolve || 25;
    let alreadySolved = false;
    updateCentralStudent(registerNumber, (s) => {
      const cs = s.codingStats || { attempted: 0, solved: 0, easy: 0, medium: 0, hard: 0, accuracy: 75, solvedProblemIds: [] };
      const solvedIds = Array.isArray(cs.solvedProblemIds) ? cs.solvedProblemIds : [];
      alreadySolved = solvedIds.includes(problem.id);
      const langs = new Set(s.languages || []);
      langs.add(lang);
      if (alreadySolved) {
        return { ...s, languages: Array.from(langs), lastActiveDaysAgo: 0 };
      }
      const solved = cs.solved + 1;
      const attempted = cs.attempted + 1;
      const diffKey = problem.difficulty.toLowerCase();
      return applyXpEventToStudent(
        {
          ...s,
          languages: Array.from(langs),
          codingStats: {
            ...cs,
            attempted,
            solved,
            solvedProblemIds: [...solvedIds, problem.id],
            [diffKey]: (cs[diffKey] || 0) + 1,
            accuracy: Math.min(100, Math.round((solved / attempted) * 100)),
          },
        },
        {
          dedupeKey: `coding:${problem.id}`,
          amount: xpVal,
          title: `Solved ${problem.title}`,
          category: 'coding',
          questType: 'coding',
        }
      );
    });
    notify(
      alreadySolved
        ? `Re-practiced "${problem.title}" in ${lang} (XP already claimed).`
        : `Solved "${problem.title}" in ${lang}! +${xpVal} XP earned.`
    );
  }

  function handleRecordAptitudeTest(registerNumber, category, pct) {
    const xpVal = centralState.gamificationConfig?.xpRules?.aptitudeTest || 35;
    updateCentralStudent(registerNumber, (s) => {
      const apt = s.aptitudeStats || { testsTaken: 0, avgScore: 0, quant: 60, logical: 60, verbal: 60, history: [] };
      const nextCount = apt.testsTaken + 1;
      const nextAvg = Math.round((apt.avgScore * apt.testsTaken + pct) / nextCount);
      const field = category.toLowerCase().includes('quant')
        ? 'quant'
        : category.toLowerCase().includes('logical')
        ? 'logical'
        : 'verbal';
      return applyXpEventToStudent(
        {
          ...s,
          aptitudeStats: {
            ...apt,
            testsTaken: nextCount,
            avgScore: nextAvg,
            [field]: Math.round(((apt[field] || 60) + pct) / 2),
            history: [
              { date: new Date().toISOString().slice(0, 10), topic: category, score: pct, total: 100 },
              ...(apt.history || []),
            ],
          },
        },
        {
          dedupeKey: null,
          amount: xpVal,
          title: `${category} (${pct}%)`,
          category: 'practice',
          questType: 'practice',
        }
      );
    });
    notify(`${category} completed with ${pct}%! +${xpVal} XP earned.`);
  }

  function handleRecordTechAssessment(registerNumber, topicId, pct) {
    const xpVal = centralState.gamificationConfig?.xpRules?.technicalAssessment || 40;
    updateCentralStudent(registerNumber, (s) =>
      applyXpEventToStudent(
        {
          ...s,
          techStats: {
            ...(s.techStats || {}),
            [topicId]: Math.max(s.techStats?.[topicId] || 0, pct),
          },
        },
        {
          dedupeKey: null,
          amount: xpVal,
          title: `${topicId.toUpperCase()} Technical Assessment (${pct}%)`,
          category: 'practice',
          questType: 'practice',
        }
      )
    );
    notify(`${topicId.toUpperCase()} assessment scored ${pct}%! +${xpVal} XP earned.`);
  }

  function handleRecordInterviewPractice(registerNumber, type, selfScore) {
    const xpVal = centralState.gamificationConfig?.xpRules?.interviewPractice || 30;
    updateCentralStudent(registerNumber, (s) => {
      const iv = s.interviewStats || { technicalMock: 0, hrMock: 0, communicationScore: 70, selfAssessment: 70 };
      return {
        ...s,
        interviewStats: {
          ...iv,
          technicalMock: type === 'technical' ? iv.technicalMock + 1 : iv.technicalMock,
          hrMock: type === 'hr' ? iv.hrMock + 1 : iv.hrMock,
          communicationScore: Math.round((iv.communicationScore + selfScore) / 2),
          selfAssessment: selfScore,
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      };
    });
    notify(`${type.toUpperCase()} mock interview logged! +${xpVal} XP earned.`);
  }

  function handleRestoreStreak(registerNumber) {
    const xpVal = centralState.gamificationConfig?.xpRules?.dailyStreakBonus || 15;
    updateCentralStudent(registerNumber, (s) => {
      const st = s.streak || { current: 0, longest: 0, restoresUsed: 0, maxRestores: 2 };
      const restored = Math.max(1, st.longest || 3);
      return {
        ...s,
        streak: {
          ...st,
          current: restored,
          broken: false,
          restoresUsed: (st.restoresUsed || 0) + 1,
          lastActiveDate: new Date().toISOString().slice(0, 10),
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      };
    });
    notify('Streak restored! Consistency Champion progress preserved.');
  }

  function handleAwardActivityXp(registerNumber) {
    const xpVal = centralState.gamificationConfig?.xpRules?.dailyStreakBonus || 15;
    const today = getTodayIso();
    let alreadyCheckedIn = false;
    updateCentralStudent(registerNumber, (s) => {
      const st = s.streak || { current: 0, longest: 0 };
      if (st.lastActiveDate === today && !st.broken) {
        alreadyCheckedIn = true;
        return s;
      }
      return applyXpEventToStudent(s, {
        dedupeKey: `checkin:${today}`,
        amount: xpVal,
        title: 'Daily Learning Check-In',
        category: 'streak',
        questType: 'streak',
      });
    });
    notify(
      alreadyCheckedIn
        ? 'Daily check-in already completed today! Come back tomorrow to extend your streak.'
        : `Daily learning check-in complete! +${xpVal} XP`
    );
  }

  function handleClaimQuest(registerNumber, questId) {
    const today = getTodayIso();
    let claimedTitle = '';
    let claimedXp = 0;
    let errorMsg = '';

    updateCentralStudent(registerNumber, (s) => {
      const quests = buildDailyQuests(s, centralState.gamificationConfig?.xpRules);
      const target = quests.find((q) => q.id === questId);
      if (!target) {
        errorMsg = 'Quest not found.';
        return s;
      }
      if (target.isClaimed) {
        errorMsg = 'Quest reward already claimed today!';
        return s;
      }
      // For Daily Consistency quest, clicking Claim logs check-in if not completed yet
      if (!target.completed && target.type !== 'streak') {
        errorMsg = `Complete "${target.title}" first (${target.progress}/${target.target}).`;
        return s;
      }
      claimedTitle = target.title;
      claimedXp = target.rewardXp;
      const prevClaimed = s.claimedQuests?.[today] || [];
      const updated = applyXpEventToStudent(s, {
        dedupeKey: `quest:${today}:${questId}`,
        amount: target.rewardXp,
        title: `Completed Daily Quest: ${target.title}`,
        category: 'quest',
        questType: null,
      });
      return {
        ...updated,
        claimedQuests: {
          ...(updated.claimedQuests || {}),
          [today]: [...prevClaimed, questId],
        },
      };
    });

    if (errorMsg) {
      notify(errorMsg);
    } else if (claimedTitle) {
      notify(`Quest "${claimedTitle}" claimed! +${claimedXp} XP`);
    }
  }

  function handleClaimStreakMilestone(registerNumber, milestoneId) {
    const milestone = STREAK_MILESTONES.find((m) => m.id === milestoneId);
    if (!milestone) return;
    let claimed = false;
    updateCentralStudent(registerNumber, (s) => {
      const longest = Math.max(s.streak?.longest || 0, s.streak?.current || 0);
      const claimedList = s.claimedMilestones || [];
      if (longest < milestone.days || claimedList.includes(milestone.id)) {
        return s;
      }
      claimed = true;
      const next = applyXpEventToStudent(s, {
        dedupeKey: `milestone:${milestone.id}`,
        amount: milestone.rewardXp,
        title: `Streak Milestone: ${milestone.title}`,
        category: 'streak',
        questType: null,
      });
      return {
        ...next,
        claimedMilestones: [...claimedList, milestone.id],
      };
    });
    notify(
      claimed
        ? `Milestone "${milestone.title}" claimed! +${milestone.rewardXp} XP`
        : 'Milestone not yet eligible or already claimed.'
    );
  }

  function handleSaveCompany(updatedComp) {
    updateCentral((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => (c.id === updatedComp.id ? updatedComp : c)),
      customAlerts: [
        {
          id: `comp-upd-${updatedComp.id}-${Date.now()}`,
          type: 'info',
          title: `${updatedComp.name} Criteria Updated`,
          message: `Min CGPA: ${updatedComp.eligibility.minCgpa}, Skills: ${(updatedComp.eligibility.requiredSkills || []).join(', ')}`,
        },
        ...(prev.customAlerts || []),
      ],
    }));
  }

  function handleAddCompany(newComp) {
    updateCentral((prev) => ({
      ...prev,
      companies: [...prev.companies, newComp],
      customAlerts: [
        {
          id: `comp-add-${newComp.id}`,
          type: 'info',
          title: `New Mock Company Added: ${newComp.name}`,
          message: `Check your eligibility for ${newComp.name} in Eligibility Matcher.`,
        },
        ...(prev.customAlerts || []),
      ],
    }));
  }

  function handleMarkAlertRead(alertId) {
    updateCentral((prev) => ({
      ...prev,
      readAlertIds: prev.readAlertIds.includes(alertId)
        ? prev.readAlertIds
        : [...prev.readAlertIds, alertId],
    }));
  }

  function handleToggleFeatureVisibility(key) {
    updateCentral((prev) => ({
      ...prev,
      gamificationConfig: {
        ...prev.gamificationConfig,
        featureVisibility: {
          ...prev.gamificationConfig.featureVisibility,
          [key]: !prev.gamificationConfig.featureVisibility[key],
        },
      },
    }));
    notify(`Toggled visibility for ${key}`);
  }

  function handleResetDemoData() {
    const fresh = resetCentralState();
    setCentralState(fresh);
    notify('All centralized mock data reset to defaults.');
  }

  function handleSelectNav(navId, directRoute = null) {
    if (directRoute) {
      if (directRoute === '/dashboard') {
        setActiveTab('Skill');
      }
      navigateTo(directRoute);
      return;
    }
    const routeMap = {
      Dashboard: () => {
        setActiveTab('Skill');
        navigateTo('/dashboard');
      },
      Courses: () => navigateTo('/courses'),
      Programming: () => navigateTo('/courses/fundamentals'),
      Aptitude: () => navigateTo('/aptitude'),
      Communication: () => navigateTo('/communication'),
      'Daily Tasks': () => navigateTo('/gamification'),
      Hackathons: () => navigateTo('/hackathons'),
      Community: () => navigateTo('/forum'),
      DSA: () => navigateTo('/dsa-practice'),
      'Skill Gap': () => navigateTo('/skill-gap'),
      'Resume Builder': () => navigateTo('/resume-builder'),
      'ATS Checker': () => navigateTo('/placement-tools/resume-ats'),
      'Resume ATS': () => navigateTo('/placement-tools/resume-ats'),
      'Resume & ATS': () => navigateTo('/placement-tools/resume-ats'),
      'Mock Tests': () => navigateTo('/practice-tracker'),
      'Mock Interviews': () => navigateTo('/practice-tracker'),
      Projects: () => navigateTo('/placement-tools/projects'),
      Certifications: () => navigateTo('/placement-tools/certificate-vault'),
      Internships: () => navigateTo('/internships'),
      Alumni: () => navigateTo('/alumni'),
      'Company Preparation': () => navigateTo('/company-prep'),
      'GD Practice': () => navigateTo('/placement-tools/gd-practice'),
      'Company Alerts': () => navigateTo('/notifications'),
      'Smart Alerts': () => navigateTo('/notifications'),
      'Placement Chatbot': () => navigateTo('/chatbot'),
      'Live Drives': () => navigateTo('/live-drives'),
      Applications: () => navigateTo('/applications'),
      'Placement Cell': () => navigateTo('/placement-cell'),
      'Pro Courses': () => navigateTo('/professional-courses'),
      Labs: () => navigateTo('/labs'),
      'Company Specific Test': () => {
        if (!portalConfig.showCompanyTests) {
          notify('Company Specific Tests are available from 3rd Year.');
          return;
        }
        navigateTo('/tests');
      },
      'Open IDE': () => navigateTo('/ide'),
      Leaderboard: () => navigateTo('/leaderboard'),
      Certificates: () => navigateTo('/certificates'),
      Drives: () => {
        if (!portalConfig.showDrives) {
          notify('Placement Drives are available from 3rd Year onwards.');
          return;
        }
        navigateTo('/drives');
      },
      'Code Adventure': () => navigateTo('/code-adventure'),
      'Interactive Coding Lab': () => navigateTo('/interactive-coding-lab'),
      'Logic & Debugging Lab': () => navigateTo('/logic-debugging-lab'),
      'Digital Logic Lab': () => navigateTo('/digital-logic-lab'),
      'Project Studio': () => navigateTo('/project-studio'),
      'Career Studio': () => {
        if (Number(studentProfile.academicYear) !== 3) {
          notify('Career Studio is exclusively available for Third-Year students.');
          return;
        }
        navigateTo('/career-studio');
      },
      'CodeX Lab': () => {
        if (!portalConfig.showCodeXLab) {
          notify('CodeX Lab is available for Second-Year and Third-Year students.');
          return;
        }
        navigateTo('/codex-lab');
      },
      TechDetective: () => {
        if (Number(studentProfile.academicYear) !== 4) {
          notify('TechDetective is exclusively available for Fourth-Year students.');
          return;
        }
        navigateTo('/techdetective');
      },
      'Readiness Score': () => navigateTo('/readiness'),
      'Eligibility Matcher': () => navigateTo('/eligibility'),
      Gamification: () => navigateTo('/gamification'),
      Roadmap: () => navigateTo('/roadmap'),
      'Preparation Progress': () => navigateTo('/roadmap/analytics'),
      'Topic Completion': () => navigateTo('/certificates'),
      'Test Performance': () => navigateTo('/company-prep/tests'),
      'Recommended Next Skills': () => navigateTo('/profile'),
      'Roadmap Analytics': () => navigateTo('/roadmap/analytics'),
      'Company Prep': () => navigateTo('/company-prep'),
      'Company Mock Tests': () => navigateTo('/company-prep/tests'),
      'Practice & Track': () => navigateTo('/practice-tracker'),
      // Tharun's Placement Tools
      'Project Showcase': () => navigateTo('/placement-tools/projects'),
      'Certificate Vault': () => navigateTo('/placement-tools/certificate-vault'),
      'Resume & ATS Checker': () => navigateTo('/placement-tools/resume-ats'),
      'GD & Communication Practice': () => navigateTo('/placement-tools/gd-practice'),
      'Offer Comparison': () => navigateTo('/placement-tools/offer-comparison'),
      'Rejection Insights': () => navigateTo('/placement-tools/rejection-insights'),
      // Raj's Modules
      'Interview Booking': () => navigateTo('/interviews'),
      'Alumni Connect': () => navigateTo('/alumni'),
      'Skill Gap Analyzer': () => navigateTo('/skill-gap'),
      'Notifications & Digest': () => navigateTo('/notifications'),
      'Role Hub': () => navigateTo('/role-hub'),
      // Sriganth's Modules
      'Internship Logbook': () => navigateTo('/logbook'),
      'Doubt Forum': () => navigateTo('/forum'),
      'Alumni Referrals': () => navigateTo('/referrals'),
      'Live Drive Tracker': () => navigateTo('/live-drives'),
      'Company CRM': () => navigateTo('/companies'),
      'Rejection Feedback': () => navigateTo('/rejection-feedback'),
      'AI Assistant': () => navigateTo('/chatbot'),
      'Reports & Exports': () => navigateTo('/reports'),
      'Policy Governance': () => navigateTo('/governance'),
      'Super Admin Console': () => navigateTo('/super-admin'),
      'Feature Control Center': () => navigateTo('/console-manager'),
    };
    if (routeMap[navId]) {
      routeMap[navId]();
    } else {
      notify(`Navigated to ${navId}`);
    }
  }

  function handleDashboardTabClick(tab) {
    setActiveTab(tab);
    if (tab === 'Course') {
      navigateTo('/dashboard/courses');
    } else {
      navigateTo('/dashboard');
    }
  }

  function handleQuickNavigate(item) {
    if (item.id === 'courses') {
      setActiveTab('Course');
      navigateTo('/dashboard/courses');
    } else if (item.id === 'pro-courses') {
      navigateTo('/professional-courses');
    } else if (item.id === 'labs') {
      navigateTo('/labs');
    } else if (item.id === 'tests') {
      navigateTo('/tests');
    } else if (item.id === 'ide') {
      navigateTo('/ide');
    } else if (item.tabTarget === 'Drives') {
      navigateTo('/drives');
    } else {
      notify(`Opening ${item.label} (${item.route})`);
    }
  }

  function handleOpenCourseDetails(courseId, sourcePath) {
    setReturnToPath(sourcePath);
    navigateTo(`/courses/${courseId}`);
  }

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    const allIds = combinedNotifications.map((n) => n.id);
    updateCentral((prev) => ({
      ...prev,
      readAlertIds: Array.from(new Set([...(prev.readAlertIds || []), ...allIds])),
    }));
    if (getAuthToken()) {
      try {
        await api.markAllNotificationsRead();
      } catch {
        // ignore transient error
      }
    }
  }

  const isCoursesHubSubRoute =
    currentPath === '/courses/fundamentals' || currentPath === '/courses/exercises';
  const isCourseDetailsRoute =
    currentPath.startsWith('/courses/') && !isCoursesHubSubRoute;
  const routeCourseId = isCourseDetailsRoute
    ? currentPath.replace('/courses/', '')
    : null;
  const selectedCourse =
    MY_COURSES_CATALOG.find((c) => c.id === routeCourseId) ||
    MY_COURSES_CATALOG[0];

  const isLabDetailsRoute = currentPath.startsWith('/labs/');
  const routeLabId = isLabDetailsRoute ? currentPath.replace('/labs/', '') : null;
  const selectedLab =
    labsCatalog.find((l) => l.id === routeLabId) || labsCatalog[0];

  const isTestDetailsRoute = currentPath.startsWith('/tests/');
  const routeTestId = isTestDetailsRoute ? currentPath.replace('/tests/', '') : null;
  const selectedTest =
    testsCatalog.find((t) => t.id === routeTestId) || testsCatalog[0];

  const labsSummary = useMemo(
    () => computeLabsBadgesSummary(labsCatalog, studentProfile.registerNumber),
    [labsCatalog, studentProfile.registerNumber]
  );

  const testsSummary = useMemo(
    () => computeTestsBadgesSummary(testsCatalog, studentProfile.registerNumber),
    [testsCatalog, studentProfile.registerNumber]
  );

  const activityProfile = useMemo(
    () =>
      computeActivityProfile({
        activityLog: firstYearProgress.activityLog,
        labsSummary,
        testsSummary,
      }),
    [firstYearProgress.activityLog, labsSummary, testsSummary]
  );

  function handleRecordTestAttempt(testId, assessmentId, newAttempt) {
    setTestsCatalog((prev) =>
      prev.map((testItem) => {
        if (testItem.id !== testId) return testItem;
        const updatedAssessments = testItem.assessments.map((ass) =>
          ass.id === assessmentId
            ? {
                ...ass,
                completed: true,
                attempts: [...(ass.attempts || []), newAttempt],
              }
            : ass
        );
        const completedCount = updatedAssessments.filter((a) => a.completed).length;
        const newProgress = Math.round(
          (completedCount / updatedAssessments.length) * 100
        );
        const newStatus =
          newProgress === 100
            ? 'Completed'
            : newProgress > 0
            ? 'In Progress'
            : 'Not Started';

        const badgeId = `tb-${testId}-${assessmentId}`;
        const existingBadges = Array.isArray(testItem.earnedBadgeIds)
          ? testItem.earnedBadgeIds
          : [];
        const updatedBadges = existingBadges.includes(badgeId)
          ? existingBadges
          : [...existingBadges, badgeId];

        return {
          ...testItem,
          assessments: updatedAssessments,
          progress: newProgress,
          status: newStatus,
          earnedBadgeIds: updatedBadges,
          badges: updatedBadges.length,
        };
      })
    );
    notify(`Attempt #${newAttempt.attemptNo} recorded (${newAttempt.score}).`);
  }

  function handleCompleteLab(labId) {
    setLabsCatalog((prev) =>
      prev.map((item) => {
        if (item.id !== labId) return item;
        const badgeId = `b-${labId}-complete`;
        const existingBadges = Array.isArray(item.earnedBadgeIds)
          ? item.earnedBadgeIds
          : [];
        const updatedBadges = existingBadges.includes(badgeId)
          ? existingBadges
          : [...existingBadges, badgeId];
        return {
          ...item,
          progress: 100,
          status: 'Completed',
          validityStatus: 'Completed',
          isExpired: false,
          earnedBadgeIds: updatedBadges,
          badges: updatedBadges.length,
        };
      })
    );
    notify('Lab marked as Completed! Labs & Badges updated.');
  }

  const isDrivesRoute = currentPath === '/drives';
  const isDriveDetailsRoute = currentPath.startsWith('/drives/');
  const routeDriveId = isDriveDetailsRoute
    ? currentPath.replace('/drives/', '')
    : null;
  const selectedDrive =
    drivesCatalog.find((d) => d.id === routeDriveId) || drivesCatalog[0];

  async function handleConfirmDriveApply(driveId) {
    if (getAuthToken()) {
      try {
        await api.applyToDrive(driveId);
        await Promise.all([refreshDrives(), refreshNotifications()]);
      } catch (err) {
        notify(err.message || 'Unable to apply for this drive.');
        return;
      }
    }
    setDrivesCatalog((prev) =>
      prev.map((d) => (d.id === driveId ? { ...d, registered: true } : d))
    );
    const target = drivesCatalog.find((d) => d.id === driveId);
    notify(
      `Successfully applied for ${target?.company || 'Drive'} (${target?.role || ''})!`
    );
  }

  const isProfileRoute = currentPath === '/profile';
  const isProCoursesRoute = currentPath === '/professional-courses';
  const isCourseEnrollRoute =
    currentPath.startsWith('/professional-courses/') && currentPath.endsWith('/enroll');
  const isProCourseDetailsRoute =
    currentPath.startsWith('/professional-courses/') && !isCourseEnrollRoute;
  const routeProCourseId = isCourseEnrollRoute
    ? currentPath.replace('/professional-courses/', '').replace('/enroll', '')
    : isProCourseDetailsRoute
    ? currentPath.replace('/professional-courses/', '')
    : null;
  const selectedProCourse =
    PROFESSIONAL_COURSES.find((c) => c.id === routeProCourseId) || PROFESSIONAL_COURSES[0];

  const isInternshipsRoute = currentPath === '/internships';
  const isInternshipApplyRoute =
    currentPath.startsWith('/internships/') && currentPath.endsWith('/apply');
  const isInternshipDetailsRoute =
    currentPath.startsWith('/internships/') && !isInternshipApplyRoute;
  const routeInternshipId = isInternshipApplyRoute
    ? currentPath.replace('/internships/', '').replace('/apply', '')
    : isInternshipDetailsRoute
    ? currentPath.replace('/internships/', '')
    : null;
  const selectedInternship =
    SAMPLE_INTERNSHIPS.find((i) => i.id === routeInternshipId) || SAMPLE_INTERNSHIPS[0];
  const isCertificatesRoute = currentPath === '/certificates';

  const rewardsSummary = useMemo(
    () => ({
      totalBadges:
        labsSummary.badges +
        testsSummary.badges +
        firstYearRewards.badgeCount,
      totalSuperBadges:
        labsSummary.superBadges +
        testsSummary.superBadges +
        firstYearRewards.superBadgeCount,
      items: [
        ...firstYearRewards.badges,
        {
          id: 'rw-1',
          title: 'DBMS & SQL Lab Mastery',
          description: 'Completed all SQL query & normalization labs.',
          date: '20 Apr 2026',
          isSuper: true,
        },
        {
          id: 'rw-2',
          title: 'Data Science & Analytics Path',
          description: 'Completed 100% of the Data Science Learning Path.',
          date: '15 May 2026',
          isSuper: true,
        },
        {
          id: 'rw-3',
          title: 'TCS NQT Mock Top Scorer',
          description: 'Achieved 90% in TCS NQT Foundation & Coding mocks.',
          date: '20 May 2026',
          isSuper: false,
        },
        {
          id: 'rw-4',
          title: 'Python Problem Solving',
          description: 'Solved all weekly Python lab challenges.',
          date: '15 Dec 2025',
          isSuper: false,
        },
      ],
    }),
    [labsSummary, testsSummary, firstYearRewards]
  );

  const codexSummary = useMemo(
    () => computeCodexSummary(codexProgress),
    [codexProgress]
  );

  const y3CodexSummary = useMemo(
    () => computeThirdYearCodexSummary(y3CodexProgress),
    [y3CodexProgress]
  );

  const neoPatWithXp = useMemo(
    () => ({
      ...NEO_PAT_DATA,
      score:
        NEO_PAT_DATA.score +
        firstYearRewards.xp +
        (Number(studentProfile.academicYear) === 3 ? y3CodexSummary.xp : codexSummary.xp),
    }),
    [firstYearRewards.xp, codexSummary.xp, y3CodexSummary.xp, studentProfile.academicYear]
  );

  const isSidebarCourses =
    currentPath === '/courses' ||
    isCoursesHubSubRoute ||
    (isCourseDetailsRoute && returnToPath === '/courses');

  const isSidebarLabs = currentPath === '/labs' || isLabDetailsRoute;
  const isSidebarTests = currentPath === '/tests' || isTestDetailsRoute;
  const isSidebarIde = currentPath === '/ide' || currentPath === '/coding-playground';
  const isSidebarLeaderboard = currentPath === '/leaderboard';

  const PATH_TO_NAV = {
    '/code-adventure': 'Code Adventure',
    '/interactive-coding-lab': 'Interactive Coding Lab',
    '/code-builder': 'Interactive Coding Lab',
    '/code-in-motion': 'Interactive Coding Lab',
    '/logic-debugging-lab': 'Logic & Debugging Lab',
    '/bug-hunter': 'Logic & Debugging Lab',
    '/logic-builder': 'Logic & Debugging Lab',
    '/digital-logic-lab': 'Digital Logic Lab',
    '/digital-logic': 'Digital Logic Lab',
    '/project-studio': 'Project Studio',
  };

  const isCodeXLabRoute = currentPath === '/codex-lab';
  const isCareerStudioRoute =
    currentPath === '/career-studio' || currentPath.startsWith('/career-studio/');
  const isTechDetectiveRoute =
    currentPath === '/techdetective' || currentPath.startsWith('/techdetective/');
  const routeCareerId = currentPath.startsWith('/career-studio/')
    ? currentPath.replace('/career-studio/', '')
    : null;

  const staffActiveNav = currentPath === '/readiness'
    ? 'Readiness Score'
    : currentPath === '/eligibility'
    ? 'Eligibility Matcher'
    : currentPath === '/gamification'
    ? 'Gamification'
    : currentPath.startsWith('/roadmap')
    ? 'Roadmap'
    : currentPath.startsWith('/company-prep')
    ? 'Company Prep'
    : currentPath.startsWith('/practice-tracker')
    ? 'Practice & Track'
    : currentPath === '/placement-tools/projects'
    ? 'Project Showcase'
    : currentPath === '/placement-tools/certificate-vault'
    ? 'Certificate Vault'
    : currentPath === '/placement-tools/resume-ats'
    ? 'Resume & ATS Checker'
    : currentPath === '/placement-tools/gd-practice'
    ? 'GD & Communication Practice'
    : currentPath === '/placement-tools/offer-comparison'
    ? 'Offer Comparison'
    : currentPath === '/placement-tools/rejection-insights'
    ? 'Rejection Insights'
    : currentPath === '/interviews'
    ? 'Interview Booking'
    : currentPath === '/alumni'
    ? 'Alumni Connect'
    : currentPath === '/skill-gap'
    ? 'Skill Gap Analyzer'
    : currentPath === '/notifications'
    ? 'Notifications & Digest'
    : currentPath === '/role-hub'
    ? 'Role Hub'
    : currentPath === '/logbook'
    ? 'Internship Logbook'
    : currentPath === '/forum'
    ? 'Doubt Forum'
    : currentPath === '/referrals'
    ? 'Alumni Referrals'
    : currentPath === '/live-drives'
    ? 'Live Drive Tracker'
    : currentPath === '/companies'
    ? 'Company CRM'
    : currentPath === '/rejection-feedback'
    ? 'Rejection Feedback'
    : currentPath === '/chatbot'
    ? 'AI Assistant'
    : currentPath === '/reports'
    ? 'Reports & Exports'
    : currentPath === '/governance'
    ? 'Policy Governance'
    : currentPath === '/super-admin'
    ? 'Super Admin Console'
    : currentPath === '/console-manager'
    ? 'Feature Control Center'
    : isTechDetectiveRoute
    ? 'TechDetective'
    : isCareerStudioRoute
    ? 'Career Studio'
    : isCodeXLabRoute
    ? 'CodeX Lab'
    : PATH_TO_NAV[currentPath]
    ? PATH_TO_NAV[currentPath]
    : isProCoursesRoute || isProCourseDetailsRoute || isCourseEnrollRoute
    ? 'Pro Courses'
    : isInternshipsRoute
    ? 'Internships'
    : isCertificatesRoute
    ? 'Certificates'
    : isSidebarLeaderboard
    ? 'Leaderboard'
    : isSidebarIde
    ? 'Open IDE'
    : isSidebarTests
    ? 'Company Specific Test'
    : isSidebarLabs
    ? 'Labs'
    : isSidebarCourses
    ? 'Courses'
    : portalConfig.showDrives &&
      (isDrivesRoute || isDriveDetailsRoute || (activeTab === 'Drives' && currentPath === '/dashboard'))
    ? 'Drives'
    : 'Dashboard';

  const activeNav =
    currentRole === 'student'
      ? getActiveNavForPath(currentPath, studentProfile.academicYear)
      : staffActiveNav;

  const filteredUpcoming = searchQuery.trim()
    ? UPCOMING_ACTIVITIES.filter((a) =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : UPCOMING_ACTIVITIES;

  async function handleLoginSuccess(payload) {
    const authU = payload?.user || payload?.roleAccount || payload?.authUser;
    const nextRole = authU?.role || payload?.role || 'student';
    sessionStorage.setItem('neopat_demo_auth', 'true');
    sessionStorage.setItem('neopat_demo_role', nextRole);

    if (nextRole !== 'student' && authU) {
      sessionStorage.setItem('neopat_demo_email', authU.email);
      setAuthUser(authU);
      setCurrentRole(nextRole);
      if (payload?.featureAccess) setFeatureAccess(payload.featureAccess);
      setRoleUser({
        ...authU,
        roleLabel: authU.roleLabel || authU.yearLabel || nextRole,
        assignedStudentIds: authU.assignedStudentIds || [],
      });
      setIsAuthenticated(true);
      setActiveTab('Skill');
      if (nextRole === 'super_admin') {
        navigateTo('/super-admin');
      } else if (nextRole === 'console_manager') {
        navigateTo('/console-manager');
      } else {
        navigateTo('/dashboard');
      }
      notify(`Signed in to ITP as ${authU.name} (${authU.roleLabel || authU.yearLabel || nextRole})`);
      await Promise.all([refreshNotifications(), refreshDrives(), refreshFeatureAccess()]);
      return;
    }

    const resolvedStudent =
      (authU && authU.role === 'student' ? authU : null) ||
      payload?.student ||
      resolveStudentByEmail(payload?.email) || {
        ...STUDENT_PROFILE,
        academicYear: 3,
        yearLabel: '3rd Year',
      };
    sessionStorage.setItem('neopat_demo_email', resolvedStudent.email);
    setAuthUser(resolvedStudent);
    setCurrentRole('student');
    setRoleUser(null);
    setStudentProfile(resolvedStudent);
    setFirstYearProgress(loadFirstYearProgress(resolvedStudent.registerNumber));
    setCodexProgress(loadCodexProgress(resolvedStudent.registerNumber));
    setY3CodexProgress(loadThirdYearCodexProgress(resolvedStudent.registerNumber));
    setPortfolio(loadStudentPortfolio(resolvedStudent));
    if (payload?.student || payload?.portfolio) {
      syncProfileData(payload);
    }
    setProCoursesEnrollments(loadProCoursesEnrollment(resolvedStudent.registerNumber));
    setInternshipApplications(loadInternshipApplications(resolvedStudent.registerNumber));
    setCareerState(loadCareerStudioState(resolvedStudent.registerNumber));
    setTechDetectiveState(loadTechDetectiveState(resolvedStudent.registerNumber));
    setIsAuthenticated(true);
    setActiveTab('Skill');
    navigateTo('/dashboard');
    const needsYearChoice =
      authU?.yearConfirmed === false || resolvedStudent?.yearConfirmed === false;
    setShowYearSelectorModal(Boolean(needsYearChoice));
    notify(
      needsYearChoice
        ? 'Welcome to NeoPAT! Please select your Academic Year to personalize your dashboard.'
        : `Signed in as ${resolvedStudent.name} (${resolvedStudent.yearLabel || 'Student'})`
    );
    await Promise.all([refreshNotifications(), refreshDrives()]);
  }

  async function handleConfirmAcademicYear(selectedYear) {
    const yr = Math.min(4, Math.max(1, Number(selectedYear) || 1));
    const meta = getYearStageMeta(yr);
    if (getAuthToken()) {
      const res = await api.updateAcademicYear(yr);
      syncProfileData(res);
    } else {
      setStudentProfile((prev) => ({
        ...prev,
        academicYear: yr,
        yearLabel: meta.shortLabel,
        semester: `Semester ${yr * 2 - 1}`,
        yearConfirmed: true,
      }));
    }
    if (activeCentralStudent) {
      updateCentralStudent(activeCentralStudent.registerNumber, (s) => ({
        ...s,
        academicYear: yr,
        yearLabel: meta.shortLabel,
      }));
    }
    setShowYearSelectorModal(false);
    setActiveTab('Skill');
    navigateTo('/dashboard');
    notify(`Personalized NeoPAT for ${meta.optionLabel} — ${meta.stageTitle}!`);
  }

  function handleLogout() {
    clearAuthToken();
    sessionStorage.removeItem('neopat_demo_auth');
    sessionStorage.removeItem('neopat_demo_email');
    sessionStorage.removeItem('neopat_demo_role');
    setShowYearSelectorModal(false);
    setCurrentRole('student');
    setRoleUser(null);
    setIsAuthenticated(false);
    navigateTo('/login');
  }

  if (!isAuthenticated || currentPath === '/login') {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // Dedicated Full-Page Company Prep Examination Flow Routes
  const companyPrepStudentId = activeCentralStudent?.registerNumber || studentProfile?.registerNumber || 'guest';

  function handleCompanyExamCompleted(result) {
    if (currentRole === 'student' && activeCentralStudent && result) {
      const comp = centralState.companies.find((c) => c.id === result.companyId);
      if (comp) {
        handleCompleteCompanyAssessment(
          activeCentralStudent.registerNumber,
          comp,
          result.correctCount,
          result.totalQuestions
        );
        const catMap = {
          Aptitude: 'aptitude',
          'Logical Reasoning': 'logical',
          'Technical MCQs': 'tech_mcq',
          Coding: 'coding',
          'Programming Concepts': 'concepts',
        };
        const mappedTopic = catMap[result.category];
        if (mappedTopic) {
          const existing = activeCentralStudent.companyPrepProgress?.[comp.id] || [];
          if (!existing.includes(mappedTopic)) {
            handleTogglePrepTopic(activeCentralStudent.registerNumber, comp.id, mappedTopic);
          }
        }
      }
    }
  }

  function handlePracticeExamCompleted(result) {
    if (currentRole !== 'student' || !activeCentralStudent || !result) return;
    const ptTest = getPracticeTestById(result.testId);
    const portal = ptTest?.portal;
    const regNo = activeCentralStudent.registerNumber;
    if (portal === 'aptitude') {
      handleRecordAptitudeTest(regNo, result.testTitle, result.percentage);
    } else if (portal === 'technical') {
      const techId = result.testId === 'pt-tech-dsa' ? 'dsa' : 'fundamentals';
      handleRecordTechAssessment(regNo, techId, result.percentage);
    } else if (portal === 'interview') {
      const mode = result.testId === 'pt-interview-hr' ? 'hr' : 'technical';
      handleRecordInterviewPractice(regNo, mode, result.percentage);
    } else if (portal === 'coding') {
      const xpVal = ptTest?.xpReward || 100;
      updateCentralStudent(regNo, (s) => ({
        ...s,
        codingStats: {
          ...(s.codingStats || {}),
          attempted: (s.codingStats?.attempted || 0) + result.totalQuestions,
          solved: (s.codingStats?.solved || 0) + result.correctCount,
        },
        xp: (s.xp || 0) + xpVal,
        weeklyXp: (s.weeklyXp || 0) + xpVal,
        monthlyXp: (s.monthlyXp || 0) + xpVal,
        lastActiveDaysAgo: 0,
      }));
      notify(`Timed Coding Test completed: ${result.percentage}% (+${xpVal} XP)`);
    }
  }

  function handleRoadmapExamCompleted(result) {
    if (currentRole !== 'student' || !activeCentralStudent || !result) return;
    const rmTest = getRoadmapAssessmentById(result.testId);
    if (!rmTest) return;
    handleSubmitRoadmapAssessment(activeCentralStudent.registerNumber, rmTest.milestoneId, {
      milestoneId: rmTest.milestoneId,
      scorePct: result.percentage,
      correct: result.correctCount,
      total: result.totalQuestions,
      passed: result.passed,
      xp: rmTest.xpReward || 45,
      weakTopics: result.weakTopics || [],
      timestamp: Date.now(),
    });
  }

  // Match /roadmap/milestone/:milestoneId/practice/:activityId/:stage (activity-level timed practice)
  const roadmapPracticeExamMatch = currentPath.match(/^\/roadmap\/milestone\/([^/]+)\/practice\/([^/]+)\/(instructions|system-check|exam|submit|result|review)$/);
  if (roadmapPracticeExamMatch) {
    const [, milestoneId, activityId, stage] = roadmapPracticeExamMatch;
    const test = getRoadmapPracticeExam(milestoneId, activityId);
    const roadmapBadge = { initials: 'RM', color: '#2563eb' };
    const baseActivityPath = `/roadmap/milestone/${milestoneId}/practice/${activityId}`;

    const handleActivityExamCompleted = (result) => {
      if (currentRole !== 'student' || !activeCentralStudent || !result) return;
      const roadmapState = getAdvancedRoadmapState(activeCentralStudent);
      const ms = roadmapState?.milestones?.find((m) => m.id === milestoneId);
      const act = ms?.practiceItems?.find((p) => p.id === activityId);
      if (act) {
        handleCompletePracticeItem(
          activeCentralStudent.registerNumber,
          milestoneId,
          act,
          { correct: result.correctCount, total: result.totalQuestions, timeSec: result.timeTakenSeconds },
          { examScore: result.percentage }
        );
      }
    };

    if (stage === 'instructions') {
      return (
        <TestInstructions
          test={test}
          company={roadmapBadge}
          onBack={() => navigateTo(baseActivityPath)}
          onProceed={() => navigateTo(`${baseActivityPath}/system-check`)}
        />
      );
    }

    if (stage === 'system-check') {
      return (
        <SystemCheck
          test={test}
          company={roadmapBadge}
          studentId={companyPrepStudentId}
          onBack={() => navigateTo(`${baseActivityPath}/instructions`)}
          onStartExam={() => navigateTo(`${baseActivityPath}/exam`)}
        />
      );
    }

    if (stage === 'exam') {
      return (
        <>
          <CompanyExamPage
            test={test}
            studentId={companyPrepStudentId}
            onTestCompleted={handleActivityExamCompleted}
            onRequestSubmitPage={() => navigateTo(`${baseActivityPath}/submit`)}
            onRedirectToResult={() => navigateTo(`${baseActivityPath}/result`)}
            onBackToPrep={() => navigateTo(baseActivityPath)}
            onNotify={notify}
          />
          {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
        </>
      );
    }

    if (stage === 'submit') {
      return (
        <SubmitConfirmationPage
          test={test}
          studentId={companyPrepStudentId}
          onContinueTest={() => navigateTo(`${baseActivityPath}/exam`)}
          onTestCompleted={handleActivityExamCompleted}
          onRedirectToResult={() => navigateTo(`${baseActivityPath}/result`)}
          onBackToPrep={() => navigateTo(baseActivityPath)}
        />
      );
    }

    if (stage === 'result') {
      const result = test ? getTestResult(companyPrepStudentId, test.id) : null;
      return (
        <TestResult
          test={test}
          result={result}
          backLabel="Continue Roadmap"
          onBackToPrep={() => navigateTo(`/roadmap/milestone/${milestoneId}/practice`)}
          onRetakeTest={() => {
            if (test) clearExamSessionForRetake(companyPrepStudentId, test.id);
            navigateTo(`${baseActivityPath}/instructions`);
          }}
          onViewQuestionReview={() => navigateTo(`${baseActivityPath}/review`)}
        />
      );
    }

    if (stage === 'review') {
      const result = test ? getTestResult(companyPrepStudentId, test.id) : null;
      return (
        <QuestionReviewPage
          result={result}
          onBackToResult={() => navigateTo(`${baseActivityPath}/result`)}
          onBackToPrep={() => navigateTo(`/roadmap/milestone/${milestoneId}/practice`)}
        />
      );
    }
  }

  // Match /roadmap/:milestoneId... -> /roadmap/assessment/:assessmentId/:stage
  const roadmapExamMatch = currentPath.match(/^\/roadmap\/assessment\/([^/]+)\/(instructions|system-check|exam|submit|result|review)$/);
  if (roadmapExamMatch) {
    const [, assessmentId, stage] = roadmapExamMatch;
    const test = getRoadmapAssessmentById(assessmentId);
    const roadmapBadge = { initials: 'RM', color: '#2563eb' };
    const backToAssess = test ? `/roadmap/milestone/${test.milestoneId}/assess` : '/roadmap';

    if (stage === 'instructions') {
      return (
        <TestInstructions
          test={test}
          company={roadmapBadge}
          onBack={() => navigateTo(backToAssess)}
          onProceed={() => navigateTo(`/roadmap/assessment/${assessmentId}/system-check`)}
        />
      );
    }

    if (stage === 'system-check') {
      return (
        <SystemCheck
          test={test}
          company={roadmapBadge}
          studentId={companyPrepStudentId}
          onBack={() => navigateTo(`/roadmap/assessment/${assessmentId}/instructions`)}
          onStartExam={() => navigateTo(`/roadmap/assessment/${assessmentId}/exam`)}
        />
      );
    }

    if (stage === 'exam') {
      return (
        <>
          <CompanyExamPage
            test={test}
            studentId={companyPrepStudentId}
            onTestCompleted={handleRoadmapExamCompleted}
            onRequestSubmitPage={(id) => navigateTo(`/roadmap/assessment/${id}/submit`)}
            onRedirectToResult={(id) => navigateTo(`/roadmap/assessment/${id}/result`)}
            onBackToPrep={() => navigateTo(backToAssess)}
            onNotify={notify}
          />
          {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
        </>
      );
    }

    if (stage === 'submit') {
      return (
        <SubmitConfirmationPage
          test={test}
          studentId={companyPrepStudentId}
          onContinueTest={() => navigateTo(`/roadmap/assessment/${assessmentId}/exam`)}
          onTestCompleted={handleRoadmapExamCompleted}
          onRedirectToResult={(id) => navigateTo(`/roadmap/assessment/${id}/result`)}
          onBackToPrep={() => navigateTo(backToAssess)}
        />
      );
    }

    if (stage === 'result') {
      const result = getTestResult(companyPrepStudentId, test?.id || assessmentId);
      return (
        <TestResult
          test={test}
          result={result}
          backLabel="Continue to Analyse"
          onBackToPrep={() => navigateTo(test ? `/roadmap/milestone/${test.milestoneId}/analyse` : '/roadmap')}
          onRetakeTest={() => {
            clearExamSessionForRetake(companyPrepStudentId, test?.id || assessmentId);
            navigateTo(`/roadmap/assessment/${assessmentId}/instructions`);
          }}
          onViewQuestionReview={() => navigateTo(`/roadmap/assessment/${assessmentId}/review`)}
        />
      );
    }

    if (stage === 'review') {
      const result = getTestResult(companyPrepStudentId, test?.id || assessmentId);
      return (
        <QuestionReviewPage
          result={result}
          onBackToResult={() => navigateTo(`/roadmap/assessment/${assessmentId}/result`)}
          onBackToPrep={() => navigateTo(backToAssess)}
        />
      );
    }
  }

  // Match /practice-tracker/test/:testId/:stage (shared centralized exam engine)
  const practiceExamMatch = currentPath.match(/^\/practice-tracker\/test\/([^/]+)\/(instructions|system-check|exam|submit|result|review)$/);
  if (practiceExamMatch) {
    const [, testId, stage] = practiceExamMatch;
    const test = getPracticeTestById(testId);
    const practiceBadge = { initials: 'PT', color: '#2563eb' };

    if (stage === 'instructions') {
      return (
        <TestInstructions
          test={test}
          company={practiceBadge}
          onBack={() => navigateTo('/practice-tracker')}
          onProceed={() => navigateTo(`/practice-tracker/test/${testId}/system-check`)}
        />
      );
    }

    if (stage === 'system-check') {
      return (
        <SystemCheck
          test={test}
          company={practiceBadge}
          studentId={companyPrepStudentId}
          onBack={() => navigateTo(`/practice-tracker/test/${testId}/instructions`)}
          onStartExam={() => navigateTo(`/practice-tracker/test/${testId}/exam`)}
        />
      );
    }

    if (stage === 'exam') {
      return (
        <>
          <CompanyExamPage
            test={test}
            studentId={companyPrepStudentId}
            onTestCompleted={handlePracticeExamCompleted}
            onRequestSubmitPage={(id) => navigateTo(`/practice-tracker/test/${id}/submit`)}
            onRedirectToResult={(id) => navigateTo(`/practice-tracker/test/${id}/result`)}
            onBackToPrep={() => navigateTo('/practice-tracker')}
            onNotify={notify}
          />
          {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
        </>
      );
    }

    if (stage === 'submit') {
      return (
        <SubmitConfirmationPage
          test={test}
          studentId={companyPrepStudentId}
          onContinueTest={() => navigateTo(`/practice-tracker/test/${testId}/exam`)}
          onTestCompleted={handlePracticeExamCompleted}
          onRedirectToResult={(id) => navigateTo(`/practice-tracker/test/${id}/result`)}
          onBackToPrep={() => navigateTo('/practice-tracker')}
        />
      );
    }

    if (stage === 'result') {
      const result = getTestResult(companyPrepStudentId, testId);
      return (
        <TestResult
          test={test}
          result={result}
          onBackToPrep={() => navigateTo('/practice-tracker')}
          onRetakeTest={() => {
            clearExamSessionForRetake(companyPrepStudentId, testId);
            navigateTo(`/practice-tracker/test/${testId}/instructions`);
          }}
          onViewQuestionReview={() => navigateTo(`/practice-tracker/test/${testId}/review`)}
        />
      );
    }

    if (stage === 'review') {
      const result = getTestResult(companyPrepStudentId, testId);
      return (
        <QuestionReviewPage
          result={result}
          onBackToResult={() => navigateTo(`/practice-tracker/test/${testId}/result`)}
          onBackToPrep={() => navigateTo('/practice-tracker')}
        />
      );
    }
  }

  // Match /practice-tracker/coding/:problemId (dedicated full-page coding preview)
  const practiceCodingMatch = currentPath.match(/^\/practice-tracker\/coding\/([^/]+)$/);
  if (practiceCodingMatch && centralState.gamificationConfig?.featureVisibility?.practiceTracker !== false) {
    const problemId = decodeURIComponent(practiceCodingMatch[1]);
    return (
      <>
        <CodingPracticePage
          problemId={problemId}
          studentId={companyPrepStudentId}
          onBack={() => navigateTo('/practice-tracker')}
          onStartTimedTest={(testId) =>
            navigateTo(`/practice-tracker/test/${testId || 'pt-coding-1'}/instructions`)
          }
          onSubmitSolution={(prob, lang) =>
            activeCentralStudent &&
            handleRecordCodingSolve(activeCentralStudent.registerNumber, prob, lang)
          }
          onNotify={notify}
        />
        {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
      </>
    );
  }

  // Match /roadmap/milestone/:milestoneId/practice/:activityId (dedicated full-page practice preview)
  const roadmapPracticeActivityMatch = currentPath.match(/^\/roadmap\/milestone\/([^/]+)\/practice\/([^/]+)$/);
  if (
    roadmapPracticeActivityMatch &&
    centralState.gamificationConfig?.featureVisibility?.personalizedRoadmap !== false &&
    activeCentralStudent
  ) {
    const [, milestoneId, activityId] = roadmapPracticeActivityMatch;
    const roadmapState = getAdvancedRoadmapState(
      activeCentralStudent,
      centralState.gamificationConfig?.roadmapPassingScore ?? null
    );
    const milestone = roadmapState?.milestones?.find((m) => m.id === milestoneId);
    if (milestone) {
      return (
        <>
          <RoadmapPracticeActivityPage
            roadmap={roadmapState}
            milestone={milestone}
            activityId={activityId}
            onCompletePracticeItem={(mId, pItem, stats, ev) =>
              handleCompletePracticeItem(activeCentralStudent.registerNumber, mId, pItem, stats, ev)
            }
            onNavigate={navigateTo}
          />
          {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
        </>
      );
    }
  }

  // Match /company-prep/:companyId/practice/:topicId (and optional /:stage)
  const practiceTopicMatch = currentPath.match(/^\/company-prep\/([^/]+)\/practice\/([^/]+)(?:\/(instructions|system-check|submit|result|review))?$/);
  if (practiceTopicMatch) {
    const [, companyId, topicId, stage] = practiceTopicMatch;
    const test = getCompanyPracticeTest(companyId, topicId);
    const comp = centralState.companies.find((c) => c.id === companyId);
    const basePracticePath = `/company-prep/${companyId}/practice/${topicId}`;

    if (stage === 'instructions') {
      return (
        <TestInstructions
          test={test}
          company={comp}
          onBack={() => navigateTo('/company-prep')}
          onProceed={() => navigateTo(`${basePracticePath}/system-check`)}
        />
      );
    }

    if (stage === 'system-check') {
      return (
        <SystemCheck
          test={test}
          company={comp}
          studentId={companyPrepStudentId}
          onBack={() => navigateTo(`${basePracticePath}/instructions`)}
          onStartExam={() => navigateTo(basePracticePath)}
        />
      );
    }

    if (stage === 'submit') {
      return (
        <SubmitConfirmationPage
          test={test}
          studentId={companyPrepStudentId}
          onContinueTest={() => navigateTo(basePracticePath)}
          onTestCompleted={handleCompanyExamCompleted}
          onRedirectToResult={() => navigateTo(`${basePracticePath}/result`)}
          onBackToPrep={() => navigateTo('/company-prep')}
        />
      );
    }

    if (stage === 'result') {
      const result = test ? getTestResult(companyPrepStudentId, test.id) : null;
      return (
        <TestResult
          test={test}
          result={result}
          onBackToPrep={() => navigateTo('/company-prep')}
          onRetakeTest={() => {
            if (test) clearExamSessionForRetake(companyPrepStudentId, test.id);
            navigateTo(`${basePracticePath}/instructions`);
          }}
          onViewQuestionReview={() => navigateTo(`${basePracticePath}/review`)}
        />
      );
    }

    if (stage === 'review') {
      const result = test ? getTestResult(companyPrepStudentId, test.id) : null;
      return (
        <QuestionReviewPage
          result={result}
          onBackToResult={() => navigateTo(`${basePracticePath}/result`)}
          onBackToPrep={() => navigateTo('/company-prep')}
        />
      );
    }

    // Default: Dedicated Full-Page 3-Column Practice Test Interface
    return (
      <>
        <CompanyPracticeTestPage
          test={test}
          company={comp}
          studentId={companyPrepStudentId}
          onTestCompleted={handleCompanyExamCompleted}
          onRequestSubmitPage={() => navigateTo(`${basePracticePath}/submit`)}
          onRedirectToResult={() => navigateTo(`${basePracticePath}/result`)}
          onBackToPrep={() => navigateTo('/company-prep')}
          onNotify={notify}
        />
        {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
      </>
    );
  }

  // Match /company-prep/test/:testId/:stage
  const examRouteMatch = currentPath.match(/^\/company-prep\/test\/([^/]+)\/(instructions|system-check|exam|submit|result|review)$/);
  if (examRouteMatch) {
    const [, testId, stage] = examRouteMatch;
    const test = getTestById(testId);
    const comp = centralState.companies.find((c) => c.id === test?.companyId);

    if (stage === 'instructions') {
      return (
        <TestInstructions
          test={test}
          company={comp}
          onBack={() => navigateTo('/company-prep/tests')}
          onProceed={() => navigateTo(`/company-prep/test/${testId}/system-check`)}
        />
      );
    }

    if (stage === 'system-check') {
      return (
        <SystemCheck
          test={test}
          company={comp}
          studentId={companyPrepStudentId}
          onBack={() => navigateTo(`/company-prep/test/${testId}/instructions`)}
          onStartExam={() => navigateTo(`/company-prep/test/${testId}/exam`)}
        />
      );
    }

    if (stage === 'exam') {
      return (
        <>
          <CompanyExamPage
            test={test}
            studentId={companyPrepStudentId}
            onTestCompleted={handleCompanyExamCompleted}
            onRequestSubmitPage={(id) => navigateTo(`/company-prep/test/${id}/submit`)}
            onRedirectToResult={(id) => navigateTo(`/company-prep/test/${id}/result`)}
            onBackToPrep={() => navigateTo('/company-prep')}
            onNotify={notify}
          />
          {toastMessage && <div className="np-toast" style={{ zIndex: 999 }}>{toastMessage}</div>}
        </>
      );
    }

    if (stage === 'submit') {
      return (
        <SubmitConfirmationPage
          test={test}
          studentId={companyPrepStudentId}
          onContinueTest={() => navigateTo(`/company-prep/test/${testId}/exam`)}
          onTestCompleted={handleCompanyExamCompleted}
          onRedirectToResult={(id) => navigateTo(`/company-prep/test/${id}/result`)}
          onBackToPrep={() => navigateTo('/company-prep')}
        />
      );
    }

    if (stage === 'result') {
      const result = getTestResult(companyPrepStudentId, testId);
      return (
        <TestResult
          test={test}
          result={result}
          onBackToPrep={() => navigateTo('/company-prep')}
          onRetakeTest={() => {
            clearExamSessionForRetake(companyPrepStudentId, testId);
            navigateTo(`/company-prep/test/${testId}/instructions`);
          }}
          onViewQuestionReview={() => navigateTo(`/company-prep/test/${testId}/review`)}
        />
      );
    }

    if (stage === 'review') {
      const result = getTestResult(companyPrepStudentId, testId);
      return (
        <QuestionReviewPage
          result={result}
          onBackToResult={() => navigateTo(`/company-prep/test/${testId}/result`)}
          onBackToPrep={() => navigateTo('/company-prep')}
        />
      );
    }
  }

  const headerActor = currentRole !== 'student' && roleUser ? roleUser : studentProfile;

  return (
    <div className="app-shell">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        academicYear={studentProfile.academicYear || 3}
        userRole={currentRole}
        featureVisibility={centralState.gamificationConfig?.featureVisibility || {}}
        routeRestrictions={featureAccess?.routeRestrictions || {}}
        userPermissions={authUser?.permissions || roleUser?.permissions || []}
      />

      <div className="app-main">
        <Header
          student={headerActor}
          userRole={currentRole}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={combinedNotifications}
          onMarkAllRead={handleMarkAllRead}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenProfileModal={() => {
            if (currentRole === 'student') navigateTo('/profile');
            else notify(`${headerActor.name} — ${headerActor.roleLabel}`);
          }}
          onOpenYearSelector={() => setShowYearSelectorModal(true)}
          onOpenCertificates={() => {
            if (currentRole === 'student') navigateTo('/placement-tools/certificate-vault');
            else navigateTo('/gamification');
          }}
          certificatesCount={STUDENT_CERTIFICATES.length}
          onLogout={handleLogout}
          onNotify={notify}
        />

        <main className="dashboard-content">
          {featureAccess?.maintenanceMode && !['super_admin', 'console_manager'].includes(currentRole) ? (
            <section className="np-card" role="alert" style={{ padding: 28, borderLeft: '4px solid #d97706' }}>
              <h2 style={{ fontSize: 20, marginBottom: 8 }}>ITP Scheduled Maintenance</h2>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 14 }}>
                {featureAccess.maintenanceMessage || 'ITP is undergoing scheduled maintenance. Please check back shortly.'}
              </p>
              <button type="button" className="np-btn-primary" onClick={refreshFeatureAccess}>
                Check Status
              </button>
            </section>
          ) : !['super_admin', 'console_manager'].includes(currentRole) && featureAccess?.routeRestrictions?.[activeNav] ? (
            <section className="np-card" role="alert" style={{ padding: 24, borderLeft: '4px solid #dc2626' }}>
              <h2 style={{ fontSize: 18, marginBottom: 6 }}>
                {featureAccess.routeRestrictions[activeNav].moduleName} is Currently Restricted
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
                {featureAccess.routeRestrictions[activeNav].reason}
              </p>
              <button type="button" className="np-btn-primary" onClick={() => navigateTo('/dashboard')}>
                Return to Dashboard
              </button>
            </section>
          ) : !isRouteAllowed(currentPath, currentRole) ? (
            <section className="np-card" role="alert" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, marginBottom: 6 }}>Access restricted</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                This portal is not available for your current role.
              </p>
              <button type="button" className="np-btn-primary" onClick={() => navigateTo('/dashboard')}>
                Return to Dashboard
              </button>
            </section>
          ) : currentRole === 'student' && !isPathAllowedForStudentYear(currentPath, studentProfile.academicYear) ? (
            <section className="np-card" role="alert" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, marginBottom: 6 }}>Feature Allocated to Another Academic Stage</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
                Your NeoPAT workspace is personalized for <strong>{getYearStageMeta(studentProfile.academicYear).optionLabel} ({getYearStageMeta(studentProfile.academicYear).stageTitle})</strong>. This module unlocks in another academic year.
              </p>
              <button type="button" className="np-btn-primary" onClick={() => navigateTo('/dashboard')}>
                Return to My {getYearStageMeta(studentProfile.academicYear).shortLabel} Dashboard
              </button>
            </section>
          ) : currentPath === '/readiness' && centralState.gamificationConfig?.featureVisibility?.readinessScore !== false ? (
            <PlacementReadinessPage
              role={currentRole}
              currentStudent={activeCentralStudent}
              allStudents={centralState.students}
              assignedStudentIds={roleUser?.assignedStudentIds || []}
              onUpdateStudent={updateCentralStudent}
              onNavigate={navigateTo}
              onNotify={notify}
            />
          ) : currentPath === '/eligibility' && centralState.gamificationConfig?.featureVisibility?.eligibilityMatcher !== false ? (
            <EligibilityMatcherPage
              role={currentRole}
              currentStudent={activeCentralStudent}
              allStudents={centralState.students}
              assignedStudentIds={roleUser?.assignedStudentIds || []}
              companies={centralState.companies}
              customAlerts={centralState.customAlerts}
              readAlertIds={centralState.readAlertIds}
              onMarkAlertRead={handleMarkAlertRead}
              onSaveCompany={handleSaveCompany}
              onAddCompany={handleAddCompany}
              onNavigate={navigateTo}
              onNotify={notify}
            />
          ) : currentPath === '/gamification' && centralState.gamificationConfig?.featureVisibility?.gamification !== false ? (
            <GamificationPage
              role={currentRole}
              currentStudent={activeCentralStudent}
              allStudents={centralState.students}
              assignedStudentIds={roleUser?.assignedStudentIds || []}
              gamificationConfig={centralState.gamificationConfig}
              onUpdateGamificationConfig={(updater) =>
                updateCentral((prev) => ({
                  ...prev,
                  gamificationConfig: updater(prev.gamificationConfig),
                }))
              }
              onRestoreStreak={handleRestoreStreak}
              onAwardActivityXp={handleAwardActivityXp}
              onClaimQuest={handleClaimQuest}
              onClaimMilestone={handleClaimStreakMilestone}
              onNavigate={navigateTo}
              onNotify={notify}
            />
          ) : currentPath.startsWith('/roadmap') && centralState.gamificationConfig?.featureVisibility?.personalizedRoadmap !== false ? (
            (() => {
              const roadmapState = activeCentralStudent
                ? getAdvancedRoadmapState(activeCentralStudent, centralState.gamificationConfig?.roadmapPassingScore ?? null)
                : null;

              if (currentPath === '/roadmap/analytics') {
                return (
                  <RoadmapAnalyticsPage
                    roadmap={roadmapState}
                    student={activeCentralStudent}
                    onNavigate={navigateTo}
                  />
                );
              }

              const msMatch = currentPath.match(/^\/roadmap\/milestone\/([^/]+)(?:\/(learn|practice|assess|analyse))?(?:\/([^/]+))?$/);
              if (msMatch && roadmapState) {
                const [, milestoneId, section, subId] = msMatch;
                const milestone = roadmapState.milestones.find((m) => m.id === milestoneId);

                if (section === 'learn') {
                  return (
                    <RoadmapLearnPage
                      roadmap={roadmapState}
                      milestone={milestone}
                      onCompleteLearnItem={(item) =>
                        activeCentralStudent && handleCompleteLearnItem(activeCentralStudent.registerNumber, item)
                      }
                      onNavigate={navigateTo}
                    />
                  );
                }
                if (section === 'practice' && subId) {
                  return (
                    <RoadmapPracticeActivityPage
                      roadmap={roadmapState}
                      milestone={milestone}
                      activityId={subId}
                      onCompletePracticeItem={(mId, pItem, stats, ev) =>
                        activeCentralStudent &&
                        handleCompletePracticeItem(activeCentralStudent.registerNumber, mId, pItem, stats, ev)
                      }
                      onNavigate={navigateTo}
                    />
                  );
                }
                if (section === 'practice') {
                  return (
                    <RoadmapPracticeListPage
                      roadmap={roadmapState}
                      milestone={milestone}
                      onNavigate={navigateTo}
                    />
                  );
                }
                if (section === 'assess') {
                  return (
                    <RoadmapAssessPage
                      roadmap={roadmapState}
                      milestone={milestone}
                      studentId={companyPrepStudentId}
                      onNavigate={navigateTo}
                    />
                  );
                }
                if (section === 'analyse') {
                  return (
                    <RoadmapAnalysePage
                      roadmap={roadmapState}
                      milestone={milestone}
                      studentId={companyPrepStudentId}
                      onConfirmAnalysis={(mId, mObj) =>
                        activeCentralStudent && handleConfirmRoadmapAnalysis(activeCentralStudent.registerNumber, mId, mObj)
                      }
                      onNavigate={navigateTo}
                    />
                  );
                }
                return (
                  <RoadmapMilestonePage
                    roadmap={roadmapState}
                    milestone={milestone}
                    onNavigate={navigateTo}
                  />
                );
              }

              return (
                <PersonalizedRoadmapPage
                  role={currentRole}
                  currentStudent={activeCentralStudent}
                  allStudents={centralState.students}
                  assignedStudentIds={roleUser?.assignedStudentIds || []}
                  passingThresholdOverride={centralState.gamificationConfig?.roadmapPassingScore ?? null}
                  onUpdatePassingThreshold={handleUpdatePassingThreshold}
                  onNavigate={navigateTo}
                  onNotify={notify}
                />
              );
            })()
          ) : currentPath === '/company-prep' && centralState.gamificationConfig?.featureVisibility?.companyPrepHub !== false ? (
            <CompanyPrepHubPage
              role={currentRole}
              currentStudent={activeCentralStudent}
              companies={centralState.companies}
              onTogglePrepTopic={handleTogglePrepTopic}
              onCompleteAssessment={handleCompleteCompanyAssessment}
              onSaveCompany={handleSaveCompany}
              onStartTestFlow={(testId) => navigateTo(`/company-prep/test/${testId}/instructions`)}
              onViewTestResult={(testId) => navigateTo(`/company-prep/test/${testId}/result`)}
              onStartPracticeTopic={(companyId, topicId) =>
                navigateTo(`/company-prep/${companyId}/practice/${topicId}/instructions`)
              }
              onViewPracticeResult={(companyId, topicId) =>
                navigateTo(`/company-prep/${companyId}/practice/${topicId}/result`)
              }
              onOpenAllTestsPage={() => navigateTo('/company-prep/tests')}
              onNotify={notify}
            />
          ) : currentPath === '/company-prep/tests' && centralState.gamificationConfig?.featureVisibility?.companyPrepHub !== false ? (
            <AvailableTestsPage
              companies={centralState.companies}
              studentId={companyPrepStudentId}
              onBackToDashboard={() => navigateTo('/company-prep')}
              onStartTestFlow={(testId) => navigateTo(`/company-prep/test/${testId}/instructions`)}
              onViewTestResult={(testId) => navigateTo(`/company-prep/test/${testId}/result`)}
            />
          ) : currentPath === '/practice-tracker' && centralState.gamificationConfig?.featureVisibility?.practiceTracker !== false ? (
            <PracticeTrackerPage
              role={currentRole}
              currentStudent={activeCentralStudent}
              allStudents={centralState.students}
              assignedStudentIds={roleUser?.assignedStudentIds || []}
              onOpenCodingProblem={(probId) => navigateTo(`/practice-tracker/coding/${probId}`)}
              onStartTestFlow={(testId) => navigateTo(`/practice-tracker/test/${testId}/instructions`)}
              onViewTestResult={(testId) => navigateTo(`/practice-tracker/test/${testId}/result`)}
              onRecordCodingSolve={handleRecordCodingSolve}
              onRecordAptitudeTest={handleRecordAptitudeTest}
              onRecordTechAssessment={handleRecordTechAssessment}
              onRecordInterviewPractice={handleRecordInterviewPractice}
              onNotify={notify}
            />
          ) : ['/readiness', '/eligibility', '/gamification', '/roadmap', '/company-prep', '/practice-tracker'].includes(currentPath) || currentPath.startsWith('/practice-tracker/coding/') ? (
            <div className="np-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, marginBottom: 6 }}>Module Disabled by Administrator</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                This feature has been temporarily hidden in Admin Feature Visibility settings.
              </p>
              <button type="button" className="np-btn-primary" onClick={() => navigateTo('/dashboard')}>
                Return to Dashboard
              </button>
            </div>
          ) : currentPath === '/placement-tools/projects' ? (
            <ProjectShowcase student={studentProfile} onNotify={notify} />
          ) : currentPath === '/placement-tools/certificate-vault' ? (
            <CertificateVault student={studentProfile} onNotify={notify} />
          ) : currentPath === '/placement-tools/resume-ats' ? (
            <ResumeATS student={studentProfile} onNotify={notify} />
          ) : currentPath === '/placement-tools/gd-practice' ? (
            <GDPractice student={studentProfile} onNotify={notify} />
          ) : currentPath === '/placement-tools/offer-comparison' ? (
            <OfferComparison student={studentProfile} onNotify={notify} />
          ) : currentPath === '/placement-tools/rejection-insights' ? (
            <RejectionInsights student={studentProfile} onNotify={notify} />
          ) : currentPath === '/aptitude' ? (
            <AptitudePracticePage
              student={activeCentralStudent || studentProfile}
              onRecordAptitudeTest={handleRecordAptitudeTest}
              onNotify={notify}
            />
          ) : currentPath === '/communication' ? (
            <CommunicationPracticePage
              student={activeCentralStudent || studentProfile}
              onRecordCommunication={(regNo, pct) => handleRecordInterviewPractice(regNo, 'hr', pct)}
              onNotify={notify}
            />
          ) : currentPath === '/hackathons' ? (
            <HackathonsCalendarPage
              student={studentProfile}
              portfolio={portfolio}
              onSyncProfileData={syncProfileData}
              onNotify={notify}
            />
          ) : currentPath === '/dsa-practice' ? (
            <DSAPracticePage
              student={activeCentralStudent || studentProfile}
              onOpenCodingProblem={(probId) => navigateTo(`/practice-tracker/coding/${probId}`)}
              onRecordCodingSolve={handleRecordCodingSolve}
              onNavigate={navigateTo}
            />
          ) : currentPath === '/resume-builder' ? (
            <ResumeBuilderPage
              student={studentProfile}
              portfolio={portfolio}
              academicYear={studentProfile.academicYear}
              onNavigate={navigateTo}
              onNotify={notify}
            />
          ) : currentPath === '/applications' ? (
            <PlacementApplicationsPage
              student={studentProfile}
              portfolio={portfolio}
              drivesCatalog={drivesCatalog}
              onApplyDrive={handleConfirmDriveApply}
              onNavigate={navigateTo}
            />
          ) : currentPath === '/placement-cell' ? (
            <PlacementCellDashboardPage
              student={studentProfile}
              centralStudent={activeCentralStudent}
              allStudents={centralState.students}
              companies={centralState.companies}
              drivesCatalog={drivesCatalog}
              onNavigate={navigateTo}
            />
          ) : currentPath === '/interviews' ? (
            <InterviewBookingPage
              userRole={currentRole === 'student' ? 'student' : currentRole === 'admin' ? 'admin' : 'faculty'}
              globalSearch={searchQuery}
              onNotify={notify}
              onRefreshNotifications={refreshNotifications}
            />
          ) : currentPath === '/alumni' ? (
            <AlumniConnectPage
              user={authUser || { ...studentProfile, role: currentRole }}
              globalSearch={searchQuery}
              onNotify={notify}
              onRefreshNotifications={refreshNotifications}
            />
          ) : currentPath === '/skill-gap' ? (
            <SkillGapAnalyzerPage
              userRole={currentRole}
              portfolio={portfolio}
              onSyncProfileData={syncProfileData}
              onNotify={notify}
              onRefreshNotifications={refreshNotifications}
            />
          ) : currentPath === '/notifications' ? (
            <NotificationsDigestPage
              onNavigate={navigateTo}
              onNotify={notify}
              onSyncNotifications={(list) => setNotifications(list)}
            />
          ) : currentPath === '/role-hub' && currentRole !== 'student' ? (
            <RolePortalPage
              user={authUser || { ...roleUser, role: currentRole === 'admin' ? 'admin' : 'faculty' }}
              onNavigate={navigateTo}
              onNotify={notify}
              onRefreshDrives={refreshDrives}
            />
          ) : currentPath === '/logbook' ? (
            <InternshipLogbookPage user={studentProfile} userRole={currentRole} onNotify={notify} />
          ) : currentPath === '/forum' ? (
            <DoubtForumPage user={studentProfile} userRole={currentRole} onNotify={notify} />
          ) : currentPath === '/referrals' ? (
            <AlumniReferralsPage user={studentProfile} userRole={currentRole} onNotify={notify} />
          ) : currentPath === '/live-drives' ? (
            <LiveDriveTrackerPage user={studentProfile} userRole={currentRole} onNotify={notify} />
          ) : currentPath === '/companies' ? (
            <CompanyCrmPage userRole={currentRole} onNotify={notify} />
          ) : currentPath === '/rejection-feedback' ? (
            <RejectionFeedbackPage user={studentProfile} userRole={currentRole} onNotify={notify} />
          ) : currentPath === '/chatbot' ? (
            <PlacementChatbotPage />
          ) : currentPath === '/reports' && currentRole !== 'student' ? (
            <ReportsExportsPage user={roleUser || studentProfile} onNotify={notify} />
          ) : currentPath === '/governance' && ['admin', 'super_admin'].includes(currentRole) ? (
            <AdminGovernancePage onNotify={notify} />
          ) : currentPath === '/super-admin' && currentRole === 'super_admin' ? (
            <SuperAdminDashboard onNotify={notify} onRefreshGlobal={refreshFeatureAccess} />
          ) : currentPath === '/console-manager' && ['console_manager', 'super_admin'].includes(currentRole) ? (
            <ConsoleManagerDashboard onNotify={notify} onRefreshGlobal={refreshFeatureAccess} />
          ) : currentRole === 'alumni' ? (
            <AlumniConnectPage
              user={authUser || { ...roleUser, role: 'alumni' }}
              globalSearch={searchQuery}
              onNotify={notify}
              onRefreshNotifications={refreshNotifications}
            />
          ) : currentRole !== 'student' ? (
            <RolePortalOverview
              roleUser={roleUser}
              allStudents={centralState.students}
              companies={centralState.companies}
              gamificationConfig={centralState.gamificationConfig}
              onToggleFeatureVisibility={handleToggleFeatureVisibility}
              onResetDemoData={handleResetDemoData}
              onNavigate={navigateTo}
            />
          ) : Number(studentProfile.academicYear) === 4 && isTechDetectiveRoute ? (
            <TechDetectivePage
              student={studentProfile}
              tdState={techDetectiveState}
              onUpdateTdState={updateTechDetectiveState}
              onNotify={notify}
            />
          ) : Number(studentProfile.academicYear) === 3 && isCareerStudioRoute ? (
            <CareerStudioPage
              routeCareerId={routeCareerId}
              student={studentProfile}
              portfolio={portfolio}
              careerState={careerState}
              onSelectCareer={handleSelectCareer}
              onClearCareerView={() => navigateTo('/career-studio')}
              onToggleLesson={handleToggleLesson}
              onCompleteExercise={handleCompleteExercise}
              onSaveQuizScore={handleSaveQuizScore}
              onToggleModuleComplete={handleToggleModuleComplete}
              onToggleCourseComplete={handleToggleCareerCourse}
              onSubmitProject={handleSubmitCareerProject}
              onSubmitCapstone={handleSubmitCareerCapstone}
              onToggleCertComplete={handleToggleCareerCert}
              onNavigate={navigateTo}
            />
          ) : isCodeXLabRoute && portalConfig.showCodeXLab && Number(studentProfile.academicYear) === 3 ? (
            <ThirdYearCodeXLabPage
              progress={y3CodexProgress}
              onSelectStation={(stationId) =>
                updateY3CodexProgress((prev) => ({ ...prev, lastStationId: stationId }))
              }
              onCompleteMission={(missionId) => {
                updateY3CodexProgress(
                  (prev) => ({
                    ...prev,
                    completedMissions: (prev.completedMissions || []).includes(missionId)
                      ? prev.completedMissions
                      : [...(prev.completedMissions || []), missionId],
                  }),
                  'lab',
                  `y3codex:${missionId}`
                );
                notify(`Third-Year Engineering ${missionId.toUpperCase()} completed!`);
              }}
            />
          ) : isCodeXLabRoute && portalConfig.showCodeXLab ? (
            <CodeXLabPage
              progress={codexProgress}
              onSelectStation={(stationId) =>
                updateCodexProgress((prev) => ({ ...prev, lastStationId: stationId }))
              }
              onCompleteMission={(missionId) => {
                updateCodexProgress(
                  (prev) => ({
                    ...prev,
                    completedMissions: (prev.completedMissions || []).includes(missionId)
                      ? prev.completedMissions
                      : [...(prev.completedMissions || []), missionId],
                  }),
                  'lab',
                  `codex:${missionId}`
                );
                notify(`Engineering ${missionId.toUpperCase()} completed!`);
              }}
              onSaveExperiment={(expObj) =>
                updateCodexProgress((prev) => {
                  const list = prev.customExperiments || [];
                  const exists = list.some((e) => e.id === expObj.id);
                  return {
                    ...prev,
                    customExperiments: exists
                      ? list.map((e) => (e.id === expObj.id ? expObj : e))
                      : [expObj, ...list],
                  };
                })
              }
              onSubmitExperiment={(expObj) => {
                updateCodexProgress(
                  (prev) => {
                    const list = prev.customExperiments || [];
                    const exists = list.some((e) => e.id === expObj.id);
                    const nextExps = exists
                      ? list.map((e) => (e.id === expObj.id ? expObj : e))
                      : [expObj, ...list];
                    const done = prev.completedMissions || [];
                    return {
                      ...prev,
                      customExperiments: nextExps,
                      completedMissions: done.includes('mission-07')
                        ? done
                        : [...done, 'mission-07'],
                    };
                  },
                  'project',
                  `codex:exp:${expObj.id}`
                );
                notify('Experiment submitted & Mission 07 cleared!');
              }}
              onNotify={notify}
            />
          ) : currentPath === '/code-adventure' ? (
            <CodeAdventurePage
              progress={firstYearProgress}
              onCompleteChallenge={(id) => appendUniqueProgress('adventureCompleted', id)}
              onNavigateRoute={navigateTo}
            />
          ) : currentPath === '/interactive-coding-lab' ||
            currentPath === '/code-builder' ||
            currentPath === '/code-in-motion' ? (
            <InteractiveCodingLabPage
              progress={firstYearProgress}
              onCompleteSnippet={(id) => appendUniqueProgress('codeInMotionWatched', id)}
              onCompleteBuilder={(id) => appendUniqueProgress('codeBuilderCompleted', id)}
            />
          ) : currentPath === '/logic-debugging-lab' ||
            currentPath === '/bug-hunter' ||
            currentPath === '/logic-builder' ? (
            <LogicDebuggingLabPage
              initialTab={currentPath === '/bug-hunter' ? 'bug' : 'logic'}
              academicYear={studentProfile.academicYear || 3}
              solvedPuzzles={firstYearProgress.logicBuilderSolved || []}
              onSolvePuzzle={(id) => appendUniqueProgress('logicBuilderSolved', id)}
              solvedBugs={firstYearProgress.bugHunterSolved || []}
              onSolveBug={(id) => appendUniqueProgress('bugHunterSolved', id)}
            />
          ) : currentPath === '/digital-logic-lab' ||
            currentPath === '/digital-logic' ? (
            <DigitalLogicLabPage
              progress={firstYearProgress}
              onCompleteChallenge={(id) => appendUniqueProgress('digitalLogicCompleted', id)}
            />
          ) : currentPath === '/predict-output' ? (
            <PredictOutputPage
              progress={firstYearProgress}
              onRecordPrediction={(qId, selectedIdx, isCorrect, reset = false) =>
                updateFyProgress((prev) => {
                  const nextMap = { ...(prev.predictAnswered || {}) };
                  if (reset) {
                    delete nextMap[qId];
                  } else {
                    nextMap[qId] = { selectedIdx, isCorrect };
                  }
                  const updated = { ...prev, predictAnswered: nextMap };
                  return isCorrect && !reset
                    ? appendActivityEvent(updated, 'weekly', `predict:${qId}`)
                    : updated;
                })
              }
            />
          ) : currentPath === '/coding-playground' ? (
            <OpenIdePage
              student={studentProfile}
              onNotify={notify}
              playgroundMode={true}
              solvedExercises={firstYearProgress.playgroundSolved || []}
              onSolveExercise={(id) => appendUniqueProgress('playgroundSolved', id)}
            />
          ) : currentPath === '/project-studio' ? (
            <ProjectStudioPage
              progress={firstYearProgress}
              onUpdateProjectState={(projId, nextProjState) =>
                updateFyProgress((prev) => {
                  const prevMods = prev.projectStudio?.[projId]?.completedModules?.length || 0;
                  const nextMods = nextProjState?.completedModules?.length || 0;
                  const wasSubmitted = Boolean(prev.projectStudio?.[projId]?.submitted);
                  const isSubmitted = Boolean(nextProjState?.submitted);
                  let updated = {
                    ...prev,
                    projectStudio: {
                      ...(prev.projectStudio || {}),
                      [projId]: nextProjState,
                    },
                  };
                  if (nextMods > prevMods) {
                    updated = appendActivityEvent(updated, 'project', `proj:${projId}:mod:${nextMods}`);
                  }
                  if (!wasSubmitted && isSubmitted) {
                    updated = appendActivityEvent(updated, 'project', `proj:${projId}:submitted`);
                  }
                  return updated;
                })
              }
              onNotify={notify}
            />
          ) : isCertificatesRoute ? (
            <MyCertificatesPage
              certificates={STUDENT_CERTIFICATES}
              student={studentProfile}
              globalSearch={searchQuery}
              onNotify={notify}
            />
          ) : isCourseEnrollRoute ? (
            <CourseEnrollmentPage
              course={selectedProCourse}
              student={studentProfile}
              alreadyEnrolled={Boolean(proCoursesEnrollments[selectedProCourse?.id]?.enrolled)}
              onUpdateStudent={setStudentProfile}
              onConfirmEnroll={handleEnrollProCourse}
              onBackToDetails={() => navigateTo(`/professional-courses/${selectedProCourse.id}`)}
              onBackToCatalog={() => navigateTo('/professional-courses')}
            />
          ) : isProCourseDetailsRoute ? (
            <ProfessionalCourseDetailsPage
              course={selectedProCourse}
              student={studentProfile}
              enrollment={proCoursesEnrollments[selectedProCourse?.id]}
              onBack={() => navigateTo('/professional-courses')}
              onStartEnroll={(id) => navigateTo(`/professional-courses/${id}/enroll`)}
              onToggleModule={handleToggleProCourseModule}
              onNotify={notify}
            />
          ) : isProCoursesRoute ? (
            <ProfessionalCoursesPage
              student={studentProfile}
              enrollments={proCoursesEnrollments}
              onOpenCourseDetails={(id) => navigateTo(`/professional-courses/${id}`)}
              onSendDeadlineReminder={handleSendDeadlineReminder}
              globalSearch={searchQuery}
            />
          ) : isInternshipApplyRoute ? (
            <InternshipApplicationPage
              internship={selectedInternship}
              student={studentProfile}
              portfolio={portfolio}
              existingApplication={internshipApplications.find(
                (a) => a.internshipId === selectedInternship?.id
              )}
              onUpdateStudent={setStudentProfile}
              onUpdatePortfolio={handleUpdatePortfolio}
              onSubmitApplication={handleApplyInternship}
              onBackToDetails={() => navigateTo(`/internships/${selectedInternship.id}`)}
              onBackToProfile={() => navigateTo('/profile')}
            />
          ) : isInternshipDetailsRoute ? (
            <InternshipDetailsPage
              internship={selectedInternship}
              student={studentProfile}
              portfolio={portfolio}
              application={internshipApplications.find(
                (a) => a.internshipId === selectedInternship?.id
              )}
              onBack={() => navigateTo('/profile')}
              onStartApply={(opp) => navigateTo(`/internships/${opp.id}/apply`)}
            />
          ) : isInternshipsRoute ? (
            <InternshipsPage
              student={studentProfile}
              portfolio={portfolio}
              applications={internshipApplications}
              onApplyInternship={handleApplyInternship}
              onUpdateApplicationStatus={handleUpdateInternshipStatus}
              onOpenProfile={() => navigateTo('/profile')}
              globalSearch={searchQuery}
            />
          ) : isProfileRoute ? (
            <StudentProfilePage
              student={studentProfile}
              portfolio={portfolio}
              proCoursesEnrollments={proCoursesEnrollments}
              internshipApplications={internshipApplications}
              onUpdateStudent={setStudentProfile}
              onUpdatePortfolio={handleUpdatePortfolio}
              onSyncProfileData={syncProfileData}
              onApplyInternship={handleApplyInternship}
              onUpdateApplicationStatus={handleUpdateInternshipStatus}
              onNavigate={navigateTo}
              onBack={() => navigateTo('/dashboard')}
              onNotify={notify}
            />
          ) : isDrivesRoute && portalConfig.showDrives ? (
            <DrivesTab
              drives={drivesCatalog}
              student={studentProfile}
              searchQuery={searchQuery}
              onViewDetails={(drive) => navigateTo(`/drives/${drive.id}`)}
            />
          ) : isDriveDetailsRoute && portalConfig.showDrives ? (
            <DriveDetailsPage
              drive={selectedDrive}
              student={studentProfile}
              onConfirmApply={handleConfirmDriveApply}
              onBack={() => navigateTo('/drives')}
            />
) : isSidebarLeaderboard ? (
            <LeaderboardPage globalSearch={searchQuery} />
          ) : isSidebarIde ? (
            <OpenIdePage student={studentProfile} onNotify={notify} />
          ) : isTestDetailsRoute ? (
            <TestDetailsPage
              test={selectedTest}
              onRecordAttempt={handleRecordTestAttempt}
              onBack={() => navigateTo('/tests')}
              onNotify={notify}
            />
          ) : currentPath === '/tests' ? (
            <MyTestsPage
              tests={testsCatalog}
              summary={testsSummary}
              globalSearch={searchQuery}
              filterState={myTestsFilter}
              onUpdateFilter={(patch) =>
                setMyTestsFilter((prev) => ({ ...prev, ...patch }))
              }
              onOpenTest={(test) => navigateTo(`/tests/${test.id}`)}
            />
          ) : isLabDetailsRoute ? (
            <LabDetailsPage
              lab={selectedLab}
              onCompleteLab={handleCompleteLab}
              onBack={() => navigateTo('/labs')}
              onNotify={notify}
            />
          ) : currentPath === '/labs' ? (
            <MyLabsPage
              labs={labsCatalog}
              summary={labsSummary}
              globalSearch={searchQuery}
              filterState={myLabsFilter}
              onUpdateFilter={(patch) =>
                setMyLabsFilter((prev) => ({ ...prev, ...patch }))
              }
              onOpenLab={(lab) => navigateTo(`/labs/${lab.id}`)}
            />
          ) : isCourseDetailsRoute ? (
            <CourseDetailsPage
              course={selectedCourse}
              backLabel={
                returnToPath === '/dashboard/courses'
                  ? 'Back to Dashboard Courses'
                  : 'Back to My Courses'
              }
              onBack={() => navigateTo(returnToPath)}
              onNotify={notify}
            />
          ) : currentPath === '/courses' ||
            currentPath === '/courses/fundamentals' ||
            currentPath === '/courses/exercises' ||
            currentPath === '/fundamentals' ||
            currentPath === '/practical-exercises' ? (
            <CoursesHubPage
              isFirstYear={portalConfig.isFirstYear}
              initialSubTab={
                currentPath.includes('fundamentals')
                  ? 'fundamentals'
                  : currentPath.includes('exercises')
                  ? 'exercises'
                  : 'courses'
              }
              courses={MY_COURSES_CATALOG}
              summary={COURSES_BADGES_SUMMARY}
              globalSearch={searchQuery}
              filterState={myCoursesFilter}
              onUpdateFilter={(patch) =>
                setMyCoursesFilter((prev) => ({ ...prev, ...patch }))
              }
              onOpenCourse={(course) =>
                handleOpenCourseDetails(course.id, '/courses')
              }
              firstYearProgress={firstYearProgress}
              onCompleteTopic={(id) => appendUniqueProgress('fundamentalsCompleted', id)}
              onSaveAssessment={(langId, res) =>
                updateFyProgress((prev) => {
                  const updated = {
                    ...prev,
                    fundamentalsAssessments: {
                      ...(prev.fundamentalsAssessments || {}),
                      [langId]: res,
                    },
                  };
                  return res?.passed
                    ? appendActivityEvent(updated, 'assessment', `fund-quiz:${langId}`)
                    : updated;
                })
              }
              onSolvePractical={(id) => appendUniqueProgress('practicalSolved', id)}
              onOpenPlayground={() => navigateTo('/coding-playground')}
              onNotify={notify}
            />
          ) : (
            <>
              {/* Dashboard Tabs Bar */}
              <div className="dashboard-tabs-row" role="tablist" aria-label="Dashboard Sections">
                {dashboardTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`dashboard-tab-btn ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => handleDashboardTabClick(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {currentPath === '/dashboard/courses' || activeTab === 'Course' ? (
                <CoursesPage
                  student={studentProfile}
                  globalSearch={searchQuery}
                  onNotify={notify}
                  onOpenCourse={(courseId) =>
                    handleOpenCourseDetails(courseId, '/dashboard/courses')
                  }
                />
              ) : (
                <>
                  {activeTab === 'Skill' && (
                    <YearWiseDashboard
                      student={studentProfile}
                      centralStudent={activeCentralStudent}
                      portfolio={portfolio}
                      companies={centralState.companies}
                      drivesCatalog={drivesCatalog}
                      internshipApplications={internshipApplications}
                      firstYearProgress={firstYearProgress}
                      firstYearRewards={firstYearRewards}
                      labsSummary={labsSummary}
                      codexSummary={codexSummary}
                      y3CodexSummary={y3CodexSummary}
                      gamificationConfig={centralState.gamificationConfig}
                      notifications={combinedNotifications}
                      onClaimQuest={handleClaimQuest}
                      onAwardDailyCheckin={handleAwardActivityXp}
                      onNavigate={navigateTo}
                      onNotify={notify}
                    />
                  )}

                  {portalConfig.showDrives && activeTab === 'Drives' && (
                    <DrivesTab
                      drives={drivesCatalog}
                      student={studentProfile}
                      searchQuery={searchQuery}
                      onViewDetails={(drive) => navigateTo(`/drives/${drive.id}`)}
                    />
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      {showProfileModal && (
        <ProfileModal
          student={studentProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {showYearSelectorModal && currentRole === 'student' && (
        <AcademicYearModal
          studentName={studentProfile?.name}
          initialYear={studentProfile?.yearConfirmed ? studentProfile?.academicYear : null}
          allowDismiss={studentProfile?.yearConfirmed !== false}
          onConfirmYear={handleConfirmAcademicYear}
          onClose={() => setShowYearSelectorModal(false)}
        />
      )}

      {toastMessage && (
        <div className="np-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
