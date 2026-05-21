const { Project, ProjectMember, Task, User } = require('../models');
const { Op } = require('sequelize');

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Get all projects where the user is a member
    const memberships = await ProjectMember.findAll({
      where: { userId },
      attributes: ['projectId']
    });
    const projectIds = memberships.map(m => m.projectId);

    const totalProjects = projectIds.length;

    if (totalProjects === 0) {
      return res.json({
        totalProjects: 0,
        assignedTasksCount: 0,
        statusStats: { TODO: 0, IN_PROGRESS: 0, DONE: 0 },
        priorityStats: { LOW: 0, MEDIUM: 0, HIGH: 0 },
        overdueTasks: [],
        upcomingTasks: []
      });
    }

    // 2. Count tasks assigned to the current user
    const assignedTasksCount = await Task.count({
      where: {
        assigneeId: userId
      }
    });

    // 3. Status statistics for all tasks in the user's projects
    const todoTasks = await Task.count({ where: { projectId: projectIds, status: 'TODO' } });
    const inProgressTasks = await Task.count({ where: { projectId: projectIds, status: 'IN_PROGRESS' } });
    const doneTasks = await Task.count({ where: { projectId: projectIds, status: 'DONE' } });

    // 4. Priority statistics for all tasks in the user's projects
    const lowTasks = await Task.count({ where: { projectId: projectIds, priority: 'LOW' } });
    const mediumTasks = await Task.count({ where: { projectId: projectIds, priority: 'MEDIUM' } });
    const highTasks = await Task.count({ where: { projectId: projectIds, priority: 'HIGH' } });

    // Get current date string in YYYY-MM-DD
    const todayStr = new Date().toISOString().split('T')[0];

    // 5. Overdue tasks in user's projects (dueDate < today and status is NOT DONE)
    const overdueTasks = await Task.findAll({
      where: {
        projectId: projectIds,
        status: { [Op.ne]: 'DONE' },
        dueDate: { [Op.lt]: todayStr, [Op.ne]: null }
      },
      include: [
        { model: Project, attributes: ['id', 'name'] },
        { model: User, as: 'Assignee', attributes: ['id', 'name', 'email'] }
      ],
      order: [['dueDate', 'ASC']],
      limit: 10
    });

    // 6. Upcoming tasks assigned to user (dueDate >= today, status NOT DONE)
    const upcomingTasks = await Task.findAll({
      where: {
        assigneeId: userId,
        status: { [Op.ne]: 'DONE' },
        dueDate: { [Op.gte]: todayStr }
      },
      include: [
        { model: Project, attributes: ['id', 'name'] }
      ],
      order: [['dueDate', 'ASC']],
      limit: 5
    });

    return res.json({
      totalProjects,
      assignedTasksCount,
      statusStats: {
        TODO: todoTasks,
        IN_PROGRESS: inProgressTasks,
        DONE: doneTasks,
        total: todoTasks + inProgressTasks + doneTasks
      },
      priorityStats: {
        LOW: lowTasks,
        MEDIUM: mediumTasks,
        HIGH: highTasks
      },
      overdueTasks,
      upcomingTasks
    });
  } catch (error) {
    console.error('Dashboard controller error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getDashboardStats
};
