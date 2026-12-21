// src/features/ProjectShowcase/projectService.js
import { loadFeatureData, saveFeatureData, makeId } from '../../utils/featureStorage';

const NAMESPACE = 'projectShowcase';

export const PROJECT_CATEGORIES = [
  'Web Development',
  'Mobile App',
  'Machine Learning',
  'Data Science',
  'IoT / Embedded',
  'Cloud / DevOps',
  'Other',
];

export const PROJECT_STATUSES = ['Planning', 'In Progress', 'Completed', 'Published'];

export function loadProjects(registerNumber) {
  return loadFeatureData(NAMESPACE, registerNumber, []);
}

export function saveProjects(registerNumber, projects) {
  return saveFeatureData(NAMESPACE, registerNumber, projects);
}

export function createEmptyProject() {
  return {
    id: makeId('proj'),
    title: '',
    description: '',
    technologies: '',
    category: PROJECT_CATEGORIES[0],
    githubUrl: '',
    demoUrl: '',
    status: PROJECT_STATUSES[0],
    imageUrl: null, // session-scoped object URL, see featureStorage.js
    imageName: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function addProject(registerNumber, project) {
  const list = loadProjects(registerNumber);
  const next = [{ ...project }, ...list];
  saveProjects(registerNumber, next);
  return next;
}

export function updateProject(registerNumber, projectId, patch) {
  const list = loadProjects(registerNumber);
  const next = list.map((p) =>
    p.id === projectId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
  );
  saveProjects(registerNumber, next);
  return next;
}

export function deleteProject(registerNumber, projectId) {
  const list = loadProjects(registerNumber);
  const next = list.filter((p) => p.id !== projectId);
  saveProjects(registerNumber, next);
  return next;
}

export function filterProjects(projects, { search = '', category = 'All', status = 'All' } = {}) {
  const q = search.trim().toLowerCase();
  return projects.filter((p) => {
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.technologies.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    const matchesCategory = category === 'All' || p.category === category;
    const matchesStatus = status === 'All' || p.status === status;
    return matchesSearch && matchesCategory && matchesStatus;
  });
}
