const { Task, ProjectMember, User } = require('../models');

// Create a new task (Requires project Admin)
const createTask = async (req, res) => {
  try {
    const { projectId, title, description, status, priority, dueDate, assigneeId } = req.body;

    if (!projectId || !title) {
      return res.status(400).json({ error: 'Project ID and title are required' });
    }

    // Verify assignee is member of project if assigneeId is provided
    if (assigneeId) {
      const isMember = await ProjectMember.findOne({
        where: { projectId, userId: assigneeId }
      });
      if (!isMember) {
        return res.status(400).json({ error: 'Assignee must be a member of the project' });
      }
    }

    const task = await Task.create({
      projectId,
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      dueDate: dueDate || null,
      assigneeId: assigneeId || null,
    });

    const taskWithAssignee = await Task.findByPk(task.id, {
      include: [{ model: User, as: 'Assignee', attributes: ['id', 'name', 'email'] }]
    });

    return res.status(201).json(taskWithAssignee);
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update a task (Members can update status; Admins can update everything)
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, status, priority, dueDate, assigneeId } = req.body;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Get user role in the project
    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied: You are not a member of this project' });
    }

    const isProjectAdmin = member.role === 'Admin';

    if (!isProjectAdmin) {
      // Members can only update status
      if (title !== undefined || description !== undefined || priority !== undefined || dueDate !== undefined || assigneeId !== undefined) {
        return res.status(403).json({ error: 'Only project Admins can edit task metadata. Members can only update task status.' });
      }
      if (status !== undefined) {
        if (!['TODO', 'IN_PROGRESS', 'DONE'].includes(status)) {
          return res.status(400).json({ error: 'Invalid task status' });
        }
        task.status = status;
      }
    } else {
      // Admins can update anything
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (status !== undefined) {
        if (!['TODO', 'IN_PROGRESS', 'DONE'].includes(status)) {
          return res.status(400).json({ error: 'Invalid task status' });
        }
        task.status = status;
      }
      if (priority !== undefined) {
        if (!['LOW', 'MEDIUM', 'HIGH'].includes(priority)) {
          return res.status(400).json({ error: 'Invalid task priority' });
        }
        task.priority = priority;
      }
      if (dueDate !== undefined) task.dueDate = dueDate || null;
      if (assigneeId !== undefined) {
        if (assigneeId) {
          // Verify assignee is project member
          const isMember = await ProjectMember.findOne({
            where: { projectId: task.projectId, userId: assigneeId }
          });
          if (!isMember) {
            return res.status(400).json({ error: 'Assignee must be a member of the project' });
          }
          task.assigneeId = assigneeId;
        } else {
          task.assigneeId = null;
        }
      }
    }

    await task.save();

    const updatedTask = await Task.findByPk(task.id, {
      include: [{ model: User, as: 'Assignee', attributes: ['id', 'name', 'email'] }]
    });

    return res.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete a task (Requires project Admin)
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findByPk(taskId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Verify user is project Admin
    const member = await ProjectMember.findOne({
      where: { projectId: task.projectId, userId: req.user.id }
    });

    if (!member || member.role !== 'Admin') {
      return res.status(403).json({ error: 'Only project Admins can delete tasks' });
    }

    await task.destroy();
    return res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createTask,
  updateTask,
  deleteTask,
};
