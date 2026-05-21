import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Briefcase, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Calendar, 
  Plus, 
  ChevronRight 
} from 'lucide-react';

const Dashboard = ({ navigateTo }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getDashboard();
        setStats(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const {
    totalProjects,
    assignedTasksCount,
    statusStats,
    priorityStats,
    overdueTasks,
    upcomingTasks
  } = stats;

  const totalTasks = statusStats.total || 0;
  const donePercent = totalTasks > 0 ? Math.round((statusStats.DONE / totalTasks) * 100) : 0;
  const progressPercent = totalTasks > 0 ? Math.round((statusStats.IN_PROGRESS / totalTasks) * 100) : 0;
  const todoPercent = totalTasks > 0 ? Math.round((statusStats.TODO / totalTasks) * 100) : 0;

  return (
    <>
      <div className="project-details-header">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Workspace Overview</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track team productivity and pending task deadlines.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigateTo('projects')}>
          <Plus size={18} />
          View Projects
        </button>
      </div>

      {/* Stats Cards */}
      <div className="dashboard-stats-grid">
        <div className="card-glass stat-card">
          <div className="stat-icon" style={{ background: 'rgba(0, 242, 254, 0.1)', color: 'var(--accent-cyan)' }}>
            <Briefcase size={24} />
          </div>
          <div>
            <div className="stat-value">{totalProjects}</div>
            <div className="stat-label">Active Projects</div>
          </div>
        </div>

        <div className="card-glass stat-card">
          <div className="stat-icon" style={{ background: 'rgba(157, 78, 221, 0.1)', color: 'var(--accent-purple)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div className="stat-value">{assignedTasksCount}</div>
            <div className="stat-label">Assigned Tasks</div>
          </div>
        </div>

        <div className="card-glass stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-emerald)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-value">{statusStats.DONE}</div>
            <div className="stat-label">Tasks Completed</div>
          </div>
        </div>

        <div className="card-glass stat-card">
          <div className="stat-icon" style={{ background: 'rgba(244, 63, 94, 0.1)', color: 'var(--accent-rose)' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="stat-value">{overdueTasks.length}</div>
            <div className="stat-label">Overdue Tasks</div>
          </div>
        </div>
      </div>

      <div className="dashboard-row">
        {/* Left Side: Overdue & Upcoming */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Overdue Section */}
          <div className="card-glass">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={20} color="var(--accent-rose)" />
              Overdue Alerts ({overdueTasks.length})
            </h2>

            {overdueTasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Great job! No overdue tasks in your projects.</p>
            ) : (
              <div className="overdue-list">
                {overdueTasks.map(task => (
                  <div key={task.id} className="overdue-item">
                    <div className="overdue-details">
                      <div className="overdue-title">{task.title}</div>
                      <div className="overdue-meta">
                        Project: <span style={{ color: 'var(--text-primary)' }}>{task.Project?.name}</span> • 
                        Assignee: <span style={{ color: 'var(--text-primary)' }}>{task.Assignee ? task.Assignee.name : 'Unassigned'}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div className="overdue-due">Due: {task.dueDate}</div>
                      <button 
                        className="btn btn-secondary btn-small"
                        onClick={() => navigateTo('project-details', task.Project?.id)}
                        title="Go to project"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Section */}
          <div className="card-glass">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} color="var(--accent-cyan)" />
              My Upcoming Deadlines ({upcomingTasks.length})
            </h2>

            {upcomingTasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No upcoming tasks assigned directly to you.</p>
            ) : (
              <div className="overdue-list">
                {upcomingTasks.map(task => (
                  <div key={task.id} className="overdue-item" style={{ background: 'rgba(0, 242, 254, 0.02)', borderColor: 'var(--glass-border)' }}>
                    <div className="overdue-details">
                      <div className="overdue-title">{task.title}</div>
                      <div className="overdue-meta">Project: {task.Project?.name}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Due: {task.dueDate}</div>
                      <button 
                        className="btn btn-secondary btn-small"
                        onClick={() => navigateTo('project-details', task.Project?.id)}
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Status Distribution & Priority */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Progress Breakdown */}
          <div className="card-glass" style={{ height: 'fit-content' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1.2rem' }}>Task Distribution</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  <span style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>Todo ({statusStats.TODO})</span>
                  <span>{todoPercent}%</span>
                </div>
                <div className="project-progress-bar">
                  <div className="project-progress-fill" style={{ width: `${todoPercent}%`, background: 'var(--accent-blue)' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  <span style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>In Progress ({statusStats.IN_PROGRESS})</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="project-progress-bar">
                  <div className="project-progress-fill" style={{ width: `${progressPercent}%`, background: 'var(--accent-purple)' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>Completed ({statusStats.DONE})</span>
                  <span>{donePercent}%</span>
                </div>
                <div className="project-progress-bar">
                  <div className="project-progress-fill" style={{ width: `${donePercent}%`, background: 'var(--accent-emerald)' }}></div>
                </div>
              </div>

              <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Project Tasks:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{totalTasks}</span>
              </div>
            </div>
          </div>

          {/* Priority distribution */}
          <div className="card-glass" style={{ height: 'fit-content' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1.2rem' }}>Priority Distribution</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>🔴 High Priority</span>
                <span className="badge badge-high">{priorityStats.HIGH} tasks</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>🟡 Medium Priority</span>
                <span className="badge badge-medium">{priorityStats.MEDIUM} tasks</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>🟢 Low Priority</span>
                <span className="badge badge-low">{priorityStats.LOW} tasks</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
