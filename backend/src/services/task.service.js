const Task = require('../models/Task');
const Team = require('../models/Team');
const { ApiError } = require('../middlewares/error');

/**
 * Create a new task
 * @param {object} taskBody - Task contents
 * @param {object} user - Requester user object
 * @returns {Promise<object>} task
 */
const createTask = async (taskBody, user) => {
  if (taskBody.teamId && taskBody.assignedTo) {
    const team = await Team.findById(taskBody.teamId);
    if (!team) {
      throw new ApiError(404, 'Team not found');
    }
    const memberIds = team.members.map(m => m.toString());
    if (!memberIds.includes(taskBody.assignedTo.toString())) {
      throw new ApiError(400, 'Assigned user is not a member of the selected team');
    }
  }

  return Task.create({
    ...taskBody,
    userId: user._id
  });
};

/**
 * Query tasks for a user based on their team scopes & roles
 * @param {object} user - Requester user object
 * @param {object} filter - Filters (status, priority)
 * @returns {Promise<Array>} tasks
 */
const queryTasks = async (user, filter = {}) => {
  // Restrict queries to the current logged-in user
  let query = {
    userId: user._id
  };

  // Apply filters
  if (filter.status) {
    query.status = filter.status;
  }
  if (filter.priority) {
    query.priority = filter.priority;
  }

  // Return sorted tasks: updated recently first
  return Task.find(query)
    .populate('assignedTo', 'name email role')
    .sort({ updatedAt: -1 });
};

/**
 * Get a specific task by ID
 * @param {string} taskId - Task ID
 * @param {object} user - Requester user object
 * @returns {Promise<object>} task
 */
const getTaskById = async (taskId, user) => {
  const query = { _id: taskId };
  
  // Only Admins can view any task; others are restricted to their own tasks
  if (user.role !== 'Admin') {
    query.userId = user._id;
  }

  const task = await Task.findOne(query);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  return task;
};

/**
 * Update task by ID (enforcing role permissions)
 * @param {string} taskId - Task ID
 * @param {object} user - Requester user object
 * @param {object} updateBody - Updated values
 * @returns {Promise<object>} task
 */
const updateTaskById = async (taskId, user, updateBody) => {
  const task = await getTaskById(taskId, user);

  Object.assign(task, updateBody);
  await task.save();
  return task.populate('assignedTo', 'name email role');
};

/**
 * Delete task by ID (enforcing role permissions)
 * @param {string} taskId - Task ID
 * @param {object} user - Requester user object
 * @returns {Promise<object>} task (deleted task)
 */
const deleteTaskById = async (taskId, user) => {
  const task = await getTaskById(taskId, user);

  await task.deleteOne();
  return task;
};

module.exports = {
  createTask,
  queryTasks,
  getTaskById,
  updateTaskById,
  deleteTaskById
};
