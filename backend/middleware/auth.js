const jwt = require('jsonwebtoken');
const { ProjectMember } = require('../models');

// Secret Key for JWT
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_for_team_task_manager';

// Verify JWT Token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <TOKEN>

  if (!token) {
    return res.status(401).json({ error: 'Access token is required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Check if user is project Admin
const requireProjectAdmin = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.projectId || req.query.projectId;
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required for role verification' });
    }

    const member = await ProjectMember.findOne({
      where: {
        projectId,
        userId: req.user.id,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'You are not a member of this project' });
    }

    if (member.role !== 'Admin') {
      return res.status(403).json({ error: 'Admin privileges are required for this action' });
    }

    next();
  } catch (error) {
    console.error('Error verifying project role:', error);
    return res.status(500).json({ error: 'Internal server error during authorization' });
  }
};

// Check if user is project Member (either Admin or Member, basically has access)
const requireProjectMembership = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.projectId || req.query.projectId;
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required for access verification' });
    }

    const member = await ProjectMember.findOne({
      where: {
        projectId,
        userId: req.user.id,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied: You are not a member of this project' });
    }

    req.projectRole = member.role; // Save role for controllers if needed
    next();
  } catch (error) {
    console.error('Error verifying project membership:', error);
    return res.status(500).json({ error: 'Internal server error during authorization' });
  }
};

module.exports = {
  authenticateToken,
  requireProjectAdmin,
  requireProjectMembership,
  JWT_SECRET,
};
