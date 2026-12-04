const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { addComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect, checkWorkspaceAccess } = require('../middleware/auth');

router.use(protect);
router.use(checkWorkspaceAccess);

// Task CRUD
router.post('/', createTask);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', deleteTask);

// Task Comments
router.post('/:taskId/comments', addComment);
router.get('/:taskId/comments', getComments);
router.delete('/:taskId/comments/:commentId', deleteComment);

module.exports = router;
