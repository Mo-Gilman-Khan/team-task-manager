const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticateToken, requireProjectAdmin } = require('../middleware/auth');

// Apply auth middleware to all task routes
router.use(authenticateToken);

// Create task requires project admin (we pass projectId in body)
router.post('/', requireProjectAdmin, taskController.createTask);

// Update task has its own internal authorization checks inside the controller 
// (members can update status, admins can update everything)
router.put('/:taskId', taskController.updateTask);

// Delete task requires project admin
router.delete('/:taskId', taskController.deleteTask);

module.exports = router;
