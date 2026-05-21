const bcrypt = require('bcryptjs');
const { User, Project, ProjectMember, Task } = require('../models');

const seedDatabase = async () => {
  try {
    // Check if database already has users
    const userCount = await User.count();
    if (userCount > 0) {
      console.log('Database already has data. Skipping seed.');
      return;
    }

    console.log('Seeding database with demo data...');

    // 1. Create Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const admin = await User.create({
      name: 'Sarah Connor',
      email: 'admin@taskmanager.com',
      password: hashedPassword,
      role: 'Admin',
    });

    const member1 = await User.create({
      name: 'John Connor',
      email: 'member1@taskmanager.com',
      password: hashedPassword,
      role: 'Member',
    });

    const member2 = await User.create({
      name: 'Marcus Wright',
      email: 'member2@taskmanager.com',
      password: hashedPassword,
      role: 'Member',
    });

    // 2. Create Projects
    const project1 = await Project.create({
      name: 'Phoenix Web Launch',
      description: 'Full redesign of corporate portal and migration of API servers to modern architecture.',
      creatorId: admin.id,
    });

    const project2 = await Project.create({
      name: 'Q3 Marketing Push',
      description: 'Manage advertising assets, copy drafting, budget approvals, and launch tracking.',
      creatorId: admin.id,
    });

    // 3. Link Members to Projects
    // Project 1 Members (Sarah: Admin, John: Member, Marcus: Member)
    await ProjectMember.bulkCreate([
      { projectId: project1.id, userId: admin.id, role: 'Admin' },
      { projectId: project1.id, userId: member1.id, role: 'Member' },
      { projectId: project1.id, userId: member2.id, role: 'Member' },
    ]);

    // Project 2 Members (Sarah: Admin, Marcus: Admin)
    await ProjectMember.bulkCreate([
      { projectId: project2.id, userId: admin.id, role: 'Admin' },
      { projectId: project2.id, userId: member2.id, role: 'Admin' },
    ]);

    // 4. Create Tasks
    const today = new Date();
    
    // Helper function to get dates relative to today
    const getDateOffset = (days) => {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + days);
      return targetDate.toISOString().split('T')[0];
    };

    // Project 1 Tasks
    await Task.bulkCreate([
      {
        projectId: project1.id,
        title: 'Design UI Figma Wireframes',
        description: 'Complete high-fidelity dashboards and mobile responsive layouts for the main dashboard and login portals.',
        status: 'DONE',
        priority: 'HIGH',
        dueDate: getDateOffset(-5), // Due 5 days ago
        assigneeId: member1.id,
      },
      {
        projectId: project1.id,
        title: 'Implement Express API endpoints',
        description: 'Implement JWT authentication, role verification middleware, and resource routers for tasks and projects.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: getDateOffset(-1), // Due 1 day ago (Overdue!)
        assigneeId: admin.id,
      },
      {
        projectId: project1.id,
        title: 'Configure Sequelize & SQLite Relations',
        description: 'Set up database schema models, declare table associations, and test relational cascades.',
        status: 'DONE',
        priority: 'MEDIUM',
        dueDate: getDateOffset(-3),
        assigneeId: member2.id,
      },
      {
        projectId: project1.id,
        title: 'Develop Responsive React Kanban Board',
        description: 'Create glassmorphic status swimlanes (Todo, In Progress, Done) with task cards displaying priority indicators and assignees.',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: getDateOffset(3), // Due in 3 days
        assigneeId: member1.id,
      },
      {
        projectId: project1.id,
        title: 'Write Jest Unit Tests for Auth',
        description: 'Verify login and registration validation limits, password hashing, and token generation response payloads.',
        status: 'TODO',
        priority: 'LOW',
        dueDate: getDateOffset(5), // Due in 5 days
        assigneeId: member2.id,
      },
      {
        projectId: project1.id,
        title: 'Railway Deployment Configuration',
        description: 'Add railway config files, set node environments, and link production PostgreSQL/SQLite environments.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: getDateOffset(7), // Due in 7 days
        assigneeId: null,
      }
    ]);

    // Project 2 Tasks
    await Task.bulkCreate([
      {
        projectId: project2.id,
        title: 'Draft Advertising Budget Sheet',
        description: 'Map expected expenses across Adwords, LinkedIn ads, and social media platforms.',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        dueDate: getDateOffset(1),
        assigneeId: member2.id,
      },
      {
        projectId: project2.id,
        title: 'Review Copy for Landing Page Ads',
        description: 'Verify copy compliance, tone formatting, and Call To Actions.',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: getDateOffset(4),
        assigneeId: admin.id,
      }
    ]);

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = seedDatabase;
