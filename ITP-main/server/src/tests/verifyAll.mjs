import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Use an isolated temporary database for automated verification
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'neopat-test-'));
process.env.DB_PATH = path.join(tempDir, 'neopat-test.db');
process.env.NODE_ENV = 'test';

const { initDb, closeDb } = await import('../db/database.js');
const { seedDatabase } = await import('../db/seed.js');
const { createApp } = await import('../app.js');

await initDb();
await seedDatabase({ force: true });

const app = createApp();
let server = app.listen(0);
let baseUrl = `http://127.0.0.1:${server.address().port}`;

async function apiCall(pathname, { method = 'GET', token = '', body = null, formData = null } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!formData && body !== null) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers,
    body: formData ? formData : body !== null ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json, headers: res.headers };
}

try {
  console.log('1. Testing Health Endpoint...');
  const health = await apiCall('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.success, true);

  console.log('2. Testing Authentication (Student, Faculty, Admin, Alumni & Registration)...');
  const stuLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'demo.student@srit.edu', password: 'Demo@123' },
  });
  assert.equal(stuLogin.status, 200);
  const stuToken = stuLogin.json.data.token;

  console.log('2a. Testing Academic Year Selection for all four student demos...');
  const demoStudentCredentials = [
    { email: 'firstyear@srit.edu', year: 1 },
    { email: 'secondyear@srit.edu', year: 2 },
    { email: 'demo.student@srit.edu', year: 3 },
    { email: 'fourthyear@srit.edu', year: 4 },
  ];
  const demoStudents = [];
  for (const [index, credentials] of demoStudentCredentials.entries()) {
    const login = credentials.email === 'demo.student@srit.edu'
      ? stuLogin
      : await apiCall('/api/auth/login', {
          method: 'POST',
          body: { email: credentials.email, password: 'Demo@123' },
        });
    assert.equal(login.status, 200);
    demoStudents.push({
      token: login.json.data.token,
      userId: login.json.data.user.id,
      expectedYear: credentials.year,
      session: `202${6 + index}-${2027 + index}`,
    });
  }

  for (const student of demoStudents) {
    const saved = await apiCall('/api/profile/academic-details', {
      method: 'PUT',
      token: student.token,
      body: {
        yearOfStudy: student.expectedYear,
        academicSession: student.session,
      },
    });
    assert.equal(saved.status, 200);
    assert.equal(saved.json.data.student.academicYear, student.expectedYear);
    assert.equal(saved.json.data.student.academicSession, student.session);

    const profile = await apiCall('/api/profile', { token: student.token });
    assert.equal(profile.status, 200);
    assert.equal(profile.json.data.student.academicSession, student.session);
  }

  const firstStudentSession = demoStudents[0].session;
  const otherStudentUpdate = await apiCall('/api/profile/academic-details', {
    method: 'PUT',
    token: demoStudents[1].token,
    body: {
      userId: demoStudents[0].userId,
      yearOfStudy: 2,
      academicSession: '2030-2031',
    },
  });
  assert.equal(otherStudentUpdate.status, 200);
  const firstStudentProfile = await apiCall('/api/profile', {
    token: demoStudents[0].token,
  });
  assert.equal(firstStudentProfile.json.data.student.academicSession, firstStudentSession);
  const secondStudentProfile = await apiCall('/api/profile', {
    token: demoStudents[1].token,
  });
  assert.equal(secondStudentProfile.json.data.student.academicSession, '2030-2031');

  const invalidAcademicDetails = await apiCall('/api/profile/academic-details', {
    method: 'PUT',
    token: stuToken,
    body: { yearOfStudy: 5, academicSession: '2031-2032' },
  });
  assert.equal(invalidAcademicDetails.status, 400);

  console.log('2b. Testing persistence after database and server restart...');
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  closeDb();
  await initDb();
  server = app.listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  for (const student of demoStudents) {
    const profile = await apiCall('/api/profile', { token: student.token });
    assert.equal(profile.status, 200);
    const expectedSession =
      student === demoStudents[1] ? '2030-2031' : student.session;
    assert.equal(profile.json.data.student.academicSession, expectedSession);
  }
  const relogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'demo.student@srit.edu', password: 'Demo@123' },
  });
  assert.equal(relogin.status, 200);
  const reloginProfile = await apiCall('/api/profile', {
    token: relogin.json.data.token,
  });
  assert.equal(
    reloginProfile.json.data.student.academicSession,
    demoStudents[2].session
  );
  assert.ok(stuToken);

  const facLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'faculty@srit.edu', password: 'Faculty@123' },
  });
  assert.equal(facLogin.status, 200);
  const facToken = facLogin.json.data.token;

  const admLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@srit.edu', password: 'Admin@123' },
  });
  assert.equal(admLogin.status, 200);
  const admToken = admLogin.json.data.token;

  const almLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'arjun.zoho@alumni.srit.edu', password: 'Alumni@123' },
  });
  assert.equal(almLogin.status, 200);
  const almToken = almLogin.json.data.token;

  const regRes = await apiCall('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Test Student',
      email: 'new.student@srit.edu',
      password: 'Password123',
      role: 'student',
      academicYear: 3,
    },
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.json.data.user.yearConfirmed, true);
  assert.equal(regRes.json.data.user.academicYear, 3);

  const regNoYear = await apiCall('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Pending Year Student',
      email: 'pending.year@srit.edu',
      password: 'Password123',
      role: 'student',
    },
  });
  assert.equal(regNoYear.status, 201);
  assert.equal(regNoYear.json.data.user.yearConfirmed, false);

  const confirmYearRes = await apiCall('/api/profile/academic-year', {
    method: 'PUT',
    token: regNoYear.json.data.token,
    body: { academicYear: 2 },
  });
  assert.equal(confirmYearRes.status, 200);
  assert.equal(confirmYearRes.json.data.student.academicYear, 2);
  assert.equal(confirmYearRes.json.data.student.yearLabel, '2nd Year');
  assert.equal(confirmYearRes.json.data.student.yearConfirmed, true);

  console.log('3. Testing Role-Based Access Control (RBAC)...');
  const forbiddenOverview = await apiCall('/api/admin/overview', { token: stuToken });
  assert.equal(forbiddenOverview.status, 403);
  const forbiddenRoleCreate = await apiCall('/api/skill-gap/roles', {
    method: 'POST',
    token: stuToken,
    body: { title: 'Hacker', requirements: [{ skillName: 'Python' }] },
  });
  assert.equal(forbiddenRoleCreate.status, 403);
  const forbiddenSchedCreate = await apiCall('/api/interviews/schedules', {
    method: 'POST',
    token: stuToken,
    body: { companyId: 1, title: 'Bypass' },
  });
  assert.equal(forbiddenSchedCreate.status, 403);

  console.log('4. Testing Module 11: Unified Student Profile & Resume Upload/Download...');
  const profUpdate = await apiCall('/api/profile/personal', {
    method: 'PUT',
    token: stuToken,
    body: { phone: '+91 90000 11111', aboutMe: 'Updated full-stack student bio.' },
  });
  assert.equal(profUpdate.status, 200);
  assert.equal(profUpdate.json.data.student.phone, '+91 90000 11111');

  const skillAdd = await apiCall('/api/profile/skills', {
    method: 'POST',
    token: stuToken,
    body: { name: 'Docker', category: 'technical', proficiencyLevel: 'Intermediate' },
  });
  assert.equal(skillAdd.status, 201);

  const projAdd = await apiCall('/api/profile/projects', {
    method: 'POST',
    token: stuToken,
    body: {
      title: 'Verification Test App',
      techStack: 'React, Express, SQLite',
      description: 'End-to-end tested project.',
    },
  });
  assert.equal(projAdd.status, 201);

  // Resume file upload & download
  const fd = new FormData();
  fd.append('resume', new Blob(['%PDF-1.4\nNeoPAT Test Resume\n'], { type: 'application/pdf' }), 'test_resume.pdf');
  const uploadRes = await apiCall('/api/profile/resume', {
    method: 'POST',
    token: stuToken,
    formData: fd,
  });
  assert.equal(uploadRes.status, 201);
  const resumeId = uploadRes.json.data.portfolio.resumeFile.id;
  assert.ok(resumeId);

  const dlRes = await fetch(`${baseUrl}/api/profile/resume/download/${resumeId}`, {
    headers: { Authorization: `Bearer ${stuToken}` },
  });
  assert.equal(dlRes.status, 200);
  const dlText = await dlRes.text();
  assert.ok(dlText.includes('NeoPAT Test Resume'));

  console.log('5. Testing Module 7: Interview Booking Tracker & Duplicate/Conflict Prevention...');
  const schedList = await apiCall('/api/interviews/schedules', { token: stuToken });
  assert.equal(schedList.status, 200);
  const openSlot = schedList.json.data.find((s) => s.status === 'Open' && !s.my_booking_id);
  assert.ok(openSlot, 'Expected an unbooked open interview schedule');

  const bookOk = await apiCall('/api/interviews/bookings', {
    method: 'POST',
    token: stuToken,
    body: { scheduleId: openSlot.id, studentNotes: 'Ready for technical mock' },
  });
  assert.equal(bookOk.status, 201);
  const bookingId = bookOk.json.data.bookingId;

  const bookDup = await apiCall('/api/interviews/bookings', {
    method: 'POST',
    token: stuToken,
    body: { scheduleId: openSlot.id },
  });
  assert.equal(bookDup.status, 409, 'Duplicate booking must be prevented');

  const fbRes = await apiCall(`/api/interviews/bookings/${bookingId}/feedback`, {
    method: 'POST',
    token: facToken,
    body: {
      technicalScore: 9,
      communicationScore: 8,
      problemSolvingScore: 9,
      strengths: 'Strong SQL and DSA',
      improvements: 'Explain edge cases faster',
      comments: 'Great session',
      recommendation: 'Ready',
    },
  });
  assert.equal(fbRes.status, 201);

  console.log('6. Testing Module 8: Senior & Alumni Connect...');
  const zohoSearch = await apiCall('/api/alumni?company=Zoho', { token: stuToken });
  assert.equal(zohoSearch.status, 200);
  assert.ok(zohoSearch.json.data.some((a) => a.company.includes('Zoho')));

  const infosysAlum = (await apiCall('/api/alumni?company=Infosys', { token: stuToken })).json.data[0];
  assert.ok(infosysAlum);
  const mReq = await apiCall('/api/alumni/mentorship/requests', {
    method: 'POST',
    token: stuToken,
    body: {
      alumniId: infosysAlum.id,
      topic: 'Infosys SP Prep',
      targetCompany: 'Infosys',
      message: 'Looking for guidance on DP problems.',
    },
  });
  assert.equal(mReq.status, 201);

  const acceptReq = await apiCall(`/api/alumni/mentorship/requests/${mReq.json.data.id}/respond`, {
    method: 'PATCH',
    token: admToken,
    body: { status: 'Accepted', response: 'Approved for mentorship.' },
  });
  assert.equal(acceptReq.status, 200);

  const sendMsg = await apiCall(`/api/alumni/mentorship/requests/${mReq.json.data.id}/messages`, {
    method: 'POST',
    token: stuToken,
    body: { message: 'Thanks for connecting!' },
  });
  assert.equal(sendMsg.status, 201);

  console.log('7. Testing Module 9: Skill Gap Analyzer & Admin Role Management...');
  const rolesRes = await apiCall('/api/skill-gap/roles', { token: stuToken });
  assert.equal(rolesRes.status, 200);
  assert.ok(rolesRes.json.data.length >= 8, 'Expected at least 8 predefined job roles');

  const fullStackRole = rolesRes.json.data.find((r) => r.title === 'Full Stack Developer');
  const analyzeRes = await apiCall('/api/skill-gap/analyze', {
    method: 'POST',
    token: stuToken,
    body: { jobRoleId: fullStackRole.id },
  });
  assert.equal(analyzeRes.status, 200);
  assert.ok(typeof analyzeRes.json.data.assessment.matchPercentage === 'number');
  assert.ok(analyzeRes.json.data.roadmap.steps.length > 0);

  const toggleStep = await apiCall(`/api/skill-gap/roadmaps/${analyzeRes.json.data.roadmap.id}/step`, {
    method: 'PATCH',
    token: stuToken,
    body: { stepId: analyzeRes.json.data.roadmap.steps[0].id },
  });
  assert.equal(toggleStep.status, 200);
  assert.ok(toggleStep.json.data.progressPercentage > 0);

  const customRole = await apiCall('/api/skill-gap/roles', {
    method: 'POST',
    token: admToken,
    body: {
      title: 'Site Reliability Engineer',
      category: 'Cloud',
      requirements: [{ skillName: 'Linux', requiredLevel: 'Advanced', importance: 'core' }],
    },
  });
  assert.equal(customRole.status, 201);

  console.log('8. Testing Module 10: Smart Notifications & Weekly Digest...');
  const notifRes = await apiCall('/api/notifications', { token: stuToken });
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.json.data.items.length > 0);

  const digestRes = await apiCall('/api/notifications/digests/generate', {
    method: 'POST',
    token: stuToken,
  });
  assert.equal(digestRes.status, 201);
  assert.ok(digestRes.json.data.summary.profileCompletion >= 80);

  const prefUpdate = await apiCall('/api/notifications/preferences', {
    method: 'PUT',
    token: stuToken,
    body: { digest_day: 'Monday', skill_reminders: 1 },
  });
  assert.equal(prefUpdate.status, 200);
  assert.equal(prefUpdate.json.data.digest_day, 'Monday');

  console.log('9. Testing Admin Drive Creation, Student Drive Apply & DB Backup...');
  const driveCreate = await apiCall('/api/admin/drives', {
    method: 'POST',
    token: admToken,
    body: {
      company: 'Zoho Cloud Test',
      role: 'Backend Developer',
      ctc: '9.0 LPA',
      driveDate: '30 Jan 2027',
      minCgpa: 7.0,
    },
  });
  assert.equal(driveCreate.status, 201);

  const driveApply = await apiCall(`/api/admin/drives/${driveCreate.json.data.id}/apply`, {
    method: 'POST',
    token: stuToken,
    body: { coverNote: 'Excited to apply' },
  });
  assert.equal(driveApply.status, 201);

  const backupRes = await apiCall('/api/admin/backup', {
    method: 'POST',
    token: admToken,
  });
  assert.equal(backupRes.status, 200);
  assert.ok(fs.existsSync(backupRes.json.data.backupPath));

  console.log('10. Testing ITP Super Admin, Console Manager, Dynamic RBAC & Feature Control...');
  const supLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'superadmin@itp.edu', password: 'SuperAdmin@123' },
  });
  assert.equal(supLogin.status, 200);
  assert.equal(supLogin.json.data.user.role, 'super_admin');
  const supToken = supLogin.json.data.token;

  const conLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'console@itp.edu', password: 'Console@123' },
  });
  assert.equal(conLogin.status, 200);
  assert.equal(conLogin.json.data.user.role, 'console_manager');
  const conToken = conLogin.json.data.token;

  // Console Manager must NOT access Super Admin endpoints
  const conBlocked = await apiCall('/api/super-admin/overview', { token: conToken });
  assert.equal(conBlocked.status, 403);
  const conRolesBlocked = await apiCall('/api/super-admin/roles', { token: conToken });
  assert.equal(conRolesBlocked.status, 403);

  // Super Admin overview & permissions
  const supOverview = await apiCall('/api/super-admin/overview', { token: supToken });
  assert.equal(supOverview.status, 200);
  assert.ok(supOverview.json.data.counts.totalUsers >= 11);

  const permsRes = await apiCall('/api/super-admin/permissions', { token: supToken });
  assert.equal(permsRes.status, 200);
  const placementCreatePerm = permsRes.json.data.find((p) => p.key === 'placement.create');
  const placementViewPerm = permsRes.json.data.find((p) => p.key === 'placement.view');
  assert.ok(placementCreatePerm && placementViewPerm);

  // Create custom role with ONLY placement.view & placement.create (no users.manage)
  const customRoleRes = await apiCall('/api/super-admin/roles', {
    method: 'POST',
    token: supToken,
    body: {
      name: 'Placement Drive Officer',
      description: 'Can create placement drives only',
      hierarchyLevel: 32,
      permissionIds: [placementViewPerm.id, placementCreatePerm.id],
    },
  });
  assert.equal(customRoleRes.status, 201);
  const customRoleId = customRoleRes.json.data.id;

  // Create restricted Admin B and assign the custom role
  const adminBCreate = await apiCall('/api/super-admin/users', {
    method: 'POST',
    token: supToken,
    body: {
      name: 'Admin B',
      email: 'adminb@itp.edu',
      password: 'AdminB@123',
      role: 'admin',
      roleIds: [customRoleId],
    },
  });
  assert.equal(adminBCreate.status, 201);

  const adminBLogin = await apiCall('/api/auth/login', {
    method: 'POST',
    body: { email: 'adminb@itp.edu', password: 'AdminB@123' },
  });
  assert.equal(adminBLogin.status, 200);
  const adminBToken = adminBLogin.json.data.token;

  // Admin B CAN create a placement drive, CANNOT toggle user active status
  const adminBDrive = await apiCall('/api/admin/drives', {
    method: 'POST',
    token: adminBToken,
    body: {
      company: 'ITP Partner Corp',
      role: 'SDE Intern',
      ctc: '8.0 LPA',
      driveDate: '15 Feb 2027',
    },
  });
  assert.equal(adminBDrive.status, 201);

  const adminBToggleUser = await apiCall(`/api/admin/users/${demoStudents[0].userId}/toggle-active`, {
    method: 'PATCH',
    token: adminBToken,
  });
  assert.equal(adminBToggleUser.status, 403);

  // Console Manager disables mock_interviews -> student immediately gets 403
  const disableRes = await apiCall('/api/console/features/mock_interviews/toggle', {
    method: 'PATCH',
    token: conToken,
    body: { isEnabled: false },
  });
  assert.equal(disableRes.status, 200);
  assert.equal(disableRes.json.data.isEnabled, false);

  const blockedInterview = await apiCall('/api/interviews/companies', { token: stuToken });
  assert.equal(blockedInterview.status, 403);

  // Console Manager re-enables mock_interviews -> student immediately gets 200
  const enableRes = await apiCall('/api/console/features/mock_interviews/toggle', {
    method: 'PATCH',
    token: conToken,
    body: { isEnabled: true },
  });
  assert.equal(enableRes.status, 200);
  const restoredInterview = await apiCall('/api/interviews/companies', { token: stuToken });
  assert.equal(restoredInterview.status, 200);

  // Year-wise restriction: restrict assessments for 1st year, allow for 3rd year
  const accessUpdate = await apiCall('/api/console/features/assessments/access', {
    method: 'PUT',
    token: conToken,
    body: {
      rules: [
        { roleSlug: 'student', academicYear: 1, isEnabled: false },
        { roleSlug: 'student', academicYear: 3, isEnabled: true },
      ],
    },
  });
  assert.equal(accessUpdate.status, 200);

  const y1Blocked = await apiCall('/api/skill-gap/roles', { token: demoStudents[0].token });
  assert.equal(y1Blocked.status, 403);
  const y3Allowed = await apiCall('/api/skill-gap/roles', { token: stuToken });
  assert.equal(y3Allowed.status, 200);

  // Restore all modules
  const restoreAll = await apiCall('/api/console/features/restore-all', {
    method: 'POST',
    token: conToken,
  });
  assert.equal(restoreAll.status, 200);

  // Verify audit logs recorded these actions
  const auditRes = await apiCall('/api/super-admin/audit-logs?limit=20', { token: supToken });
  assert.equal(auditRes.status, 200);
  const actions = new Set(auditRes.json.data.map((l) => l.action));
  assert.ok(actions.has('ROLE_CREATED'));
  assert.ok(actions.has('USER_CREATED'));
  assert.ok(actions.has('FEATURE_DISABLED'));
  assert.ok(actions.has('FEATURE_ENABLED'));
  assert.ok(actions.has('FEATURE_BULK_RESTORE'));

  console.log('ALL FULL-STACK VERIFICATION CHECKS PASSED SUCCESSFULLY!');
} finally {
  server.close();
  closeDb();
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch {
    // ignore temp cleanup
  }
}
