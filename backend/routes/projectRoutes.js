const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticateToken, requireProjectAdmin, requireProjectMembership } = require('../middleware/auth');

// Apply auth middleware to all project routes
router.use(authenticateToken);

router.post('/', projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:projectId', requireProjectMembership, projectController.getProjectDetails);

// Project Member management (requires project Admin role)
router.post('/:projectId/members', requireProjectAdmin, projectController.addProjectMember);
router.delete('/:projectId/members/:userId', requireProjectAdmin, projectController.removeProjectMember);
router.put('/:projectId/members/:userId/role', requireProjectAdmin, projectController.updateProjectMemberRole);

module.exports = router;
