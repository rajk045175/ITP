import React, { useMemo, useState } from 'react';
import { Plus, Search, X, FolderKanban, Image as ImageIcon } from 'lucide-react';
import ProjectCard from './ProjectCard';
import {
  loadProjects,
  addProject,
  updateProject,
  deleteProject,
  createEmptyProject,
  filterProjects,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
} from './projectService';
import { validateAndDescribeFile } from '../../utils/featureStorage';
import './ProjectShowcase.css';

export default function ProjectShowcase({ student, onNotify }) {
  const registerNumber = student?.registerNumber;
  const [projects, setProjects] = useState(() => loadProjects(registerNumber));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [editingProject, setEditingProject] = useState(null); // null = closed, {} = new
  const [confirmDelete, setConfirmDelete] = useState(null);

  const visibleProjects = useMemo(
    () => filterProjects(projects, { search, category, status }),
    [projects, search, category, status]
  );

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function openAddModal() {
    setEditingProject(createEmptyProject());
  }

  function openEditModal(project) {
    setEditingProject({ ...project });
  }

  function closeModal() {
    setEditingProject(null);
  }

  function handleSave(form) {
    const exists = projects.some((p) => p.id === form.id);
    const next = exists
      ? updateProject(registerNumber, form.id, form)
      : addProject(registerNumber, form);
    setProjects(next);
    setEditingProject(null);
    notify(exists ? `Updated "${form.title}".` : `Added project "${form.title}" to your showcase.`);
  }

  function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    const next = deleteProject(registerNumber, confirmDelete.id);
    setProjects(next);
    notify(`Deleted "${confirmDelete.title}".`);
    setConfirmDelete(null);
  }

  return (
    <div className="ps-page">
      <div className="ps-header-row">
        <div>
          <h1 className="ps-heading">Project Showcase</h1>
          <p className="ps-subheading">
            Build a portfolio of your best work — add projects, link your code & demos, and keep it
            up to date for recruiters.
          </p>
        </div>
        <button type="button" className="ps-primary-btn" onClick={openAddModal}>
          <Plus size={16} /> Add Project
        </button>
      </div>

      <div className="ps-toolbar">
        <div className="ps-search-box">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search by title, tech or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {visibleProjects.length === 0 ? (
        <div className="ps-empty-state">
          <FolderKanban size={34} strokeWidth={1.5} />
          <h3>{projects.length === 0 ? 'No projects yet' : 'No projects match your filters'}</h3>
          <p>
            {projects.length === 0
              ? 'Showcase your skills by adding your first project.'
              : 'Try clearing the search or filters above.'}
          </p>
          {projects.length === 0 && (
            <button type="button" className="ps-primary-btn" onClick={openAddModal}>
              <Plus size={16} /> Add Your First Project
            </button>
          )}
        </div>
      ) : (
        <div className="ps-grid">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={openEditModal}
              onDelete={setConfirmDelete}
            />
          ))}
        </div>
      )}

      {editingProject && (
        <ProjectFormModal project={editingProject} onSave={handleSave} onClose={closeModal} />
      )}

      {confirmDelete && (
        <div className="ps-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="ps-confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>Delete "{confirmDelete.title}"?</h3>
            <p>This action can't be undone.</p>
            <div className="ps-confirm-actions">
              <button type="button" className="ps-secondary-btn" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="ps-danger-btn" onClick={handleDeleteConfirmed}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectFormModal({ project, onSave, onClose }) {
  const [form, setForm] = useState(project);
  const [imageError, setImageError] = useState('');

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const described = validateAndDescribeFile(file, 'image');
      update('imageUrl', described.objectUrl);
      update('imageName', described.name);
      setImageError('');
    } catch (err) {
      setImageError(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  }

  return (
    <div className="ps-modal-overlay" onClick={onClose}>
      <div className="ps-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ps-modal-header">
          <h2>{form.title ? 'Edit Project' : 'Add Project'}</h2>
          <button type="button" className="ps-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="ps-form" onSubmit={handleSubmit}>
          <label>
            Project Title *
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Smart Attendance System"
            />
          </label>

          <label>
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="What does the project do, and what problem does it solve?"
            />
          </label>

          <div className="ps-form-row">
            <label>
              Technologies (comma-separated)
              <input
                type="text"
                value={form.technologies}
                onChange={(e) => update('technologies', e.target.value)}
                placeholder="React, Node.js, MongoDB"
              />
            </label>
            <label>
              Category
              <select value={form.category} onChange={(e) => update('category', e.target.value)}>
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="ps-form-row">
            <label>
              GitHub Repository Link
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => update('githubUrl', e.target.value)}
                placeholder="https://github.com/you/project"
              />
            </label>
            <label>
              Live Demo Link
              <input
                type="url"
                value={form.demoUrl}
                onChange={(e) => update('demoUrl', e.target.value)}
                placeholder="https://your-demo.app"
              />
            </label>
          </div>

          <label>
            Status
            <select value={form.status} onChange={(e) => update('status', e.target.value)}>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="ps-upload-label">
            Project Image / Screenshot
            <div className="ps-upload-box">
              <ImageIcon size={16} />
              <span>{form.imageName || 'PNG, JPG or WEBP, up to 4MB'}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleImageChange} />
            </div>
            {imageError && <span className="ps-field-error">{imageError}</span>}
          </label>

          <div className="ps-form-actions">
            <button type="button" className="ps-secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ps-primary-btn">
              Save Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
