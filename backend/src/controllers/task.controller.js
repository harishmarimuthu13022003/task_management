const catchAsync = require('../utils/catchAsync');
const taskService = require('../services/task.service');
const { successResponse } = require('../utils/response');

/**
 * Create a new task
 */
const createTask = catchAsync(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user);
  res.status(201).json(successResponse('Task created successfully', { task }));
});

/**
 * Get all tasks for current user with optional filters
 */
const getTasks = catchAsync(async (req, res) => {
  const filter = {
    status: req.query.status || undefined,
    priority: req.query.priority || undefined
  };
  const tasks = await taskService.queryTasks(req.user, filter);
  res.status(200).json(successResponse('Tasks retrieved successfully', { tasks }));
});

/**
 * Get a specific task by ID
 */
const getTask = catchAsync(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user);
  res.status(200).json(successResponse('Task retrieved successfully', { task }));
});

/**
 * Update a task
 */
const updateTask = catchAsync(async (req, res) => {
  const task = await taskService.updateTaskById(req.params.id, req.user, req.body);
  res.status(200).json(successResponse('Task updated successfully', { task }));
});

/**
 * Delete a task
 */
const deleteTask = catchAsync(async (req, res) => {
  const task = await taskService.deleteTaskById(req.params.id, req.user);
  res.status(200).json(successResponse('Task deleted successfully', { task }));
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask
};
