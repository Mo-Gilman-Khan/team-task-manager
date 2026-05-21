import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Plus, 
  Trash2, 
  Users, 
  Edit3, 
  UserPlus, 
  Calendar, 
  Shield, 
  X, 
  ArrowLeftRight, 
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

const ProjectDetails = ({ projectId, navigateTo }) => {
  const [projectData, setProjectData] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Form states for Tasks
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskFormError, setTaskFormError] = useState('');

  // Form states for Members
  const [selectedInviteUser, setSelectedInviteUser] = useState('');
  const [inviteRole, setInviteRole] = useState('Member');
  const [memberFormError, setMemberFormError] = useState('');

  const fetchProjectDetails = async () => {
    try {
      const data = await api.getProjectDetails(projectId);
      setProjectData(data);
      
      // If admin, load system users to allow invites
      if (data.project.currentUserRole === 'Admin') {
        const users = await api.getAllUsers();
        setAllUsers(users);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load project details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [projectId]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setTaskFormError('');

    if (!taskTitle.trim()) {
      setTaskFormError('Task title is required');
      return;
    }

    try {
      await api.createTask({
        projectId,
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        dueDate: taskDueDate || null,
        assigneeId: taskAssignee || null,
        status: 'TODO'
      });
      
      // Reset & Refresh
      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('MEDIUM');
      setTaskDueDate('');
      setTaskAssignee('');
      setIsTaskModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      setTaskFormError(err.message || 'Failed to create task');
    }
  };

  const handleEditTask = async (e) => {
    e.preventDefault();
    setTaskFormError('');

    if (!taskTitle.trim()) {
      setTaskFormError('Task title is required');
      return;
    }

    try {
      await api.updateTask(selectedTask.id, {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        dueDate: taskDueDate || null,
        assigneeId: taskAssignee || null
      });

      setIsEditModalOpen(false);
      setSelectedTask(null);
      fetchProjectDetails();
    } catch (err) {
      setTaskFormError(err.message || 'Failed to update task');
    }
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description || '');
    setTaskPriority(task.priority);
    setTaskDueDate(task.dueDate || '');
    setTaskAssignee(task.assigneeId || '');
    setIsEditModalOpen(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.deleteTask(taskId);
      fetchProjectDetails();
    } catch (err) {
      alert(err.message || 'Failed to delete task');
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      await api.updateTask(taskId, { status: newStatus });
      fetchProjectDetails();
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberFormError('');

    if (!selectedInviteUser) {
      setMemberFormError('Please select a user to invite');
      return;
    }

    try {
      await api.addProjectMember(projectId, selectedInviteUser, inviteRole);
      setSelectedInviteUser('');
      setInviteRole('Member');
      setIsMemberModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      setMemberFormError(err.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    try {
      await api.removeProjectMember(projectId, userId);
      fetchProjectDetails();
    } catch (err) {
      alert(err.message || 'Failed to remove member');
    }
  };

  const handleToggleMemberRole = async (userId, currentRole) => {
    const newRole = currentRole === 'Admin' ? 'Member' : 'Admin';
    try {
      await api.updateProjectMemberRole(projectId, userId, newRole);
      fetchProjectDetails();
    } catch (err) {
      alert(err.message || 'Failed to update role');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Loading project board...</div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const { project, tasks, members } = projectData;
  const isAdmin = project.currentUserRole === 'Admin';

  const todoTasks = tasks.filter(t => t.status === 'TODO');
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
  const doneTasks = tasks.filter(t => t.status === 'DONE');

  const todayStr = new Date().toISOString().split('T')[0];

  // Users that are not already members of the project
  const invitableUsers = allUsers.filter(
    (u) => !members.some((m) => m.id === u.id)
  );

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const isOverdue = (task) => {
    return task.status !== 'DONE' && task.dueDate && task.dueDate < todayStr;
  };

  return (
    <>
      {/* Header */}
      <div className="project-details-header">
        <div>
          <button 
            className="btn btn-secondary btn-small" 
            onClick={() => navigateTo('projects')}
            style={{ marginBottom: '1rem' }}
          >
            ← Back to Projects
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 style={{ fontSize: '2rem' }}>{project.name}</h1>
            <span className={`badge ${isAdmin ? 'badge-role-admin' : 'badge-role-member'}`}>
              Project {project.currentUserRole}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '800px' }}>
            {project.description || 'No description provided.'}
          </p>
        </div>

        {isAdmin && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={() => setIsMemberModalOpen(true)}>
              <UserPlus size={18} />
              Invite Team
            </button>
            <button className="btn btn-admin" onClick={() => setIsTaskModalOpen(true)}>
              <Plus size={18} />
              Add Task
            </button>
          </div>
        )}
      </div>

      <div className="project-details-grid">
        {/* Left Side: Kanban Board */}
        <div>
          <div className="kanban-grid">
            {/* TODO Column */}
            <div className="kanban-column">
              <div className="column-header">
                <div className="column-title-group">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-blue)' }}></span>
                  <h3>Todo</h3>
                  <span className="task-count">{todoTasks.length}</span>
                </div>
              </div>
              <div className="kanban-list">
                {todoTasks.map(task => (
                  <div key={task.id} className="task-card" onClick={() => isAdmin && openEditModal(task)}>
                    <div className="task-card-header">
                      <div className="task-title">{task.title}</div>
                      <span className={`badge ${task.priority === 'HIGH' ? 'badge-high' : task.priority === 'MEDIUM' ? 'badge-medium' : 'badge-low'}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.description && <p className="task-desc">{task.description}</p>}
                    
                    <div className="task-card-footer" onClick={(e) => e.stopPropagation()}>
                      <div className={`task-due-date ${isOverdue(task) ? 'overdue-due' : ''}`}>
                        <Calendar size={12} />
                        {task.dueDate ? task.dueDate : 'No date'}
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {task.Assignee ? (
                          <div className="task-assignee-avatar" title={task.Assignee.name}>
                            {getInitials(task.Assignee.name)}
                          </div>
                        ) : (
                          <div className="task-assignee-avatar" style={{ borderStyle: 'dashed' }} title="Unassigned">
                            -
                          </div>
                        )}

                        <button 
                          className="btn btn-secondary btn-small"
                          onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                          title="Move to In Progress"
                          style={{ padding: '0.2rem 0.4rem' }}
                        >
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {todoTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No tasks
                  </div>
                )}
              </div>
            </div>

            {/* IN PROGRESS Column */}
            <div className="kanban-column">
              <div className="column-header">
                <div className="column-title-group">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-purple)' }}></span>
                  <h3>In Progress</h3>
                  <span className="task-count">{inProgressTasks.length}</span>
                </div>
              </div>
              <div className="kanban-list">
                {inProgressTasks.map(task => (
                  <div key={task.id} className="task-card" onClick={() => isAdmin && openEditModal(task)}>
                    <div className="task-card-header">
                      <div className="task-title">{task.title}</div>
                      <span className={`badge ${task.priority === 'HIGH' ? 'badge-high' : task.priority === 'MEDIUM' ? 'badge-medium' : 'badge-low'}`}>
                        {task.priority}
                      </span>
                    </div>
                    {task.description && <p className="task-desc">{task.description}</p>}
                    
                    <div className="task-card-footer" onClick={(e) => e.stopPropagation()}>
                      <div className={`task-due-date ${isOverdue(task) ? 'overdue-due' : ''}`}>
                        <Calendar size={12} />
                        {task.dueDate ? task.dueDate : 'No date'}
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        {task.Assignee ? (
                          <div className="task-assignee-avatar" title={task.Assignee.name}>
                            {getInitials(task.Assignee.name)}
                          </div>
                        ) : (
                          <div className="task-assignee-avatar" style={{ borderStyle: 'dashed' }} title="Unassigned">
                            -
                          </div>
                        )}

                        <button 
                          className="btn btn-secondary btn-small"
                          onClick={() => handleUpdateStatus(task.id, 'TODO')}
                          title="Move to Todo"
                          style={{ padding: '0.2rem 0.4rem' }}
                        >
                          <ArrowLeft size={12} />
                        </button>
                        <button 
                          className="btn btn-secondary btn-small"
                          onClick={() => handleUpdateStatus(task.id, 'DONE')}
                          title="Move to Done"
                          style={{ padding: '0.2rem 0.4rem' }}
                        >
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {inProgressTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No tasks active
                  </div>
                )}
              </div>
            </div>

            {/* DONE Column */}
            <div className="kanban-column">
              <div className="column-header">
                <div className="column-title-group">
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-emerald)' }}></span>
                  <h3>Done</h3>
                  <span className="task-count">{doneTasks.length}</span>
                </div>
              </div>
              <div className="kanban-list">
                {doneTasks.map(task => (
                  <div key={task.id} className="task-card" style={{ opacity: 0.8 }} onClick={() => isAdmin && openEditModal(task)}>
                    <div className="task-card-header">
                      <div className="task-title" style={{ textDecoration: 'line-through', color: 'var(--text-secondary)' }}>{task.title}</div>
                      <span className="badge badge-done" style={{ opacity: 0.7 }}>
                        DONE
                      </span>
                    </div>
                    {task.description && <p className="task-desc" style={{ color: 'var(--text-muted)' }}>{task.description}</p>}
                    
                    <div className="task-card-footer" onClick={(e) => e.stopPropagation()}>
                      <div className="task-due-date">
                        <CheckCircle size={12} color="var(--accent-emerald)" />
                        Done
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {task.Assignee ? (
                          <div className="task-assignee-avatar" style={{ opacity: 0.7 }} title={task.Assignee.name}>
                            {getInitials(task.Assignee.name)}
                          </div>
                        ) : (
                          <div className="task-assignee-avatar" style={{ borderStyle: 'dashed' }} title="Unassigned">
                            -
                          </div>
                        )}

                        <button 
                          className="btn btn-secondary btn-small"
                          onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                          title="Reopen Task"
                          style={{ padding: '0.2rem 0.4rem' }}
                        >
                          <ArrowLeft size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {doneTasks.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No completed tasks
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Members Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card-glass" style={{ height: 'fit-content' }}>
            <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
              <Users size={18} />
              Project Team ({members.length})
            </h2>

            <div className="members-list">
              {members.map(member => {
                const isCreator = project.creatorId === member.id;
                const isMemberAdmin = member.role === 'Admin';
                
                return (
                  <div key={member.id} className="member-item">
                    <div className="member-details">
                      <div className="member-avatar">
                        {getInitials(member.name)}
                      </div>
                      <div className="member-name-tag">
                        <span className="member-name">{member.name}</span>
                        <span className="member-email">{member.email}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                      <span 
                        className={`badge ${isMemberAdmin ? 'badge-role-admin' : 'badge-role-member'}`}
                        style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}
                      >
                        {member.role}
                      </span>
                      
                      {isAdmin && !isCreator && (
                        <div className="member-actions" style={{ marginTop: '0.25rem' }}>
                          <button 
                            className="btn btn-secondary btn-small"
                            onClick={() => handleToggleMemberRole(member.id, member.role)}
                            title="Toggle Admin role"
                            style={{ fontSize: '0.65rem', padding: '0.1rem 0.3rem' }}
                          >
                            Role
                          </button>
                          <button 
                            className="btn btn-danger btn-small"
                            onClick={() => handleRemoveMember(member.id)}
                            title="Remove member"
                            style={{ padding: '0.15rem 0.3rem' }}
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {isTaskModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content card-glass" style={{ transform: 'none' }}>
            <div style={{ display: 'flex', justifyContext: 'space-between', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Create Project Task</h2>
              <button 
                onClick={() => setIsTaskModalOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {taskFormError && (
              <div className="alert alert-error">
                <span>⚠️</span>
                <span>{taskFormError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTask}>
              <div className="input-group">
                <label className="input-label" htmlFor="taskTitle">Task Title</label>
                <input
                  type="text"
                  id="taskTitle"
                  className="input-glass"
                  placeholder="e.g. Design Landing Page"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="taskDesc">Description</label>
                <textarea
                  id="taskDesc"
                  className="input-glass"
                  placeholder="Task details and scope..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  rows="3"
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="taskPriority">Priority</label>
                  <select
                    id="taskPriority"
                    className="input-glass"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                  >
                    <option value="LOW">🟢 LOW</option>
                    <option value="MEDIUM">🟡 MEDIUM</option>
                    <option value="HIGH">🔴 HIGH</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="taskDueDate">Due Date</label>
                  <input
                    type="date"
                    id="taskDueDate"
                    className="input-glass"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="taskAssignee">Assignee</label>
                <select
                  id="taskAssignee"
                  className="input-glass"
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                >
                  <option value="">-- Assign to Member --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsTaskModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {isEditModalOpen && selectedTask && (
        <div className="modal-overlay">
          <div className="modal-content card-glass" style={{ transform: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Edit Task Metadata</h2>
              <button 
                onClick={() => { setIsEditModalOpen(false); setSelectedTask(null); }} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {taskFormError && (
              <div className="alert alert-error">
                <span>⚠️</span>
                <span>{taskFormError}</span>
              </div>
            )}

            <form onSubmit={handleEditTask}>
              <div className="input-group">
                <label className="input-label" htmlFor="editTitle">Task Title</label>
                <input
                  type="text"
                  id="editTitle"
                  className="input-glass"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="editDesc">Description</label>
                <textarea
                  id="editDesc"
                  className="input-glass"
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  rows="3"
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="editPriority">Priority</label>
                  <select
                    id="editPriority"
                    className="input-glass"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                  >
                    <option value="LOW">🟢 LOW</option>
                    <option value="MEDIUM">🟡 MEDIUM</option>
                    <option value="HIGH">🔴 HIGH</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="editDueDate">Due Date</label>
                  <input
                    type="date"
                    id="editDueDate"
                    className="input-glass"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="editAssignee">Assignee</label>
                <select
                  id="editAssignee"
                  className="input-glass"
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                >
                  <option value="">-- Assign to Member --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem' }}>
                <button 
                  type="button" 
                  className="btn btn-danger" 
                  onClick={() => {
                    handleDeleteTask(selectedTask.id);
                    setIsEditModalOpen(false);
                  }}
                  style={{ padding: '0.6rem 1rem' }}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
                
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => { setIsEditModalOpen(false); setSelectedTask(null); }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {isMemberModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content card-glass" style={{ transform: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Invite User to Project</h2>
              <button 
                onClick={() => setIsMemberModalOpen(false)} 
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {memberFormError && (
              <div className="alert alert-error">
                <span>⚠️</span>
                <span>{memberFormError}</span>
              </div>
            )}

            <form onSubmit={handleAddMember}>
              <div className="input-group">
                <label className="input-label" htmlFor="inviteUser">Select User</label>
                <select
                  id="inviteUser"
                  className="input-glass"
                  value={selectedInviteUser}
                  onChange={(e) => setSelectedInviteUser(e.target.value)}
                  required
                >
                  <option value="">-- Choose registered user --</option>
                  {invitableUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
                {invitableUsers.length === 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    All registered users are already members of this project.
                  </span>
                )}
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="inviteRole">Project Role</label>
                <select
                  id="inviteRole"
                  className="input-glass"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option value="Member">Member (read/update tasks)</option>
                  <option value="Admin">Admin (can manage members & create tasks)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsMemberModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={invitableUsers.length === 0}>
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectDetails;
