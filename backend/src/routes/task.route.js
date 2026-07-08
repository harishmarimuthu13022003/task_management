const express = require('express');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const taskValidator = require('../validators/task.validator');
const taskController = require('../controllers/task.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// Apply auth middleware to all task endpoints
router.use(auth);

// Get all tasks (with filters) & Create a task
router
  .route('/')
  .get(validate(taskValidator.queryTasks), taskController.getTasks)
  .post(authorize('Admin', 'ProjectManager'), validate(taskValidator.createTask), taskController.createTask);

// Operations on a single task by ID
router
  .route('/:id')
  .get(validate(taskValidator.getTask), taskController.getTask)
  .put(validate(taskValidator.updateTask), taskController.updateTask)
  .delete(validate(taskValidator.getTask), taskController.deleteTask);

module.exports = router;
