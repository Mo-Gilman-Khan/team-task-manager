const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Define User Model
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('Admin', 'Member'),
    defaultValue: 'Member',
  },
});

// Define Project Model
const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

// Define ProjectMember Joint Model (for project-specific roles)
const ProjectMember = sequelize.define('ProjectMember', {
  role: {
    type: DataTypes.ENUM('Admin', 'Member'),
    defaultValue: 'Member',
  },
});

// Define Task Model
const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('TODO', 'IN_PROGRESS', 'DONE'),
    defaultValue: 'TODO',
  },
  priority: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
    defaultValue: 'MEDIUM',
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
});

// Define Associations
// Creator of a project
Project.belongsTo(User, { as: 'Creator', foreignKey: 'creatorId' });
User.hasMany(Project, { as: 'CreatedProjects', foreignKey: 'creatorId' });

// Project Members (Many-to-Many)
Project.belongsToMany(User, { through: ProjectMember, as: 'Members', foreignKey: 'projectId' });
User.belongsToMany(Project, { through: ProjectMember, as: 'MemberProjects', foreignKey: 'userId' });

// ProjectMember associations so we can query them directly if needed
ProjectMember.belongsTo(Project, { foreignKey: 'projectId' });
ProjectMember.belongsTo(User, { foreignKey: 'userId' });
Project.hasMany(ProjectMember, { foreignKey: 'projectId', onDelete: 'CASCADE' });
User.hasMany(ProjectMember, { foreignKey: 'userId', onDelete: 'CASCADE' });

// Tasks inside Projects
Project.hasMany(Task, { foreignKey: 'projectId', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId' });

// Task Assignee
Task.belongsTo(User, { as: 'Assignee', foreignKey: 'assigneeId' });
User.hasMany(Task, { as: 'AssignedTasks', foreignKey: 'assigneeId' });

module.exports = {
  sequelize,
  User,
  Project,
  ProjectMember,
  Task,
};
