import React, { useState, useMemo } from 'react';
import { FileText, Download, Sparkles, CheckCircle2, FileCheck, Printer } from 'lucide-react';
import { createResumeVersion, loadResumeVersions } from '../ResumeATS/resumeService';
import '../../styles/modulesCommon.css';

export default function ResumeBuilderPage({
  student,
  portfolio,
  academicYear = 2,
  onNavigate,
  onNotify,
}) {
  const isAdvanced = Number(academicYear) >= 3;
  const regNo = student?.registerNumber || 'default';

  const [form, setForm] = useState(() => ({
    fullName: student?.name || 'Student Name',
    email: student?.email || '',
    phone: student?.phone || '',
    linkedin: student?.linkedin || '',
    github: student?.github || '',
    targetRole: portfolio?.careerInterests?.targetRoles || 'Software Engineer',
    summary:
      portfolio?.aboutMe ||
      `${student?.yearLabel || 'Engineering'} Computer Science student skilled in problem solving, software development, and core CS fundamentals.`,
    skills: (portfolio?.skills || ['Java', 'Python', 'Data Structures', 'SQL']).join(', '),
    education: `${student?.degree || 'B.E - CSE'}, ${student?.college || 'Sri Ramakrishna Institute of Technology'} (${student?.batch || '2027'}) — CGPA: ${student?.cgpa || '8.5'}`,
    projectsText: (portfolio?.projects || [])
      .map((p) => `${p.title} (${p.techStack || p.tech || 'Tech'}): ${p.description || 'Built end-to-end solution.'}`)
      .join('\n'),
    experienceText: (portfolio?.internships || [])
      .map((i) => `${i.role} at ${i.company} (${i.duration || 'Internship'}): ${i.responsibilities || ''}`)
      .join('\n'),
    certificationsText: (portfolio?.certifications || [])
      .map((c) => `${c.title} — ${c.issuer || 'Verified'} (${c.date || '2026'})`)
      .join('\n'),
    achievementsText: (portfolio?.achievements || [])
      .map((a) => `${a.title}: ${a.description || ''}`)
      .join('\n'),
  }));

  const [template, setTemplate] = useState(isAdvanced ? 'ats-executive' : 'clean-foundation');
  const [savedCount, setSavedCount] = useState(() => loadResumeVersions(regNo).length);

  const resumeText = useMemo(() => {
    const sections = [
      `${form.fullName.toUpperCase()}`,
      `${form.email} | ${form.phone} | ${form.linkedin} | ${form.github}`,
      `Target Role: ${form.targetRole}`,
      '',
      'PROFESSIONAL SUMMARY',
      form.summary,
      '',
      'EDUCATION',
      form.education,
      '',
      'TECHNICAL SKILLS',
      form.skills,
      '',
      'PROJECTS',
      form.projectsText || 'Add your projects to strengthen ATS keyword alignment.',
    ];
    if (form.experienceText.trim()) {
      sections.push('', 'INTERNSHIPS & EXPERIENCE', form.experienceText);
    }
    if (form.certificationsText.trim()) {
      sections.push('', 'CERTIFICATIONS', form.certificationsText);
    }
    if (isAdvanced && form.achievementsText.trim()) {
      sections.push('', 'ACHIEVEMENTS & LEADERSHIP', form.achievementsText);
    }
    return sections.join('\n');
  }, [form, isAdvanced]);

  const completionPct = useMemo(() => {
    const checks = [
      form.fullName.trim(),
      form.email.trim(),
      form.summary.trim().length >= 30,
      form.skills.split(',').filter((s) => s.trim()).length >= 4,
      form.projectsText.trim().length > 10,
      form.education.trim(),
      form.certificationsText.trim() || form.experienceText.trim(),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form]);

  function handleSaveToAtsVersions() {
    const label = `${isAdvanced ? 'Advanced' : 'Basic'} Resume (${form.targetRole})`;
    const list = createResumeVersion(regNo, {
      name: `${label}.txt`,
      text: resumeText,
      targetRole: form.targetRole,
    });
    setSavedCount(list.length);
    onNotify?.('Resume saved to Resume Versions! Open ATS Checker to score it.');
  }

  function handleDownloadTxt() {
    const blob = new Blob([resumeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.fullName.replace(/\s+/g, '_')}_Resume.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify?.('Resume downloaded!');
  }

  return (
    <div className="np-mod-page">
      <div className="np-mod-hero">
        <div>
          <h1>
            <FileText size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            {isAdvanced ? 'Advanced Resume Builder' : 'Resume Builder (Basic)'}
          </h1>
          <p>
            {isAdvanced
              ? 'Craft an ATS-optimized, company-targeted resume synced with your projects, internships, and achievements.'
              : 'Build your clean first technical resume directly from your NeoPAT skills, projects, and certifications.'}
          </p>
        </div>
        <div className="np-mod-hero-actions">
          <button type="button" className="np-hero-btn secondary" onClick={() => onNavigate?.('/placement-tools/resume-ats')}>
            <FileCheck size={15} /> ATS Checker ({savedCount})
          </button>
          <button type="button" className="np-hero-btn" onClick={handleSaveToAtsVersions}>
            <Sparkles size={15} /> Save &amp; Send to ATS
          </button>
        </div>
      </div>

      <div className="np-kpi-grid">
        <div className="np-kpi-card">
          <span className="np-kpi-icon green"><CheckCircle2 size={18} /></span>
          <div><strong className="np-kpi-val">{completionPct}%</strong><span className="np-kpi-label">Resume Completeness</span></div>
        </div>
        <div className="np-kpi-card">
          <span className="np-kpi-icon blue"><FileText size={18} /></span>
          <div><strong className="np-kpi-val">{savedCount}</strong><span className="np-kpi-label">Saved Versions</span></div>
        </div>
      </div>

      <div className="np-two-col-grid">
        {/* Editor */}
        <section className="np-card">
          <div className="np-card-header">
            <h2 className="np-card-title">Resume Details</h2>
            {isAdvanced && (
              <select className="np-select" value={template} onChange={(e) => setTemplate(e.target.value)}>
                <option value="ats-executive">ATS Product Engineer</option>
                <option value="clean-foundation">Clean Technical Classic</option>
              </select>
            )}
          </div>

          <div className="np-form-grid">
            <div className="np-field">
              <label>Full Name</label>
              <input className="np-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="np-field">
              <label>Target Role</label>
              <input className="np-input" value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} />
            </div>
            <div className="np-field">
              <label>Email</label>
              <input className="np-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="np-field">
              <label>Phone</label>
              <input className="np-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>

          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Professional Summary</label>
            <textarea className="np-textarea" rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>

          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Education</label>
            <input className="np-input" value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} />
          </div>

          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Technical Skills (comma-separated)</label>
            <input className="np-input" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
          </div>

          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Projects (one per line with impact &amp; stack)</label>
            <textarea className="np-textarea" rows={3} value={form.projectsText} onChange={(e) => setForm({ ...form, projectsText: e.target.value })} />
          </div>

          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Internships / Practical Experience</label>
            <textarea className="np-textarea" rows={2} value={form.experienceText} onChange={(e) => setForm({ ...form, experienceText: e.target.value })} />
          </div>

          <div className="np-field" style={{ marginTop: 10 }}>
            <label>Certifications</label>
            <textarea className="np-textarea" rows={2} value={form.certificationsText} onChange={(e) => setForm({ ...form, certificationsText: e.target.value })} />
          </div>

          {isAdvanced && (
            <div className="np-field" style={{ marginTop: 10 }}>
              <label>Achievements &amp; Quantified Highlights</label>
              <textarea className="np-textarea" rows={2} value={form.achievementsText} onChange={(e) => setForm({ ...form, achievementsText: e.target.value })} />
            </div>
          )}
        </section>

        {/* Live Preview */}
        <section className="np-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="np-card-header">
            <h2 className="np-card-title">Live ATS Resume Preview ({template})</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="np-btn-outline" onClick={() => window.print()}>
                <Printer size={14} /> Print / PDF
              </button>
              <button type="button" className="np-btn-primary" onClick={handleDownloadTxt}>
                <Download size={14} /> Download
              </button>
            </div>
          </div>

          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: 20,
              fontFamily: 'Georgia, serif',
              fontSize: 13,
              lineHeight: 1.55,
              color: '#0f172a',
              whiteSpace: 'pre-wrap',
              boxShadow: 'inset 0 0 0 1px #f1f5f9',
            }}
          >
            <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: 8, marginBottom: 12 }}>
              <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-sans)' }}>{form.fullName}</div>
              <div style={{ fontSize: 12, color: '#475569', fontFamily: 'var(--font-sans)' }}>
                {form.email} {form.phone ? `• ${form.phone}` : ''} {form.github ? `• ${form.github}` : ''}
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#1d4ed8', fontFamily: 'var(--font-sans)', marginTop: 2 }}>
                Target Role: {form.targetRole}
              </div>
            </div>

            <PreviewBlock title="Summary" content={form.summary} />
            <PreviewBlock title="Education" content={form.education} />
            <PreviewBlock title="Technical Skills" content={form.skills} />
            <PreviewBlock title="Projects" content={form.projectsText || 'No projects added yet.'} />
            {form.experienceText.trim() && <PreviewBlock title="Experience" content={form.experienceText} />}
            {form.certificationsText.trim() && <PreviewBlock title="Certifications" content={form.certificationsText} />}
            {isAdvanced && form.achievementsText.trim() && (
              <PreviewBlock title="Achievements" content={form.achievementsText} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function PreviewBlock({ title, content }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: '#1e3a8a', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0', paddingBottom: 2, marginBottom: 4 }}>
        {title}
      </div>
      <div>{content}</div>
    </div>
  );
}
