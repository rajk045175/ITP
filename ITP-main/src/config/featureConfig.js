// src/config/featureConfig.js
//
// Central switchboard for the "Placement & Career Tools" feature set.
// Flip any flag to `false` to hide that feature from navigation & routing
// without touching any other file.

export const FEATURE_FLAGS = {
  projectShowcase: true,
  certificateVault: true,
  resumeAts: true,
  gdPractice: true,
  offerComparison: true,
  rejectionInsights: true,
};

export function isFeatureEnabled(key) {
  return Boolean(FEATURE_FLAGS[key]);
}

// Metadata used to build the sidebar section + routes in one place.
export const PLACEMENT_TOOLS_NAV = [
  {
    key: 'projectShowcase',
    id: 'Project Showcase',
    label: 'Project Showcase',
    path: '/placement-tools/projects',
  },
  {
    key: 'certificateVault',
    id: 'Certificate Vault',
    label: 'Certificate Vault',
    path: '/placement-tools/certificate-vault',
  },
  {
    key: 'resumeAts',
    id: 'Resume & ATS Checker',
    label: 'Resume & ATS Checker',
    path: '/placement-tools/resume-ats',
  },
  {
    key: 'gdPractice',
    id: 'GD & Communication Practice',
    label: 'GD & Communication',
    path: '/placement-tools/gd-practice',
  },
  {
    key: 'offerComparison',
    id: 'Offer Comparison',
    label: 'Offer Comparison',
    path: '/placement-tools/offer-comparison',
  },
  {
    key: 'rejectionInsights',
    id: 'Rejection Insights',
    label: 'Rejection Insights',
    path: '/placement-tools/rejection-insights',
  },
];

export function getEnabledPlacementNav() {
  return PLACEMENT_TOOLS_NAV.filter((item) => isFeatureEnabled(item.key));
}
