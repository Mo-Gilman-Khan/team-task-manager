const { Project, ProjectMember, User, Task } = require('../models');

// Create a new project
const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    // Create project
    const project = await Project.create({
      name,
      description,
      creatorId: req.user.id,
    });

    // Add creator as Admin in ProjectMember
    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id,
      role: 'Admin',
    });

    return res.status(201).json(project);
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all projects the user is a member of
const getProjects = async (req, res) => {
  try {
    const userProjects = await Project.findAll({
      include: [
        {
          model: User,
          as: 'Members',
          where: { id: req.user.id },
          attributes: [], // We only use this to filter projects where user is a member
          through: { attributes: [] }
        },
        {
          model: User,
          as: 'Creator',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Fetch the project-specific roles of the user for each project
    const projectsWithRoles = await Promise.all(
      userProjects.map(async (project) => {
        const membership = await ProjectMember.findOne({
          where: { projectId: project.id, userId: req.user.id }
        });
        const plainProject = project.get({ plain: true });
        plainProject.currentUserRole = membership ? membership.role : 'Member';
        
        // Also count tasks in each project for project grid view stats
        const todoCount = await Task.count({ where: { projectId: project.id, status: 'TODO' } });
        const inProgressCount = await Task.count({ where: { projectId: project.id, status: 'IN_PROGRESS' } });
        const doneCount = await Task.count({ where: { projectId: project.id, status: 'DONE' } });
        plainProject.taskStats = {
          todo: todoCount,
          inProgress: inProgressCount,
          done: doneCount,
          total: todoCount + inProgressCount + doneCount
        };

        return plainProject;
      })
    );

    return res.json(projectsWithRoles);
  } catch (error) {
    console.error('Get projects error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get detailed project info, including members and tasks
const getProjectDetails = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findByPk(projectId, {
      include: [
        {
          model: User,
          as: 'Creator',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Fetch tasks
    const tasks = await Task.findAll({
      where: { projectId },
      include: [
        {
          model: User,
          as: 'Assignee',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['dueDate', 'ASC'], ['createdAt', 'DESC']]
    });

    // Fetch members with their project-specific roles
    const members = await ProjectMember.findAll({
      where: { projectId },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    const formattedMembers = members.map((m) => ({
      id: m.User.id,
      name: m.User.name,
      email: m.User.email,
      role: m.role,
    }));

    // Find current user's role in this project
    const currentMember = members.find((m) => m.userId === req.user.id);
    const currentUserRole = currentMember ? currentMember.role : 'Member';

    return res.json({
      project: {
        ...project.get({ plain: true }),
        currentUserRole
      },
      tasks,
      members: formattedMembers,
    });
  } catch (error) {
    console.error('Get project details error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Add user to project (Requires Admin)
const addProjectMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body; // role can be Admin or Member

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if member already in project
    const existingMember = await ProjectMember.findOne({
      where: { projectId, userId }
    });

    if (existingMember) {
      return res.status(400).json({ error: 'User is already a member of this project' });
    }

    // Add member
    const newMember = await ProjectMember.create({
      projectId,
      userId,
      role: role || 'Member'
    });

    return res.status(201).json({
      message: 'Member added successfully',
      member: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: newMember.role
      }
    });
  } catch (error) {
    console.error('Add project member error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Remove user from project (Requires Admin)
const removeProjectMember = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    // A project creator cannot be removed from the project
    const project = await Project.findByPk(projectId);
    if (project.creatorId === userId) {
      return res.status(400).json({ error: 'Cannot remove the project creator' });
    }

    const deleted = await ProjectMember.destroy({
      where: { projectId, userId }
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Member not found in project' });
    }

    // Also unassign tasks assigned to this user in this project
    await Task.update(
      { assigneeId: null },
      { where: { projectId, assigneeId: userId } }
    );

    return res.json({ message: 'Member removed from project successfully' });
  } catch (error) {
    console.error('Remove project member error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update member role (Requires Admin)
const updateProjectMemberRole = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const { role } = req.body; // 'Admin' or 'Member'

    if (!role || !['Admin', 'Member'].includes(role)) {
      return res.status(400).json({ error: 'Valid role (Admin or Member) is required' });
    }

    // Cannot change role of the project creator (they must remain Admin)
    const project = await Project.findByPk(projectId);
    if (project.creatorId === userId) {
      return res.status(400).json({ error: 'Cannot alter role of the project creator' });
    }

    const member = await ProjectMember.findOne({
      where: { projectId, userId }
    });

    if (!member) {
      return res.status(404).json({ error: 'Member not found in project' });
    }

    member.role = role;
    await member.save();

    return res.json({ message: 'Member role updated successfully', role: member.role });
  } catch (error) {
    console.error('Update project member role error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectDetails,
  addProjectMember,
  removeProjectMember,
  updateProjectMemberRole,
};
