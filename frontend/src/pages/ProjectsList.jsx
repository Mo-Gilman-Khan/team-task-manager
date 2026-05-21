import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Briefcase, User, Shield, X } from 'lucide-react';

const ProjectsList = ({ navigateTo }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [modalError, setModalError] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const fetchProjects = async () => {
    try {
      const data = await api.getProjects();
      setProjects(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load projects list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setModalError('');
    setCreateLoading(true);

    if (!newProjectName.trim()) {
      setModalError('Project name is required');
      setCreateLoading(false);
      return;
    }

    try {
      await api.createProject(newProjectName, newProjectDesc);
      setNewProjectName('');
      setNewProjectDesc('');
      setIsModalOpen(false);
      setLoading(true);
      fetchProjects();
    } catch (err) {
      setModalError(err.message || 'Failed to create project');
    } finally {
      setCreateLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Loading projects...</div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <>
      <div className="project-details-header">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Team Projects</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Select a project to access its task boards and team settings.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          Create Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="card-glass" style={{ textAlign: 'center', padding: '4rem 2rem', marginTop: '2rem' }}>
          <Briefcase size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>No projects found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '400px', marginInline: 'auto' }}>
            You aren't a member of any projects yet. Create a new one to get started!
          </p>
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => {
            const stats = project.taskStats || { total: 0, done: 0 };
            const donePercent = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
            const isAdmin = project.currentUserRole === 'Admin';

            return (
              <div key={project.id} className="card-glass project-card">
                <div>
                  <div className="project-card-header">
                    <span 
                      className={`badge ${isAdmin ? 'badge-role-admin' : 'badge-role-member'}`}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <Shield size={12} />
                      {project.currentUserRole}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Creator: {project.Creator?.name.split(' ')[0]}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', marginBlock: '0.5rem 0.25rem' }}>{project.name}</h3>
                  <p className="project-desc">{project.description || 'No description provided.'}</p>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    <span>Progress</span>
                    <span>{donePercent}% ({stats.done}/{stats.total} Tasks)</span>
                  </div>
                  <div className="project-progress-bar">
                    <div className="project-progress-fill" style={{ width: `${donePercent}%` }}></div>
                  </div>

                  <div className="project-card-footer">
                    <span>{stats.todo + stats.inProgress} Pending</span>
                    <button 
                      className={`btn btn-small ${isAdmin ? 'btn-admin' : 'btn-secondary'}`}
                      onClick={() => navigateTo('project-details', project.id)}
                    >
                      Open Board
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Glassmorphic Modal to Create Project */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content card-glass" style={{ transform: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Create New Project</h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="alert alert-error">
                <span>⚠️</span>
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateProject}>
              <div className="input-group">
                <label className="input-label" htmlFor="projectName">Project Name</label>
                <input
                  type="text"
                  id="projectName"
                  className="input-glass"
                  placeholder="e.g. Phoenix Launch"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="projectDesc">Description</label>
                <textarea
                  id="projectDesc"
                  className="input-glass"
                  placeholder="Summarize objectives, tools, and timelines..."
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  rows="4"
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setIsModalOpen(false)}
                  disabled={createLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={createLoading}
                >
                  {createLoading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectsList;
