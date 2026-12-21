import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  User,
  Camera,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Code2,
  FolderGit2,
  Briefcase,
  Award,
  Trophy,
  FileText,
  CalendarDays,
  FileCheck2,
  BookOpen,
  Edit3,
  Plus,
  Trash2,
  Upload,
  Eye,
  Download,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Building2,
  Clock,
  Calendar,
  ArrowRight,
  Search,
  Info,
  RefreshCw,
  X,
} from 'lucide-react';
import { computePortfolioCompletion } from '../../data/portfolioData';
import {
  PROFESSIONAL_COURSES,
  formatShortDate,
  getRemainingDays,
} from '../../data/professionalCoursesData';
import {
  SAMPLE_INTERNSHIPS,
  APPLICATION_STATUSES,
  evaluateInternshipEligibility,
} from '../../data/internshipsData';
import { api, getAuthToken } from '../../services/api';
import './StudentProfilePage.css';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Sections' },
  { id: 'personal', label: 'Personal & Education' },
  { id: 'skills', label: 'Skills & Projects' },
  { id: 'experience', label: 'Experience & Internships' },
  { id: 'credentials', label: 'Certifications & Resume' },
  { id: 'history', label: 'Applications & Enrollments' },
];

const SECTION_IDS = [
  'personal',
  'education',
  'skills',
  'projects',
  'internships',
  'opportunities',
  'eligibility',
  'internCerts',
  'certifications',
  'resume',
  'achievements',
  'events',
  'applications',
  'courses',
];

const YEAR_OF_STUDY_OPTIONS = [
  { value: '1', label: 'First Year' },
  { value: '2', label: 'Second Year' },
  { value: '3', label: 'Third Year' },
  { value: '4', label: 'Fourth Year' },
];

const ACADEMIC_SESSION_OPTIONS = [
  '2026-2027',
  '2027-2028',
  '2028-2029',
  '2029-2030',
  '2030-2031',
];

function AccordionSection({
  id,
  number,
  title,
  icon: Icon,
  count,
  isOpen,
  onToggle,
  action,
  children,
}) {
  return (
    <section className="np-card pf-accordion-card" id={`pf-sec-${id}`}>
      <div
        className="pf-accordion-head"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={() => onToggle(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle(id);
          }
        }}
      >
        <div className="pf-accordion-title-group">
          <span className="pf-sec-num">{number}</span>
          <Icon size={17} className="pf-sec-icon" />
          <h2>
            {title}
            {typeof count === 'number' ? ` (${count})` : ''}
          </h2>
        </div>

        <div className="pf-accordion-right" onClick={(e) => e.stopPropagation()}>
          {action}
          <button
            type="button"
            className="pf-chevron-btn"
            onClick={() => onToggle(id)}
            aria-label={isOpen ? `Collapse ${title}` : `Expand ${title}`}
          >
            {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
        </div>
      </div>

      {isOpen && <div className="pf-accordion-body">{children}</div>}
    </section>
  );
}

export default function StudentProfilePage({
  student,
  portfolio,
  proCoursesEnrollments = {},
  internshipApplications = [],
  onUpdateStudent,
  onUpdatePortfolio,
  onSyncProfileData,
  onApplyInternship,
  onUpdateApplicationStatus,
  onNavigate,
  onBack,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [openSections, setOpenSections] = useState(() =>
    SECTION_IDS.reduce((acc, id) => ({ ...acc, [id]: true }), {})
  );
  const [avatarUrl, setAvatarUrl] = useState(student?.avatarUrl || null);
  const [showResumePreview, setShowResumePreview] = useState(false);
  const [previewCert, setPreviewCert] = useState(null);
  const [savingApi, setSavingApi] = useState(false);
  const [yearOfStudy, setYearOfStudy] = useState(
    student?.academicYear ? String(student.academicYear) : ''
  );
  const [academicSession, setAcademicSession] = useState(
    student?.academicSession || ''
  );
  const [savingAcademicDetails, setSavingAcademicDetails] = useState(false);
  const [academicDetailsError, setAcademicDetailsError] = useState('');
  const [academicDetailsSuccess, setAcademicDetailsSuccess] = useState('');

  // Internship Opportunities filters & Application Preview modal
  const [oppSearch, setOppSearch] = useState('');
  const [oppCompany, setOppCompany] = useState('All');
  const [oppEligibility, setOppEligibility] = useState('All');
  const [oppDuration, setOppDuration] = useState('All');
  const [oppSort, setOppSort] = useState('eligibility');
  const [applyTarget, setApplyTarget] = useState(null);
  const [applyDraft, setApplyDraft] = useState({
    email: '',
    phone: '',
    skillsText: '',
    coverNote: '',
  });
  const [isEditingApply, setIsEditingApply] = useState(false);

  // Edit modals / inline forms
  const [showOverviewModal, setShowOverviewModal] = useState(false);
  const [overviewDraft, setOverviewDraft] = useState(student);
  const [editingAbout, setEditingAbout] = useState(false);
  const [aboutDraft, setAboutDraft] = useState(portfolio.aboutMe || '');
  const [editingInterests, setEditingInterests] = useState(false);
  const [interestsDraft, setInterestsDraft] = useState(
    portfolio.careerInterests || {
      targetRoles: '',
      preferredDomains: '',
      preferredLocations: '',
    }
  );
  const [newSkill, setNewSkill] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('technical');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [certUploadFile, setCertUploadFile] = useState(null);

  // Add/Edit item modal for projects, internships, certifications, achievements, events
  const [itemModal, setItemModal] = useState(null);
  const [itemDraft, setItemDraft] = useState({});

  const photoInputRef = useRef(null);
  const resumeInputRef = useRef(null);
  const certFileInputRef = useRef(null);
  const internCertInputRef = useRef(null);

  const completionPct =
    typeof portfolio?.completionPercentage === 'number'
      ? portfolio.completionPercentage
      : computePortfolioCompletion(student, portfolio);

  useEffect(() => {
    setYearOfStudy(student?.academicYear ? String(student.academicYear) : '');
    setAcademicSession(student?.academicSession || '');
  }, [student?.academicYear, student?.academicSession]);

  function syncFromApiResult(res) {
    if (!res) return;
    if (onSyncProfileData) {
      onSyncProfileData(res);
    } else {
      if (res.student) onUpdateStudent?.(res.student);
      if (res.portfolio) onUpdatePortfolio?.(res.portfolio);
    }
  }

  async function handleSaveAcademicDetails(e) {
    e.preventDefault();
    setAcademicDetailsError('');
    setAcademicDetailsSuccess('');

    if (!YEAR_OF_STUDY_OPTIONS.some((option) => option.value === yearOfStudy)) {
      setAcademicDetailsError('Please select a valid year of study.');
      return;
    }
    if (!ACADEMIC_SESSION_OPTIONS.includes(academicSession)) {
      setAcademicDetailsError('Please select a valid academic session.');
      return;
    }

    setSavingAcademicDetails(true);
    try {
      const res = await api.updateAcademicDetails({
        yearOfStudy: Number(yearOfStudy),
        academicSession,
      });
      syncFromApiResult(res);
      setAcademicDetailsSuccess('Academic details saved successfully.');
      onNotify?.('Academic details saved successfully.');
    } catch (err) {
      const message = err.message || 'Failed to save academic details.';
      setAcademicDetailsError(message);
      onNotify?.(message);
    } finally {
      setSavingAcademicDetails(false);
    }
  }

  const enrolledProCourses = useMemo(() => {
    return PROFESSIONAL_COURSES.filter((c) => proCoursesEnrollments[c.id]?.enrolled).map(
      (c) => ({
        course: c,
        record: proCoursesEnrollments[c.id],
      })
    );
  }, [proCoursesEnrollments]);

  const evaluatedOpportunities = useMemo(() => {
    const q = oppSearch.trim().toLowerCase();
    const list = SAMPLE_INTERNSHIPS.map((item) => ({
      ...item,
      eligibility: evaluateInternshipEligibility(item, student, portfolio),
      application: internshipApplications.find(
        (a) => a.internshipId === item.id && Boolean(a.appliedAt)
      ),
    })).filter((item) => {
      if (oppCompany !== 'All' && item.company !== oppCompany) return false;
      if (oppEligibility === 'Eligible' && !item.eligibility.eligible) return false;
      if (oppEligibility === 'Not Eligible' && item.eligibility.eligible) return false;
      if (oppDuration !== 'All' && String(item.durationWeeks) !== oppDuration) return false;
      if (q) {
        const hay = [item.company, item.role, item.description, ...item.requiredSkills]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (oppSort === 'company') return a.company.localeCompare(b.company);
      if (oppSort === 'role') return a.role.localeCompare(b.role);
      if (oppSort === 'duration') return (a.durationWeeks || 0) - (b.durationWeeks || 0);
      return Number(b.eligibility.eligible) - Number(a.eligibility.eligible);
    });
    return list;
  }, [student, portfolio, internshipApplications, oppSearch, oppCompany, oppEligibility, oppDuration, oppSort]);

  const eligibleOpps = evaluatedOpportunities.filter((o) => o.eligibility.eligible);
  const ineligibleOpps = evaluatedOpportunities.filter((o) => !o.eligibility.eligible);

  function toggleSection(id) {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function setAllSections(expanded) {
    setOpenSections(
      SECTION_IDS.reduce((acc, id) => ({ ...acc, [id]: expanded }), {})
    );
  }

  function shouldShow(sectionId) {
    if (activeTab === 'all') return true;
    const map = {
      personal: ['personal', 'education'],
      skills: ['skills', 'projects'],
      experience: ['internships', 'opportunities', 'eligibility', 'internCerts'],
      credentials: ['certifications', 'resume', 'achievements', 'events'],
      history: ['applications', 'courses'],
    };
    return (map[activeTab] || []).includes(sectionId);
  }

  function openOpportunitiesSection() {
    setActiveTab('experience');
    setOpenSections((prev) => ({ ...prev, opportunities: true }));
  }

  function handleOpenApplyModal(opp) {
    setApplyTarget(opp);
    setApplyDraft({
      email: student.email || '',
      phone: student.phone || '',
      skillsText: (portfolio.skills || []).join(', '),
      coverNote: `I am interested in the ${opp.role} position at ${opp.company} and would like to contribute my technical skills and project experience.`,
    });
    setIsEditingApply(false);
  }

  function handleSubmitApplication(e) {
    e.preventDefault();
    if (!applyTarget) return;

    // Persist any edits made in the application preview back to student/portfolio
    if (
      applyDraft.email.trim() !== student.email ||
      applyDraft.phone.trim() !== student.phone
    ) {
      onUpdateStudent((prev) => ({
        ...prev,
        email: applyDraft.email.trim() || prev.email,
        phone: applyDraft.phone.trim() || prev.phone,
      }));
    }

    const editedSkills = applyDraft.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (editedSkills.length > 0) {
      onUpdatePortfolio((prev) => ({ ...prev, skills: editedSkills }));
    }

    onApplyInternship?.(applyTarget);
    setApplyTarget(null);
  }

  function handleAdvanceDemoStatus(app) {
    const idx = APPLICATION_STATUSES.indexOf(app.status);
    const nextIdx = (idx + 1) % APPLICATION_STATUSES.length;
    onUpdateApplicationStatus?.(app.internshipId, APPLICATION_STATUSES[nextIdx]);
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingApi(true);
    try {
      const res = await api.uploadAvatar(file);
      syncFromApiResult(res);
      setAvatarUrl(res.student?.avatarUrl || URL.createObjectURL(file));
      onNotify?.('Profile photo updated.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to upload photo.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleSaveOverview(e) {
    e.preventDefault();
    if (!overviewDraft.name?.trim() || !overviewDraft.email?.trim()) {
      onNotify?.('Name and Email are required.');
      return;
    }
    setSavingApi(true);
    try {
      await api.updatePersonalProfile({
        name: overviewDraft.name,
        email: overviewDraft.email,
        phone: overviewDraft.phone,
        department: overviewDraft.department,
        degree: overviewDraft.degree,
        semester: overviewDraft.semester,
        linkedin: overviewDraft.linkedin,
        github: overviewDraft.github,
      });
      const parsedSemMarks =
        typeof overviewDraft.semesterMarksText === 'string'
          ? overviewDraft.semesterMarksText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => {
                const [sem, gpaStr] = line.split(':').map((s) => s.trim());
                return { semester: sem || 'Sem', gpa: Number(gpaStr) || 0 };
              })
          : overviewDraft.semesterMarks || student.semesterMarks || [];

      const res = await api.updateAcademics({
        cgpa: Number(overviewDraft.cgpa) || 0,
        tenthPercent: overviewDraft.tenthPercent,
        twelfthPercent: overviewDraft.twelfthPercent,
        standingArrears: Number(overviewDraft.standingArrears) || 0,
        semesterMarks: parsedSemMarks,
      });
      syncFromApiResult(res);
      setShowOverviewModal(false);
      onNotify?.('Personal & education details saved.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save profile.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleSaveAbout() {
    setSavingApi(true);
    try {
      const res = await api.updatePersonalProfile({ aboutMe: aboutDraft.trim() });
      syncFromApiResult(res);
      setEditingAbout(false);
      onNotify?.('About Me summary saved.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save About Me.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleSaveInterests() {
    setSavingApi(true);
    try {
      const res = await api.updatePersonalProfile({
        targetRoles: interestsDraft.targetRoles,
        preferredDomains: interestsDraft.preferredDomains,
        preferredLocations: interestsDraft.preferredLocations,
      });
      syncFromApiResult(res);
      setEditingInterests(false);
      onNotify?.('Career interests saved.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save career interests.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleAddSkill(e) {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    setSavingApi(true);
    try {
      const res = await api.saveSkill({
        name: trimmed,
        category: newSkillCategory,
        proficiencyLevel: newSkillLevel,
      });
      syncFromApiResult(res);
      setNewSkill('');
      onNotify?.(`Saved skill "${trimmed}" (${newSkillLevel}).`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to add skill.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleRemoveSkill(skill) {
    setSavingApi(true);
    try {
      const res = await api.deleteSkill(skill.id || skill);
      syncFromApiResult(res);
      onNotify?.('Skill removed.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove skill.');
    } finally {
      setSavingApi(false);
    }
  }

  function openAddItem(section) {
    const emptyBySection = {
      projects: { title: '', techStack: '', description: '', link: '' },
      internships: {
        company: '',
        role: '',
        duration: '',
        responsibilities: '',
        skillsGained: '',
        certificateName: '',
        certificateUrl: null,
      },
      certifications: { title: '', issuer: '', date: '', fileName: '', fileUrl: null },
      achievements: { title: '', description: '', date: '' },
      events: { title: '', type: 'Hackathon', organizer: '', role: '', date: '', description: '' },
    };
    setCertUploadFile(null);
    setItemDraft(emptyBySection[section]);
    setItemModal({ section, item: null });
  }

  function openEditItem(section, item) {
    setCertUploadFile(null);
    setItemDraft({
      ...item,
      responsibilities: item.responsibilities || item.description || '',
      skillsGained: item.skillsGained || '',
    });
    setItemModal({ section, item });
  }

  function handleCertFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCertUploadFile(file);
    const url = URL.createObjectURL(file);
    setItemDraft((prev) => ({
      ...prev,
      fileName: file.name,
      fileUrl: url,
    }));
  }

  function handleInternshipCertUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setItemDraft((prev) => ({
      ...prev,
      certificateName: file.name,
      certificateUrl: url,
    }));
  }

  async function handleSaveItem(e) {
    e.preventDefault();
    if (!itemModal) return;
    const { section, item } = itemModal;
    setSavingApi(true);
    try {
      let res;
      if (section === 'projects') {
        res = item
          ? await api.updateProject(item.id, itemDraft)
          : await api.addProject(itemDraft);
      } else if (section === 'internships') {
        res = item
          ? await api.updateInternship(item.id, itemDraft)
          : await api.addInternship(itemDraft);
      } else if (section === 'certifications') {
        const fd = new FormData();
        fd.append('title', itemDraft.title || '');
        fd.append('issuer', itemDraft.issuer || '');
        fd.append('date', itemDraft.date || '');
        if (itemDraft.fileName) fd.append('fileName', itemDraft.fileName);
        if (certUploadFile) fd.append('file', certUploadFile);
        res = item
          ? await api.updateCertification(item.id, fd)
          : await api.addCertification(fd);
      } else if (section === 'achievements') {
        res = await api.addAchievement(itemDraft);
      } else if (section === 'events') {
        res = await api.addEvent(itemDraft);
      }
      syncFromApiResult(res);
      setItemModal(null);
      setCertUploadFile(null);
      onNotify?.('Portfolio saved to database.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to save portfolio entry.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleDeleteItem(section, id) {
    setSavingApi(true);
    try {
      let res;
      if (section === 'projects') res = await api.deleteProject(id);
      else if (section === 'internships') res = await api.deleteInternship(id);
      else if (section === 'certifications') res = await api.deleteCertification(id);
      else if (section === 'achievements') res = await api.deleteAchievement(id);
      else if (section === 'events') res = await api.deleteEvent(id);
      syncFromApiResult(res);
      onNotify?.('Entry removed.');
    } catch (err) {
      onNotify?.(err.message || 'Failed to remove entry.');
    } finally {
      setSavingApi(false);
    }
  }

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingApi(true);
    try {
      const res = await api.uploadResume(file);
      syncFromApiResult(res);
      onNotify?.(`Resume "${file.name}" uploaded securely.`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to upload resume.');
    } finally {
      setSavingApi(false);
      e.target.value = '';
    }
  }

  function handleDownloadResume(specificResume = null) {
    const rf = specificResume || portfolio.resumeFile;
    if (rf?.id || rf?.downloadUrl || rf?.url) {
      const token = getAuthToken();
      const base = rf.downloadUrl || rf.url;
      const downloadHref = base.includes('?') ? `${base}&token=${encodeURIComponent(token)}` : `${base}?token=${encodeURIComponent(token)}`;
      const a = document.createElement('a');
      a.href = downloadHref;
      a.download = rf.name;
      a.click();
      onNotify?.('Downloading uploaded resume...');
      return;
    }

    const lines = [
      `${student.name} — ${student.degree}`,
      `${student.email} | ${student.phone} | ${student.campus}`,
      `LinkedIn: ${student.linkedin || 'N/A'} | GitHub: ${student.github || 'N/A'}`,
      '',
      'ABOUT ME',
      portfolio.aboutMe || '',
      '',
      'EDUCATION',
      `${student.degree} (${student.department}) — ${student.college}`,
      `Batch: ${student.batch} | ${student.semester} | CGPA: ${student.cgpa} | Standing Arrears: ${student.standingArrears ?? '0'}`,
      `10th: ${student.tenthPercent || 'N/A'} | 12th: ${student.twelfthPercent || 'N/A'}`,
      '',
      'TECHNICAL SKILLS',
      (portfolio.skills || []).join(', '),
      '',
      'PROJECTS',
      ...(portfolio.projects || []).map(
        (p) => `- ${p.title} (${p.techStack}): ${p.description}`
      ),
      '',
      'INTERNSHIP EXPERIENCE',
      ...(portfolio.internships?.length
        ? portfolio.internships.map(
            (i) =>
              `- ${i.role} at ${i.company} (${i.duration}): ${i.responsibilities || i.description || ''}${i.skillsGained ? ` [Skills: ${i.skillsGained}]` : ''}`
          )
        : ['None added yet']),
      '',
      'CERTIFICATIONS',
      ...(portfolio.certifications || []).map(
        (c) => `- ${c.title} — ${c.issuer} (${c.date})`
      ),
      '',
      'ACHIEVEMENTS',
      ...(portfolio.achievements || []).map(
        (a) => `- ${a.title} (${a.date}): ${a.description}`
      ),
      '',
      'EVENTS & PARTICIPATION',
      ...(portfolio.events || []).map(
        (ev) => `- ${ev.title} [${ev.type}] — ${ev.role} (${ev.date})`
      ),
      '',
      'CAREER INTERESTS',
      `Target Roles: ${portfolio.careerInterests?.targetRoles || 'N/A'}`,
      `Domains: ${portfolio.careerInterests?.preferredDomains || 'N/A'}`,
      `Locations: ${portfolio.careerInterests?.preferredLocations || 'N/A'}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = rf?.name || `${student.name}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Formatted portfolio resume downloaded.');
  }

  return (
    <div className="pf-page">
      {/* Top Bar */}
      <div className="pf-top-bar">
        <button type="button" className="pf-back-btn" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </button>

        <div className="pf-top-actions">
          <button
            type="button"
            className="pf-btn-secondary"
            onClick={() => setShowResumePreview(true)}
          >
            <Eye size={15} />
            <span>Portfolio Preview</span>
          </button>
          <button
            type="button"
            className="pf-btn-primary"
            onClick={() => handleDownloadResume()}
          >
            <Download size={15} />
            <span>Download Resume</span>
          </button>
        </div>
      </div>

      {/* Overview Header Card */}
      <section className="np-card pf-overview-card" aria-label="Student Portfolio Overview">
        <div className="pf-overview-main">
          <div className="pf-avatar-wrap">
            {avatarUrl ? (
              <img src={avatarUrl} alt={student.name} className="pf-avatar-img" />
            ) : (
              <div className="pf-avatar-placeholder">
                <User size={34} />
              </div>
            )}
            <button
              type="button"
              className="pf-avatar-edit"
              onClick={() => photoInputRef.current?.click()}
              aria-label="Upload profile photo"
              title="Update photo"
            >
              <Camera size={13} />
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarUpload}
            />
          </div>

          <div className="pf-identity">
            <div className="pf-name-row">
              <h1 className="pf-name">{student.name}</h1>
              <span className="pf-year-pill">{student.yearLabel}</span>
            </div>
            <p className="pf-headline">
              {student.degree} — {student.department} • {student.college}
            </p>
            <div className="pf-contact-row">
              <span>
                <Mail size={14} /> {student.email}
              </span>
              <span>
                <Phone size={14} /> {student.phone}
              </span>
              <span>
                <MapPin size={14} /> {student.campus}
              </span>
            </div>
            <div className="pf-links-row">
              {student.linkedin && (
                <a href={student.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn <ExternalLink size={12} />
                </a>
              )}
              {student.github && (
                <a href={student.github} target="_blank" rel="noreferrer">
                  GitHub <ExternalLink size={12} />
                </a>
              )}
              <span className="pf-reg-tag">Reg No: {student.registerNumber}</span>
            </div>
          </div>

          <div className="pf-completion-box">
            <div className="pf-completion-head">
              <span>Portfolio Completion</span>
              <strong>{completionPct}%</strong>
            </div>
            <div className="pf-completion-bar">
              <div
                className="pf-completion-fill"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <button
              type="button"
              className="pf-edit-profile-btn"
              onClick={() => {
                setOverviewDraft(student);
                setShowOverviewModal(true);
              }}
            >
              <Edit3 size={14} />
              <span>Edit Personal &amp; Education</span>
            </button>
          </div>
        </div>
      </section>

      {/* Category Tabs & Accordion Controls */}
      <div className="pf-controls-bar">
        <div className="pf-tabs-row" role="tablist" aria-label="Portfolio Categories">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`pf-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                setAllSections(true);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pf-expand-controls">
          <button type="button" onClick={() => setAllSections(true)}>
            Expand All
          </button>
          <button type="button" onClick={() => setAllSections(false)}>
            Collapse All
          </button>
        </div>
      </div>

      {/* 12 Unified Sections */}
      <div className="pf-sections-stack">
        {/* 01. Personal Information */}
        {shouldShow('personal') && (
          <AccordionSection
            id="personal"
            number="01"
            title="Personal Information"
            icon={User}
            isOpen={openSections.personal}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => {
                  setOverviewDraft(student);
                  setShowOverviewModal(true);
                }}
              >
                <Edit3 size={13} /> Edit
              </button>
            }
          >
            <div className="pf-edu-grid">
              <div className="pf-edu-item">
                <span>Full Name</span>
                <strong>{student.name}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Register Number</span>
                <strong>{student.registerNumber}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Email Address</span>
                <strong>{student.email}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Phone Number</span>
                <strong>{student.phone}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Campus &amp; Languages</span>
                <strong>
                  {student.campus} • {student.languagesKnown || 'English'}
                </strong>
              </div>
              <div className="pf-edu-item">
                <span>Target Roles</span>
                <strong>{portfolio.careerInterests?.targetRoles || '—'}</strong>
              </div>
            </div>

            <div className="pf-subblock">
              <div className="pf-subblock-head">
                <strong>About Me</strong>
                {!editingAbout && (
                  <button
                    type="button"
                    className="pf-link-edit"
                    onClick={() => {
                      setAboutDraft(portfolio.aboutMe || '');
                      setEditingAbout(true);
                    }}
                  >
                    Edit Summary
                  </button>
                )}
              </div>
              {editingAbout ? (
                <div className="pf-inline-edit">
                  <textarea
                    rows={3}
                    className="pf-textarea"
                    value={aboutDraft}
                    onChange={(e) => setAboutDraft(e.target.value)}
                  />
                  <div className="pf-inline-actions">
                    <button
                      type="button"
                      className="pf-btn-secondary"
                      onClick={() => setEditingAbout(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="pf-btn-primary"
                      onClick={handleSaveAbout}
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <p className="pf-body-text">{portfolio.aboutMe}</p>
              )}
            </div>

            <div className="pf-subblock">
              <div className="pf-subblock-head">
                <strong>Career Interests</strong>
                {!editingInterests && (
                  <button
                    type="button"
                    className="pf-link-edit"
                    onClick={() => {
                      setInterestsDraft(portfolio.careerInterests || {});
                      setEditingInterests(true);
                    }}
                  >
                    Edit Interests
                  </button>
                )}
              </div>
              {editingInterests ? (
                <div className="pf-inline-edit">
                  <div className="pf-modal-grid">
                    <label className="pf-mini-label">
                      Target Roles
                      <input
                        type="text"
                        value={interestsDraft.targetRoles || ''}
                        onChange={(e) =>
                          setInterestsDraft((p) => ({ ...p, targetRoles: e.target.value }))
                        }
                      />
                    </label>
                    <label className="pf-mini-label">
                      Preferred Domains
                      <input
                        type="text"
                        value={interestsDraft.preferredDomains || ''}
                        onChange={(e) =>
                          setInterestsDraft((p) => ({
                            ...p,
                            preferredDomains: e.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className="pf-mini-label">
                      Preferred Locations
                      <input
                        type="text"
                        value={interestsDraft.preferredLocations || ''}
                        onChange={(e) =>
                          setInterestsDraft((p) => ({
                            ...p,
                            preferredLocations: e.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                  <div className="pf-inline-actions">
                    <button
                      type="button"
                      className="pf-btn-secondary"
                      onClick={() => setEditingInterests(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="pf-btn-primary"
                      onClick={handleSaveInterests}
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <p className="pf-body-text">
                  <strong>Domains:</strong> {portfolio.careerInterests?.preferredDomains || '—'} •{' '}
                  <strong>Locations:</strong> {portfolio.careerInterests?.preferredLocations || '—'}
                </p>
              )}
            </div>
          </AccordionSection>
        )}

        {/* 02. Education Details */}
        {shouldShow('education') && (
          <AccordionSection
            id="education"
            number="02"
            title="Education Details"
            icon={GraduationCap}
            isOpen={openSections.education}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => {
                  setOverviewDraft(student);
                  setShowOverviewModal(true);
                }}
              >
                <Edit3 size={13} /> Edit
              </button>
            }
          >
            <div className="pf-edu-grid">
              <div className="pf-edu-item">
                <span>Degree &amp; Department</span>
                <strong>
                  {student.degree} — {student.department}
                </strong>
              </div>
              <div className="pf-edu-item">
                <span>Institution</span>
                <strong>{student.college}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Academic Year &amp; Semester</span>
                <strong>
                  {student.yearLabel} ({student.semester})
                </strong>
              </div>
              <div className="pf-edu-item">
                <span>Academic Session</span>
                <strong>{student.academicSession || 'Not selected'}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Current CGPA</span>
                <strong>{student.cgpa} / 10.0</strong>
              </div>
              <div className="pf-edu-item">
                <span>10th / 12th Percentage</span>
                <strong>
                  {student.tenthPercent || '—'} / {student.twelfthPercent || '—'}
                </strong>
              </div>
              <div className="pf-edu-item">
                <span>Batch &amp; Standing Arrears</span>
                <strong>
                  Batch {student.batch} • {student.standingArrears ?? '0'} Arrears
                </strong>
              </div>
            </div>
            {student.role === 'student' && (
              <form
                className="pf-academic-details-form"
                onSubmit={handleSaveAcademicDetails}
                aria-busy={savingAcademicDetails}
              >
                <div className="pf-academic-details-heading">
                  <strong>Academic Year Selection</strong>
                  <span>Choose your current year of study and academic session.</span>
                </div>
                <div className="pf-academic-details-fields">
                  <label className="pf-academic-field">
                    <span>Year of Study</span>
                    <select
                      value={yearOfStudy}
                      onChange={(e) => {
                        setYearOfStudy(e.target.value);
                        setAcademicDetailsError('');
                        setAcademicDetailsSuccess('');
                      }}
                      required
                    >
                      <option value="" disabled>Select year of study</option>
                      {YEAR_OF_STUDY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="pf-academic-field">
                    <span>Academic Session</span>
                    <select
                      value={academicSession}
                      onChange={(e) => {
                        setAcademicSession(e.target.value);
                        setAcademicDetailsError('');
                        setAcademicDetailsSuccess('');
                      }}
                      required
                    >
                      <option value="" disabled>Select academic session</option>
                      {ACADEMIC_SESSION_OPTIONS.map((session) => (
                        <option key={session} value={session}>
                          {session}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="submit"
                    className="pf-btn-primary pf-academic-save-btn"
                    disabled={savingAcademicDetails}
                  >
                    {savingAcademicDetails ? 'Saving...' : 'Save Academic Details'}
                  </button>
                </div>
                {academicDetailsError && (
                  <p className="pf-academic-message error" role="alert">
                    {academicDetailsError}
                  </p>
                )}
                {academicDetailsSuccess && (
                  <p className="pf-academic-message success" role="status">
                    {academicDetailsSuccess}
                  </p>
                )}
              </form>
            )}
            {Array.isArray(student.semesterMarks) && student.semesterMarks.length > 0 && (
              <div className="pf-subblock">
                <div className="pf-subblock-head">
                  <strong>Semester-wise GPA Records</strong>
                </div>
                <div className="pf-sem-marks-row">
                  {student.semesterMarks.map((sm, idx) => (
                    <div key={`${sm.semester}-${idx}`} className="pf-sem-pill">
                      <span>{sm.semester}</span>
                      <strong>{Number(sm.gpa || 0).toFixed(2)} GPA</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {Array.isArray(student.academicAchievements) && student.academicAchievements.length > 0 && (
              <div className="pf-subblock">
                <div className="pf-subblock-head">
                  <strong>Academic Honors</strong>
                </div>
                <p className="pf-body-text">{student.academicAchievements.join(' • ')}</p>
              </div>
            )}
          </AccordionSection>
        )}

        {/* 03. Technical, Programming & Soft Skills */}
        {shouldShow('skills') && (
          <AccordionSection
            id="skills"
            number="03"
            title="Skills & Proficiency"
            icon={Code2}
            count={portfolio.detailedSkills?.length || portfolio.skills?.length || 0}
            isOpen={openSections.skills}
            onToggle={toggleSection}
          >
            {['programming', 'technical', 'soft'].map((cat) => {
              const catLabel =
                cat === 'programming'
                  ? 'Programming Languages'
                  : cat === 'soft'
                  ? 'Soft Skills'
                  : 'Technical Skills';
              const items = (portfolio.detailedSkills || []).filter(
                (s) => (s.category || 'technical') === cat
              );
              if (items.length === 0) return null;
              return (
                <div key={cat} className="pf-skill-group">
                  <span className="pf-skill-group-label">{catLabel}</span>
                  <div className="pf-skills-list">
                    {items.map((sk) => (
                      <span key={sk.id || sk.name} className="pf-skill-chip">
                        <span>{sk.name}</span>
                        <em className="pf-skill-lvl">{sk.proficiencyLevel}</em>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(sk)}
                          aria-label={`Remove ${sk.name}`}
                          disabled={savingApi}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
            {!(portfolio.detailedSkills?.length) && (
              <div className="pf-skills-list">
                {(portfolio.skills || []).map((skill) => (
                  <span key={skill} className="pf-skill-chip">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <form className="pf-skill-form pf-skill-form-rich" onSubmit={handleAddSkill}>
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add skill (e.g. Python, React.js, Communication)"
                aria-label="Add technical skill"
              />
              <select
                value={newSkillCategory}
                onChange={(e) => setNewSkillCategory(e.target.value)}
                className="pf-opp-select"
                aria-label="Skill category"
              >
                <option value="technical">Technical</option>
                <option value="programming">Programming</option>
                <option value="soft">Soft Skill</option>
              </select>
              <select
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
                className="pf-opp-select"
                aria-label="Proficiency level"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button type="submit" className="pf-btn-primary" disabled={savingApi}>
                <Plus size={14} /> Add Skill
              </button>
            </form>
          </AccordionSection>
        )}

        {/* 04. Projects */}
        {shouldShow('projects') && (
          <AccordionSection
            id="projects"
            number="04"
            title="Projects"
            icon={FolderGit2}
            count={portfolio.projects?.length || 0}
            isOpen={openSections.projects}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => openAddItem('projects')}
              >
                <Plus size={13} /> Add Project
              </button>
            }
          >
            {portfolio.projects?.length ? (
              <div className="pf-entry-grid">
                {portfolio.projects.map((proj) => (
                  <div key={proj.id} className="pf-entry-card">
                    <div className="pf-entry-top">
                      <div>
                        <h3>{proj.title}</h3>
                        <span className="pf-entry-sub">{proj.techStack}</span>
                      </div>
                      <div className="pf-entry-btns">
                        <button
                          type="button"
                          onClick={() => openEditItem('projects', proj)}
                          aria-label="Edit project"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('projects', proj.id)}
                          aria-label="Delete project"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p>{proj.description}</p>
                    {proj.link && (
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noreferrer"
                        className="pf-entry-link"
                      >
                        View Repository <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="pf-empty-text">No projects added yet.</p>
            )}
          </AccordionSection>
        )}

        {/* 05. Internship Experience */}
        {shouldShow('internships') && (
          <AccordionSection
            id="internships"
            number="05"
            title="My Internship Experience"
            icon={Briefcase}
            count={portfolio.internships?.length || 0}
            isOpen={openSections.internships}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => openAddItem('internships')}
              >
                <Plus size={13} /> Add Experience
              </button>
            }
          >
            {portfolio.internships?.length ? (
              <div className="pf-entry-grid">
                {portfolio.internships.map((exp) => (
                  <div key={exp.id} className="pf-entry-card">
                    <div className="pf-entry-top">
                      <div>
                        <h3>{exp.role}</h3>
                        <span className="pf-entry-sub">
                          {exp.company} • {exp.duration}
                        </span>
                      </div>
                      <div className="pf-entry-btns">
                        <button
                          type="button"
                          onClick={() => openEditItem('internships', exp)}
                          aria-label="Edit internship experience"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('internships', exp.id)}
                          aria-label="Delete internship experience"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p>
                      <strong>Responsibilities:</strong>{' '}
                      {exp.responsibilities || exp.description}
                    </p>
                    {exp.skillsGained && (
                      <div className="pf-intern-skills">
                        <strong>Skills Gained:</strong> {exp.skillsGained}
                      </div>
                    )}
                    {exp.certificateName && (
                      <div className="pf-cert-file-row">
                        <span>Certificate: {exp.certificateName}</span>
                        <button
                          type="button"
                          className="pf-link-edit"
                          onClick={() =>
                            setPreviewCert({
                              title: `${exp.role} Internship Certificate`,
                              issuer: exp.company,
                              date: exp.duration,
                              fileName: exp.certificateName,
                              fileUrl: exp.certificateUrl || null,
                            })
                          }
                        >
                          Preview Certificate
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="pf-empty-text">
                No prior internship experience added yet.
              </p>
            )}
          </AccordionSection>
        )}

        {/* 06. Internship Opportunities & Eligibility */}
        {shouldShow('opportunities') && (
          <AccordionSection
            id="opportunities"
            number="06"
            title="Internship Opportunities"
            icon={Building2}
            count={evaluatedOpportunities.length}
            isOpen={openSections.opportunities}
            onToggle={toggleSection}
          >
            <div className="pf-opp-notice">
              <Info size={15} className="pf-sec-icon" />
              <span>
                <strong>Sample Demo Opportunities:</strong> Eligibility is checked automatically against your academic year ({student.yearLabel}), CGPA ({student.cgpa}), skills ({portfolio.skills?.length || 0}), projects ({portfolio.projects?.length || 0}), certifications ({portfolio.certifications?.length || 0}), and resume.
              </span>
            </div>

            <div className="pf-opp-filters">
              <div className="pf-opp-search-wrap">
                <Search size={14} className="pf-opp-search-icon" />
                <input
                  type="text"
                  value={oppSearch}
                  onChange={(e) => setOppSearch(e.target.value)}
                  placeholder="Search company, role, or skill..."
                  aria-label="Search internship opportunities"
                />
              </div>
              <select
                className="pf-opp-select"
                value={oppCompany}
                onChange={(e) => setOppCompany(e.target.value)}
                aria-label="Filter opportunities by company"
              >
                <option value="All">All Companies</option>
                <option value="TCS">TCS</option>
                <option value="Infosys">Infosys</option>
                <option value="Wipro">Wipro</option>
                <option value="Accenture">Accenture</option>
                <option value="IBM">IBM</option>
                <option value="Cognizant">Cognizant</option>
                <option value="Capgemini">Capgemini</option>
                <option value="Zoho">Zoho</option>
              </select>
              <select
                className="pf-opp-select"
                value={oppEligibility}
                onChange={(e) => setOppEligibility(e.target.value)}
                aria-label="Filter by eligibility"
              >
                <option value="All">All Eligibility</option>
                <option value="Eligible">Eligible Only</option>
                <option value="Not Eligible">Not Eligible</option>
              </select>
              <select
                className="pf-opp-select"
                value={oppDuration}
                onChange={(e) => setOppDuration(e.target.value)}
                aria-label="Filter by duration"
              >
                <option value="All">All Durations</option>
                <option value="8">8 Weeks</option>
                <option value="10">10 Weeks</option>
                <option value="12">12 Weeks</option>
              </select>
              <select
                className="pf-opp-select"
                value={oppSort}
                onChange={(e) => setOppSort(e.target.value)}
                aria-label="Sort opportunities"
              >
                <option value="eligibility">Sort: Eligibility</option>
                <option value="company">Sort: Company</option>
                <option value="role">Sort: Role</option>
                <option value="duration">Sort: Duration</option>
              </select>
            </div>

            {/* Eligible Opportunities */}
            <div className="pf-opp-group">
              <h3 className="pf-opp-group-title eligible">
                <CheckCircle2 size={16} /> Eligible Opportunities ({eligibleOpps.length})
              </h3>
              {eligibleOpps.length === 0 ? (
                <p className="pf-empty-text">
                  No eligible opportunities match your current filters.
                </p>
              ) : (
                <div className="pf-entry-grid">
                  {eligibleOpps.map((opp) => (
                    <div key={opp.id} className="pf-opp-card">
                      <div className="pf-opp-top">
                        <div className="pf-opp-company">
                          <span
                            className="pf-opp-logo"
                            style={{ backgroundColor: opp.companyColor }}
                          >
                            {opp.companyInitials}
                          </span>
                          <div>
                            <span className="pf-opp-cname">{opp.company}</span>
                            <h4>{opp.role}</h4>
                          </div>
                        </div>
                        <span className="pf-opp-status eligible">Eligible</span>
                      </div>

                      <p className="pf-opp-desc">{opp.description}</p>

                      <div className="pf-opp-meta">
                        <span>
                          <Clock size={12} /> {opp.duration}
                        </span>
                        <span>
                          <Calendar size={12} /> Deadline: {opp.deadline}
                        </span>
                      </div>

                      <div className="pf-opp-skills">
                        {opp.requiredSkills.map((sk) => (
                          <span key={sk}>{sk}</span>
                        ))}
                      </div>

                      <div className="pf-opp-criteria">
                        Criteria: Year {opp.criteria.minYear}+ • CGPA {opp.criteria.minCgpa}+ •{' '}
                        {opp.criteria.minProjects}+ Project(s) • {opp.criteria.minCertifications}+ Cert(s)
                      </div>

                      <div className="pf-opp-footer">
                        <span className="pf-sample-tag">Sample Demo</span>
                        <div className="pf-opp-card-actions">
                          <button
                            type="button"
                            className="pf-btn-secondary"
                            onClick={() => onNavigate?.(`/internships/${opp.id}`)}
                          >
                            <span>View Details</span>
                          </button>
                          {opp.application ? (
                            <>
                              <span className="pf-app-status-pill">
                                Applied • {opp.application.status}
                              </span>
                              <button
                                type="button"
                                className="pf-btn-primary"
                                onClick={() => onNavigate?.(`/internships/${opp.id}/apply`)}
                              >
                                <span>View Application</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="pf-btn-primary"
                              onClick={() => onNavigate?.(`/internships/${opp.id}/apply`)}
                            >
                              <span>Apply Now</span>
                              <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Not Eligible Opportunities */}
            <div className="pf-opp-group">
              <h3 className="pf-opp-group-title ineligible">
                <AlertCircle size={16} /> Not Eligible ({ineligibleOpps.length})
              </h3>
              {ineligibleOpps.length === 0 ? (
                <p className="pf-empty-text">
                  You meet the criteria for all available opportunities.
                </p>
              ) : (
                <div className="pf-entry-grid">
                  {ineligibleOpps.map((opp) => (
                    <div key={opp.id} className="pf-opp-card muted">
                      <div className="pf-opp-top">
                        <div className="pf-opp-company">
                          <span
                            className="pf-opp-logo"
                            style={{ backgroundColor: opp.companyColor }}
                          >
                            {opp.companyInitials}
                          </span>
                          <div>
                            <span className="pf-opp-cname">{opp.company}</span>
                            <h4>{opp.role}</h4>
                          </div>
                        </div>
                        <span className="pf-opp-status ineligible">Not Eligible</span>
                      </div>

                      <p className="pf-opp-desc">{opp.description}</p>

                      <div className="pf-opp-meta">
                        <span>
                          <Clock size={12} /> {opp.duration}
                        </span>
                        <span>
                          <Calendar size={12} /> Deadline: {opp.deadline}
                        </span>
                      </div>

                      <div className="pf-opp-missing">
                        <strong>Missing Requirements:</strong>
                        <ul>
                          {opp.eligibility.reasons.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="pf-opp-footer">
                        <span className="pf-sample-tag">Sample Opportunity</span>
                        <button
                          type="button"
                          className="pf-btn-secondary"
                          onClick={() => onNavigate?.(`/internships/${opp.id}`)}
                        >
                          <span>View Details</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </AccordionSection>
        )}


        {/* Internship Eligibility */}
        {shouldShow('eligibility') && (
          <AccordionSection
            id="eligibility"
            number="6B"
            title="Internship Eligibility"
            icon={CheckCircle2}
            isOpen={openSections.eligibility}
            onToggle={toggleSection}
          >
            <div className="pf-edu-grid">
              <div className="pf-edu-item">
                <span>Academic Year</span>
                <strong>{student.yearLabel}</strong>
              </div>
              <div className="pf-edu-item">
                <span>Current CGPA</span>
                <strong>{student.cgpa} / 10.0</strong>
              </div>
              <div className="pf-edu-item">
                <span>Technical Skills</span>
                <strong>{portfolio.skills?.length || 0} skills listed</strong>
              </div>
              <div className="pf-edu-item">
                <span>Projects Completed</span>
                <strong>{portfolio.projects?.length || 0} project(s)</strong>
              </div>
              <div className="pf-edu-item">
                <span>Certifications</span>
                <strong>{portfolio.certifications?.length || 0} certificate(s)</strong>
              </div>
              <div className="pf-edu-item">
                <span>Resume Status</span>
                <strong>{portfolio.resumeFile?.name ? 'Uploaded & Ready' : 'Missing'}</strong>
              </div>
            </div>
          </AccordionSection>
        )}

        {/* Internship Certificates */}
        {shouldShow('internCerts') && (
          <AccordionSection
            id="internCerts"
            number="6C"
            title="Internship Certificates"
            icon={Award}
            count={(portfolio.internships || []).filter((i) => i.certificateName).length}
            isOpen={openSections.internCerts}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => openAddItem('internships')}
              >
                <Plus size={13} /> Add Internship &amp; Certificate
              </button>
            }
          >
            {(portfolio.internships || []).some((i) => i.certificateName) ? (
              <div className="pf-entry-grid">
                {(portfolio.internships || [])
                  .filter((i) => i.certificateName)
                  .map((exp) => (
                    <div key={exp.id} className="pf-entry-card">
                      <div className="pf-entry-top">
                        <div>
                          <h3>{exp.role} Certificate</h3>
                          <span className="pf-entry-sub">
                            {exp.company} • {exp.duration}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="pf-icon-action"
                          onClick={() =>
                            setPreviewCert({
                              title: `${exp.role} Internship Certificate`,
                              issuer: exp.company,
                              date: exp.duration,
                              fileName: exp.certificateName,
                              fileUrl: exp.certificateUrl || null,
                            })
                          }
                        >
                          <Eye size={13} /> Preview
                        </button>
                      </div>
                      <p>File: {exp.certificateName}</p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="pf-empty-text">
                No internship certificates uploaded yet. Add or edit an internship experience entry to attach a certificate.
              </p>
            )}
          </AccordionSection>
        )}

        {/* 07. Certifications */}
        {shouldShow('certifications') && (
          <AccordionSection
            id="certifications"
            number="07"
            title="Certifications"
            icon={Award}
            count={portfolio.certifications?.length || 0}
            isOpen={openSections.certifications}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => openAddItem('certifications')}
              >
                <Plus size={13} /> Add Certificate
              </button>
            }
          >
            {portfolio.certifications?.length ? (
              <div className="pf-entry-grid">
                {portfolio.certifications.map((cert) => (
                  <div key={cert.id} className="pf-entry-card">
                    <div className="pf-entry-top">
                      <div>
                        <h3>{cert.title}</h3>
                        <span className="pf-entry-sub">
                          {cert.issuer} • {cert.date}
                        </span>
                      </div>
                      <div className="pf-entry-btns">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          aria-label="Preview certificate"
                          title="Preview Certificate"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditItem('certifications', cert)}
                          aria-label="Edit certificate"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('certifications', cert.id)}
                          aria-label="Delete certificate"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="pf-cert-file-row">
                      <span>{cert.fileName || 'Verified Digital Credential'}</span>
                      <button
                        type="button"
                        className="pf-link-edit"
                        onClick={() => setPreviewCert(cert)}
                      >
                        Preview Certificate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="pf-empty-text">No certifications added yet.</p>
            )}
          </AccordionSection>
        )}

        {/* 08. Resume Upload, Preview & Download */}
        {shouldShow('resume') && (
          <AccordionSection
            id="resume"
            number="08"
            title="Resume Upload, Preview & Download"
            icon={FileText}
            isOpen={openSections.resume}
            onToggle={toggleSection}
            action={
              <span className="pf-status-pill">
                <CheckCircle2 size={12} /> Ready
              </span>
            }
          >
            <div className="pf-resume-row">
              <div className="pf-resume-meta">
                <strong>{portfolio.resumeFile?.name || 'No resume uploaded'}</strong>
                <span>
                  {portfolio.resumeFile
                    ? `${portfolio.resumeFile.size} • Updated ${portfolio.resumeFile.uploadedAt}`
                    : 'Upload PDF, DOC, or DOCX (Max 5 MB)'}
                </span>
              </div>
              <div className="pf-resume-actions">
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => setShowResumePreview(true)}
                >
                  <Eye size={14} /> Preview
                </button>
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => resumeInputRef.current?.click()}
                >
                  <Upload size={14} /> Upload / Replace
                </button>
                <button
                  type="button"
                  className="pf-btn-primary"
                  onClick={() => handleDownloadResume()}
                >
                  <Download size={14} /> Download
                </button>
              </div>
              <input
                ref={resumeInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                hidden
                onChange={handleResumeUpload}
              />
            </div>
          </AccordionSection>
        )}

        {/* 09. Achievements */}
        {shouldShow('achievements') && (
          <AccordionSection
            id="achievements"
            number="09"
            title="Achievements"
            icon={Trophy}
            count={portfolio.achievements?.length || 0}
            isOpen={openSections.achievements}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => openAddItem('achievements')}
              >
                <Plus size={13} /> Add Achievement
              </button>
            }
          >
            {portfolio.achievements?.length ? (
              <div className="pf-entry-grid">
                {portfolio.achievements.map((ach) => (
                  <div key={ach.id} className="pf-entry-card">
                    <div className="pf-entry-top">
                      <div>
                        <h3>{ach.title}</h3>
                        <span className="pf-entry-sub">{ach.date}</span>
                      </div>
                      <div className="pf-entry-btns">
                        <button
                          type="button"
                          onClick={() => openEditItem('achievements', ach)}
                          aria-label="Edit achievement"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('achievements', ach.id)}
                          aria-label="Delete achievement"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p>{ach.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="pf-empty-text">No achievements added yet.</p>
            )}
          </AccordionSection>
        )}

        {/* 10. Events and Participation */}
        {shouldShow('events') && (
          <AccordionSection
            id="events"
            number="10"
            title="Events and Participation"
            icon={CalendarDays}
            count={portfolio.events?.length || 0}
            isOpen={openSections.events}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => openAddItem('events')}
              >
                <Plus size={13} /> Add Event
              </button>
            }
          >
            {portfolio.events?.length ? (
              <div className="pf-entry-grid">
                {portfolio.events.map((ev) => (
                  <div key={ev.id} className="pf-entry-card">
                    <div className="pf-entry-top">
                      <div>
                        <h3>{ev.title}</h3>
                        <span className="pf-entry-sub">
                          {ev.type} • {ev.organizer} • {ev.date}
                        </span>
                      </div>
                      <div className="pf-entry-btns">
                        <button
                          type="button"
                          onClick={() => openEditItem('events', ev)}
                          aria-label="Edit event"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('events', ev.id)}
                          aria-label="Delete event"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p>
                      <strong>Role:</strong> {ev.role} — {ev.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="pf-empty-text">No events or participation records added yet.</p>
            )}
          </AccordionSection>
        )}

        {/* 11. Placement & Internship Application History */}
        {shouldShow('applications') && (
          <AccordionSection
            id="applications"
            number="11"
            title="Placement & Internship Application History"
            icon={FileCheck2}
            count={(portfolio.placementApplications?.length || 0) + internshipApplications.length}
            isOpen={openSections.applications}
            onToggle={toggleSection}
            action={
              <button
                type="button"
                className="pf-icon-action"
                onClick={() => onNavigate?.('/drives')}
              >
                Browse Placement Drives
              </button>
            }
          >
            {(portfolio.placementApplications?.length || 0) > 0 || internshipApplications.length > 0 ? (
              <div className="pf-history-table-wrap">
                <table className="pf-history-table">
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Role &amp; Type</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(portfolio.placementApplications || []).map((app) => (
                      <tr key={`db-${app.id}`}>
                        <td>
                          <strong>{app.company_name}</strong>
                        </td>
                        <td>
                          {app.role_title}{' '}
                          <span className="pf-app-type-tag">
                            {app.application_type === 'drive' ? 'Drive' : 'Internship'}
                          </span>
                        </td>
                        <td>{String(app.applied_at || '').slice(0, 10)}</td>
                        <td>
                          <span className="pf-app-status-pill">{app.status}</span>
                        </td>
                      </tr>
                    ))}
                    {internshipApplications.map((app) => (
                      <tr key={app.internshipId}>
                        <td>
                          <strong>{app.company}</strong>
                        </td>
                        <td>
                          {app.role} <span className="pf-app-type-tag">Internship</span>
                        </td>
                        <td>{app.appliedAt}</td>
                        <td>
                          <span className="pf-app-status-pill">{app.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="pf-empty-cta">
                <p className="pf-empty-text">
                  No placement or internship applications submitted yet.
                </p>
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={openOpportunitiesSection}
                >
                  Explore Internship Opportunities
                </button>
              </div>
            )}
          </AccordionSection>
        )}

        {/* 12. Professional Course Enrollment History */}
        {shouldShow('courses') && (
          <AccordionSection
            id="courses"
            number="12"
            title="Professional Course Enrollment History"
            icon={BookOpen}
            count={enrolledProCourses.length}
            isOpen={openSections.courses}
            onToggle={toggleSection}
            action={
              onNavigate && (
                <button
                  type="button"
                  className="pf-icon-action"
                  onClick={() => onNavigate('/professional-courses')}
                >
                  Browse Pro Courses
                </button>
              )
            }
          >
            {enrolledProCourses.length ? (
              <div className="pf-history-table-wrap">
                <table className="pf-history-table">
                  <thead>
                    <tr>
                      <th>Course Name</th>
                      <th>Fee &amp; Payment</th>
                      <th>Start / Deadline</th>
                      <th>Progress</th>
                      <th>Completion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrolledProCourses.map(({ course, record }) => {
                      const daysLeft = getRemainingDays(record.deadlineDate);
                      const isDone = (record.progress || 0) === 100;
                      return (
                        <tr key={course.id}>
                          <td>
                            <strong>{course.title}</strong>
                            <div className="pf-table-sub">{course.durationLabel}</div>
                          </td>
                          <td>
                            <strong>{course.feeFormatted}</strong>
                            <div className="pf-table-sub">{record.paymentStatus}</div>
                          </td>
                          <td>
                            <div>{formatShortDate(record.startDate)}</div>
                            <div className="pf-table-sub">
                              Due: {formatShortDate(record.deadlineDate)}
                              {!isDone && daysLeft !== null ? ` (${Math.max(0, daysLeft)}d left)` : ''}
                            </div>
                          </td>
                          <td>
                            <div className="pf-mini-progress-wrap">
                              <span>{record.progress || 0}%</span>
                              <div className="pf-mini-progress">
                                <div style={{ width: `${record.progress || 0}%` }} />
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`pf-app-status-pill ${isDone ? 'done' : ''}`}>
                              {isDone
                                ? `Completed (${formatShortDate(record.completedDate)})`
                                : 'In Progress'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="pf-empty-cta">
                <p className="pf-empty-text">
                  You have not enrolled in any Professional Courses yet.
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    className="pf-btn-secondary"
                    onClick={() => onNavigate('/professional-courses')}
                  >
                    Explore Professional Courses
                  </button>
                )}
              </div>
            )}
          </AccordionSection>
        )}
      </div>

      {/* Internship Application Preview & Submission Modal */}
      {applyTarget && (
        <div className="pf-modal-backdrop" onClick={() => setApplyTarget(null)}>
          <div
            className="pf-modal-card pf-preview-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pf-apply-title"
          >
            <div className="pf-modal-head">
              <div>
                <h3 id="pf-apply-title">
                  Internship Application Preview — {applyTarget.company}
                </h3>
                <span className="pf-apply-role-sub">
                  {applyTarget.role} • {applyTarget.duration}
                </span>
              </div>
              <button type="button" onClick={() => setApplyTarget(null)}>
                <X size={18} />
              </button>
            </div>

            <form className="pf-apply-body" onSubmit={handleSubmitApplication}>
              <div className="pf-apply-top-row">
                <span className="pf-sample-tag">Sample Application Preview</span>
                <button
                  type="button"
                  className="pf-icon-action"
                  onClick={() => setIsEditingApply((p) => !p)}
                >
                  <Edit3 size={13} />{' '}
                  {isEditingApply ? 'Done Editing' : 'Edit Before Submission'}
                </button>
              </div>

              <div className="pf-apply-grid">
                <div className="pf-apply-block">
                  <h4>Student Profile</h4>
                  <p>
                    <strong>{student.name}</strong> ({student.registerNumber})
                  </p>
                  {isEditingApply ? (
                    <div className="pf-apply-edit-fields">
                      <label>
                        Email
                        <input
                          type="email"
                          value={applyDraft.email}
                          onChange={(e) =>
                            setApplyDraft((p) => ({ ...p, email: e.target.value }))
                          }
                        />
                      </label>
                      <label>
                        Phone
                        <input
                          type="text"
                          value={applyDraft.phone}
                          onChange={(e) =>
                            setApplyDraft((p) => ({ ...p, phone: e.target.value }))
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      <p>{applyDraft.email}</p>
                      <p>{applyDraft.phone}</p>
                    </>
                  )}
                </div>

                <div className="pf-apply-block">
                  <h4>Academic Details</h4>
                  <p>
                    {student.degree} — {student.department}
                  </p>
                  <p>
                    {student.yearLabel} ({student.semester}) • CGPA: {student.cgpa}
                  </p>
                  <p>Standing Arrears: {student.standingArrears ?? '0'}</p>
                </div>
              </div>

              <div className="pf-apply-block">
                <h4>Technical Skills</h4>
                {isEditingApply ? (
                  <input
                    type="text"
                    className="pf-apply-input"
                    value={applyDraft.skillsText}
                    onChange={(e) =>
                      setApplyDraft((p) => ({ ...p, skillsText: e.target.value }))
                    }
                    placeholder="Comma-separated skills"
                  />
                ) : (
                  <p>{applyDraft.skillsText || 'None listed'}</p>
                )}
              </div>

              <div className="pf-apply-block">
                <h4>Projects ({portfolio.projects?.length || 0})</h4>
                {(portfolio.projects || []).map((proj) => (
                  <p key={proj.id}>
                    <strong>{proj.title}</strong> ({proj.techStack}) — {proj.description}
                  </p>
                ))}
              </div>

              <div className="pf-apply-block">
                <h4>Resume Attached</h4>
                <div className="pf-apply-resume-line">
                  <span>
                    {portfolio.resumeFile?.name || 'Formatted Portfolio Resume'} (
                    {portfolio.resumeFile?.size || 'Ready'})
                  </span>
                  <button
                    type="button"
                    className="pf-link-edit"
                    onClick={() => setShowResumePreview(true)}
                  >
                    Preview Resume
                  </button>
                </div>
              </div>

              <div className="pf-apply-block">
                <h4>Cover Note</h4>
                <textarea
                  rows={2}
                  className="pf-apply-textarea"
                  value={applyDraft.coverNote}
                  onChange={(e) =>
                    setApplyDraft((p) => ({ ...p, coverNote: e.target.value }))
                  }
                />
              </div>

              <div className="pf-modal-footer">
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => setApplyTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="pf-btn-primary">
                  <CheckCircle2 size={15} />
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Personal & Education Modal */}
      {showOverviewModal && (
        <div
          className="pf-modal-backdrop"
          onClick={() => setShowOverviewModal(false)}
        >
          <div className="pf-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal-head">
              <h3>Edit Personal &amp; Education Details</h3>
              <button type="button" onClick={() => setShowOverviewModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form className="pf-modal-form" onSubmit={handleSaveOverview}>
              <div className="pf-modal-grid">
                <label>
                  Full Name
                  <input
                    type="text"
                    value={overviewDraft.name || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={overviewDraft.email || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Phone
                  <input
                    type="text"
                    value={overviewDraft.phone || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, phone: e.target.value }))
                    }
                  />
                </label>
                <label>
                  CGPA
                  <input
                    type="text"
                    value={overviewDraft.cgpa || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, cgpa: e.target.value }))
                    }
                  />
                </label>
                <label>
                  10th Percentage
                  <input
                    type="text"
                    value={overviewDraft.tenthPercent || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, tenthPercent: e.target.value }))
                    }
                  />
                </label>
                <label>
                  12th Percentage
                  <input
                    type="text"
                    value={overviewDraft.twelfthPercent || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, twelfthPercent: e.target.value }))
                    }
                  />
                </label>
                <label>
                  LinkedIn URL
                  <input
                    type="url"
                    value={overviewDraft.linkedin || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, linkedin: e.target.value }))
                    }
                  />
                </label>
                <label>
                  GitHub URL
                  <input
                    type="url"
                    value={overviewDraft.github || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, github: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Standing Arrears (Backlogs)
                  <input
                    type="number"
                    min="0"
                    value={overviewDraft.standingArrears ?? '0'}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, standingArrears: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Department
                  <input
                    type="text"
                    value={overviewDraft.department || ''}
                    onChange={(e) =>
                      setOverviewDraft((p) => ({ ...p, department: e.target.value }))
                    }
                  />
                </label>
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '10px', fontSize: '12.5px', fontWeight: 600 }}>
                Semester Marks (one per line, e.g. Sem 1: 8.6)
                <textarea
                  rows={3}
                  className="pf-textarea"
                  value={
                    overviewDraft.semesterMarksText !== undefined
                      ? overviewDraft.semesterMarksText
                      : (overviewDraft.semesterMarks || [])
                          .map((m) => `${m.semester}: ${m.gpa}`)
                          .join('\n')
                  }
                  onChange={(e) =>
                    setOverviewDraft((p) => ({ ...p, semesterMarksText: e.target.value }))
                  }
                />
              </label>
              <div className="pf-modal-footer">
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => setShowOverviewModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="pf-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Entry Modal */}
      {itemModal && (
        <div className="pf-modal-backdrop" onClick={() => setItemModal(null)}>
          <div className="pf-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal-head">
              <h3>
                {itemModal.item ? 'Edit' : 'Add'}{' '}
                {itemModal.section === 'projects'
                  ? 'Project'
                  : itemModal.section === 'internships'
                  ? 'Internship Experience'
                  : itemModal.section === 'certifications'
                  ? 'Certification'
                  : itemModal.section === 'events'
                  ? 'Event / Participation'
                  : 'Achievement'}
              </h3>
              <button type="button" onClick={() => setItemModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form className="pf-modal-form" onSubmit={handleSaveItem}>
              {itemModal.section === 'projects' && (
                <>
                  <label>
                    Project Title
                    <input
                      type="text"
                      required
                      value={itemDraft.title || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Tech Stack
                    <input
                      type="text"
                      required
                      value={itemDraft.techStack || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, techStack: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      rows={3}
                      required
                      value={itemDraft.description || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Repository / Demo Link
                    <input
                      type="url"
                      value={itemDraft.link || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, link: e.target.value }))
                      }
                    />
                  </label>
                </>
              )}

              {itemModal.section === 'internships' && (
                <>
                  <label>
                    Company Name
                    <input
                      type="text"
                      required
                      value={itemDraft.company || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, company: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Internship Role
                    <input
                      type="text"
                      required
                      value={itemDraft.role || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, role: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Duration
                    <input
                      type="text"
                      required
                      placeholder="e.g. May 2026 – Jul 2026"
                      value={itemDraft.duration || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, duration: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Responsibilities
                    <textarea
                      rows={3}
                      required
                      value={itemDraft.responsibilities || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, responsibilities: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Skills Gained
                    <input
                      type="text"
                      placeholder="e.g. React.js, REST APIs, Git"
                      value={itemDraft.skillsGained || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, skillsGained: e.target.value }))
                      }
                    />
                  </label>
                  <div className="pf-cert-upload-row">
                    <span>
                      {itemDraft.certificateName || 'No internship certificate attached'}
                    </span>
                    <button
                      type="button"
                      className="pf-btn-secondary"
                      onClick={() => internCertInputRef.current?.click()}
                    >
                      <Upload size={14} /> Upload Certificate
                    </button>
                    <input
                      ref={internCertInputRef}
                      type="file"
                      accept=".pdf,image/*"
                      hidden
                      onChange={handleInternshipCertUpload}
                    />
                  </div>
                </>
              )}

              {itemModal.section === 'certifications' && (
                <>
                  <label>
                    Certification Title
                    <input
                      type="text"
                      required
                      value={itemDraft.title || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Issuing Organization
                    <input
                      type="text"
                      required
                      value={itemDraft.issuer || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, issuer: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Issue Date
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mar 2026"
                      value={itemDraft.date || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, date: e.target.value }))
                      }
                    />
                  </label>
                  <div className="pf-cert-upload-row">
                    <span>{itemDraft.fileName || 'No certificate file attached'}</span>
                    <button
                      type="button"
                      className="pf-btn-secondary"
                      onClick={() => certFileInputRef.current?.click()}
                    >
                      <Upload size={14} /> Upload Certificate
                    </button>
                    <input
                      ref={certFileInputRef}
                      type="file"
                      accept=".pdf,image/*"
                      hidden
                      onChange={handleCertFileUpload}
                    />
                  </div>
                </>
              )}

              {itemModal.section === 'achievements' && (
                <>
                  <label>
                    Achievement Title
                    <input
                      type="text"
                      required
                      value={itemDraft.title || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      rows={2}
                      required
                      value={itemDraft.description || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Date / Year
                    <input
                      type="text"
                      required
                      value={itemDraft.date || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, date: e.target.value }))
                      }
                    />
                  </label>
                </>
              )}

              {itemModal.section === 'events' && (
                <>
                  <label>
                    Event Title
                    <input
                      type="text"
                      required
                      value={itemDraft.title || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                  </label>
                  <div className="pf-modal-grid">
                    <label>
                      Event Type
                      <select
                        value={itemDraft.type || 'Hackathon'}
                        onChange={(e) =>
                          setItemDraft((p) => ({ ...p, type: e.target.value }))
                        }
                      >
                        <option value="Hackathon">Hackathon</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Coding Contest">Coding Contest</option>
                        <option value="Seminar">Seminar</option>
                      </select>
                    </label>
                    <label>
                      Date
                      <input
                        type="text"
                        required
                        placeholder="e.g. Feb 2026"
                        value={itemDraft.date || ''}
                        onChange={(e) =>
                          setItemDraft((p) => ({ ...p, date: e.target.value }))
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Organizer
                    <input
                      type="text"
                      required
                      value={itemDraft.organizer || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, organizer: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Your Role
                    <input
                      type="text"
                      required
                      placeholder="e.g. Participant, Team Lead"
                      value={itemDraft.role || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, role: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      rows={2}
                      required
                      value={itemDraft.description || ''}
                      onChange={(e) =>
                        setItemDraft((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </label>
                </>
              )}

              <div className="pf-modal-footer">
                <button
                  type="button"
                  className="pf-btn-secondary"
                  onClick={() => setItemModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="pf-btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div className="pf-modal-backdrop" onClick={() => setPreviewCert(null)}>
          <div
            className="pf-modal-card pf-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pf-modal-head">
              <h3>Certificate Preview</h3>
              <button type="button" onClick={() => setPreviewCert(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="pf-cert-preview-body">
              {previewCert.fileUrl && !previewCert.fileName?.endsWith('.pdf') ? (
                <img
                  src={previewCert.fileUrl}
                  alt={previewCert.title}
                  className="pf-cert-preview-img"
                />
              ) : (
                <div className="pf-cert-card-frame">
                  <span className="pf-cert-brand">CRAFFIX LMS VERIFIED CREDENTIAL</span>
                  <h4>{previewCert.title}</h4>
                  <p>
                    Awarded to <strong>{student.name}</strong> ({student.registerNumber})
                  </p>
                  <p className="pf-cert-issuer">
                    Issued by {previewCert.issuer} • {previewCert.date}
                  </p>
                  {previewCert.fileName && (
                    <span className="pf-cert-filename">File: {previewCert.fileName}</span>
                  )}
                </div>
              )}
            </div>
            <div className="pf-modal-footer" style={{ padding: '12px 20px' }}>
              <button
                type="button"
                className="pf-btn-secondary"
                onClick={() => setPreviewCert(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio & Resume Preview Modal */}
      {showResumePreview && (
        <div
          className="pf-modal-backdrop"
          onClick={() => setShowResumePreview(false)}
        >
          <div
            className="pf-modal-card pf-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pf-modal-head">
              <h3>Portfolio &amp; Resume Preview</h3>
              <button type="button" onClick={() => setShowResumePreview(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="pf-resume-sheet">
              <div className="pf-sheet-header">
                <h2>{student.name}</h2>
                <p>
                  {student.degree} ({student.department}) • {student.college}
                </p>
                <p>
                  {student.email} • {student.phone} • CGPA: {student.cgpa}
                </p>
              </div>
              <div className="pf-sheet-block">
                <h4>About Me</h4>
                <p>{portfolio.aboutMe}</p>
              </div>
              <div className="pf-sheet-block">
                <h4>Technical Skills</h4>
                <p>{(portfolio.skills || []).join(' • ')}</p>
              </div>
              <div className="pf-sheet-block">
                <h4>Projects</h4>
                {(portfolio.projects || []).map((p) => (
                  <p key={p.id}>
                    <strong>{p.title}</strong> ({p.techStack}) — {p.description}
                  </p>
                ))}
              </div>
              {portfolio.internships?.length > 0 && (
                <div className="pf-sheet-block">
                  <h4>Internship Experience</h4>
                  {portfolio.internships.map((i) => (
                    <p key={i.id}>
                      <strong>{i.role}</strong> at {i.company} ({i.duration}) —{' '}
                      {i.responsibilities || i.description}
                    </p>
                  ))}
                </div>
              )}
              {portfolio.certifications?.length > 0 && (
                <div className="pf-sheet-block">
                  <h4>Certifications</h4>
                  {portfolio.certifications.map((c) => (
                    <p key={c.id}>
                      {c.title} — {c.issuer} ({c.date})
                    </p>
                  ))}
                </div>
              )}
              {portfolio.events?.length > 0 && (
                <div className="pf-sheet-block">
                  <h4>Events &amp; Participation</h4>
                  {portfolio.events.map((ev) => (
                    <p key={ev.id}>
                      <strong>{ev.title}</strong> ({ev.type}, {ev.date}) — {ev.role}
                    </p>
                  ))}
                </div>
              )}
            </div>
            <div className="pf-modal-footer" style={{ padding: '12px 20px' }}>
              <button
                type="button"
                className="pf-btn-secondary"
                onClick={() => setShowResumePreview(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="pf-btn-primary"
                onClick={() => handleDownloadResume()}
              >
                <Download size={14} /> Download Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
