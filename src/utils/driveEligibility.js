/**
 * Shared Drive-wise CGPA Gap & Eligibility Analysis utility.
 * Dynamically evaluates a student's academic profile against any company drive's criteria.
 */

export function formatCgpaValue(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }
  return Number(num.toFixed(2)).toString();
}

function parsePercent(val) {
  if (val === null || val === undefined) return null;
  const num = parseFloat(String(val).replace('%', '').trim());
  return Number.isFinite(num) ? num : null;
}

function checkDepartmentMatch(student, eligibleDepartments) {
  if (!Array.isArray(eligibleDepartments) || eligibleDepartments.length === 0) {
    return true;
  }
  const haystack = `${student?.department || ''} ${student?.degree || ''}`.toUpperCase();
  if (!haystack.trim()) return true;
  return eligibleDepartments.some((dept) => {
    const token = String(dept).trim().toUpperCase();
    return token && haystack.includes(token);
  });
}

function checkDegreeMatch(student, eligibleDegrees) {
  if (!Array.isArray(eligibleDegrees) || eligibleDegrees.length === 0) {
    return true;
  }
  const haystack = `${student?.degreeShort || ''} ${student?.degree || ''}`.toUpperCase();
  if (!haystack.trim()) return true;
  return eligibleDegrees.some((deg) => {
    const token = String(deg).trim().toUpperCase();
    return token && haystack.includes(token);
  });
}

function checkArrearsPolicy(student, backlogsPolicy) {
  const arrearsRaw = student?.standingArrears ?? student?.activeBacklogs ?? 0;
  const studentArrears = Number(arrearsRaw);
  const arrearsCount = Number.isFinite(studentArrears) ? studentArrears : 0;

  if (!backlogsPolicy) {
    return { meetsArrears: true, studentArrears: arrearsCount, maxAllowed: null };
  }

  const policyLower = String(backlogsPolicy).toLowerCase();
  const maxMatch = policyLower.match(/maximum\s+(\d+)/i);
  if (maxMatch) {
    const maxAllowed = Number(maxMatch[1]);
    return {
      meetsArrears: arrearsCount <= maxAllowed,
      studentArrears: arrearsCount,
      maxAllowed,
    };
  }

  if (
    policyLower.includes('no standing arrears') ||
    policyLower.includes('no active backlogs') ||
    policyLower.includes('0 arrears')
  ) {
    return {
      meetsArrears: arrearsCount === 0,
      studentArrears: arrearsCount,
      maxAllowed: 0,
    };
  }

  return { meetsArrears: true, studentArrears: arrearsCount, maxAllowed: null };
}

function checkAcademicPercentages(student, otherEligibility) {
  if (!otherEligibility) {
    return { meetsPercentage: true, requiredPercent: null };
  }
  const match = String(otherEligibility).match(/(\d+(?:\.\d+)?)\s*%/);
  if (!match) {
    return { meetsPercentage: true, requiredPercent: null };
  }

  const requiredPercent = Number(match[1]);
  const tenth = parsePercent(student?.tenthPercent);
  const twelfth = parsePercent(student?.twelfthPercent);

  const tenthOk = tenth === null || tenth >= requiredPercent;
  const twelfthOk = twelfth === null || twelfth >= requiredPercent;

  return {
    meetsPercentage: tenthOk && twelfthOk,
    requiredPercent,
    tenth,
    twelfth,
  };
}

export function analyzeDriveEligibility(drive, student) {
  const rawStudentCgpa = student?.cgpa;
  const parsedStudentCgpa =
    rawStudentCgpa !== null &&
    rawStudentCgpa !== undefined &&
    String(rawStudentCgpa).trim() !== ''
      ? Number(rawStudentCgpa)
      : NaN;
  const hasStudentCgpa = Number.isFinite(parsedStudentCgpa);

  const rawRequiredCgpa = drive?.minCgpa;
  const parsedRequiredCgpa =
    rawRequiredCgpa !== null &&
    rawRequiredCgpa !== undefined &&
    String(rawRequiredCgpa).trim() !== ''
      ? Number(rawRequiredCgpa)
      : NaN;
  const hasCgpaRequirement =
    Number.isFinite(parsedRequiredCgpa) && parsedRequiredCgpa > 0;

  let cgpaStatus = 'eligible'; // 'eligible' | 'shortfall' | 'no_restriction' | 'missing_profile'
  let meetsCgpa = true;
  let cgpaGap = 0;
  let progressPct = 100;

  if (!hasCgpaRequirement) {
    cgpaStatus = 'no_restriction';
    meetsCgpa = true;
    cgpaGap = 0;
    progressPct = 100;
  } else if (!hasStudentCgpa) {
    cgpaStatus = 'missing_profile';
    meetsCgpa = false;
    cgpaGap = null;
    progressPct = 0;
  } else if (parsedStudentCgpa >= parsedRequiredCgpa) {
    cgpaStatus = 'eligible';
    meetsCgpa = true;
    cgpaGap = 0;
    progressPct = 100;
  } else {
    cgpaStatus = 'shortfall';
    meetsCgpa = false;
    cgpaGap = Number((parsedRequiredCgpa - parsedStudentCgpa).toFixed(2));
    progressPct = Math.min(
      100,
      Math.max(0, Math.round((parsedStudentCgpa / parsedRequiredCgpa) * 100))
    );
  }

  const meetsDepartment = checkDepartmentMatch(student, drive?.eligibleDepartments);
  const meetsDegree = checkDegreeMatch(student, drive?.eligibleDegrees);
  const meetsBatch =
    !drive?.graduationYear ||
    !student?.batch ||
    String(student.batch) === String(drive.graduationYear);
  const arrearsCheck = checkArrearsPolicy(student, drive?.backlogsPolicy);
  const percentCheck = checkAcademicPercentages(student, drive?.otherEligibility);

  const unmetReasons = [];
  if (cgpaStatus === 'missing_profile') {
    unmetReasons.push('Update your academic profile with CGPA');
  } else if (!meetsCgpa && cgpaGap !== null) {
    unmetReasons.push(`Short by ${cgpaGap} CGPA points`);
  }
  if (!meetsDepartment) {
    unmetReasons.push(`Branch must be ${drive.eligibleDepartments.join(', ')}`);
  }
  if (!meetsDegree) {
    unmetReasons.push(`Degree must be ${drive.eligibleDegrees.join(' / ')}`);
  }
  if (!meetsBatch) {
    unmetReasons.push(`Batch ${drive.graduationYear} required`);
  }
  if (!arrearsCheck.meetsArrears) {
    unmetReasons.push(
      `Standing arrears (${arrearsCheck.studentArrears}) exceed policy`
    );
  }
  if (!percentCheck.meetsPercentage && percentCheck.requiredPercent !== null) {
    unmetReasons.push(
      `Minimum ${percentCheck.requiredPercent}% required in 10th & 12th`
    );
  }

  const isEligible =
    meetsCgpa &&
    meetsDepartment &&
    meetsDegree &&
    meetsBatch &&
    arrearsCheck.meetsArrears &&
    percentCheck.meetsPercentage;

  const isUpcoming =
    drive?.status === 'Upcoming' || drive?.applicationOpen === false;

  return {
    hasStudentCgpa,
    studentCgpa: hasStudentCgpa ? Number(parsedStudentCgpa.toFixed(2)) : null,
    studentCgpaLabel: hasStudentCgpa ? formatCgpaValue(parsedStudentCgpa) : 'Not Updated',
    hasCgpaRequirement,
    requiredCgpa: hasCgpaRequirement ? Number(parsedRequiredCgpa.toFixed(2)) : null,
    requiredCgpaLabel: hasCgpaRequirement
      ? formatCgpaValue(parsedRequiredCgpa)
      : 'No Restriction',
    cgpaStatus,
    meetsCgpa,
    cgpaGap,
    cgpaGapLabel: cgpaGap !== null ? formatCgpaValue(cgpaGap) : null,
    progressPct,
    meetsDepartment,
    meetsDegree,
    meetsBatch,
    meetsArrears: arrearsCheck.meetsArrears,
    studentArrears: arrearsCheck.studentArrears,
    meetsPercentage: percentCheck.meetsPercentage,
    requiredPercent: percentCheck.requiredPercent,
    unmetReasons,
    isEligible,
    isUpcoming,
  };
}
