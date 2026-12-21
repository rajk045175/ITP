import React from 'react';
import { Github, ExternalLink, Pencil, Trash2, ImageOff } from 'lucide-react';

const STATUS_CLASS = {
  Planning: 'ps-badge-gray',
  'In Progress': 'ps-badge-amber',
  Completed: 'ps-badge-green',
  Published: 'ps-badge-blue',
};

export default function ProjectCard({ project, onEdit, onDelete }) {
  const techList = (project.technologies || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div className="ps-card">
      <div className="ps-card-media">
        {project.imageUrl ? (
          <img src={project.imageUrl} alt={project.title} />
        ) : (
          <div className="ps-card-media-empty">
            <ImageOff size={22} strokeWidth={1.5} />
            <span>No image</span>
          </div>
        )}
        <span className={`ps-badge ${STATUS_CLASS[project.status] || 'ps-badge-gray'}`}>
          {project.status}
        </span>
      </div>

      <div className="ps-card-body">
        <div className="ps-card-top">
          <h3 className="ps-card-title">{project.title || 'Untitled project'}</h3>
          <span className="ps-card-category">{project.category}</span>
        </div>
        <p className="ps-card-desc">{project.description || 'No description added yet.'}</p>

        {techList.length > 0 && (
          <div className="ps-tech-row">
            {techList.map((t) => (
              <span key={t} className="ps-tech-pill">
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="ps-card-links">
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="ps-link-btn">
              <Github size={14} /> Code
            </a>
          )}
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noreferrer" className="ps-link-btn">
              <ExternalLink size={14} /> Live Demo
            </a>
          )}
        </div>
      </div>

      <div className="ps-card-actions">
        <button type="button" className="ps-icon-btn" onClick={() => onEdit(project)} title="Edit project">
          <Pencil size={15} />
        </button>
        <button
          type="button"
          className="ps-icon-btn ps-icon-btn-danger"
          onClick={() => onDelete(project)}
          title="Delete project"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
