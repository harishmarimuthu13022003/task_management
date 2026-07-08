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
  // Only Admin and Project Manager can create tasks (already enforced above)
  // Prevent non-privileged users from assigning tasks during creation
  if (taskBody.assignedTo && user.role !== 'Admin' && user.role !== 'ProjectManager') {
    throw new ApiError(403, 'Access Denied: Only Admins and Project Managers can assign tasks');
  }
  // Only Admin and Project Manager can create tasks
  if (user.role !== 'Admin' && user.role !== 'ProjectManager') {
    throw new ApiError(403, 'Access Denied: Only Admins and Project Managers can create tasks');
  }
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
  if (taskBody.teamId) {
    const team = await Team.findById(taskBody.teamId);
    if (!team) {
      throw new ApiError(404, 'Team not found');
    }
    
    const isMember = team.members.includes(user._id);
    if (!isMember && user.role !== 'Admin') {
      throw new ApiError(403, 'Access Denied: You are not a member of this team');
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
  let query = {};

  if (user.role !== 'Admin') {
    // Non-admins can only see their personal tasks or tasks in teams they belong to
    const userTeams = await Team.find({ members: user._id });
    const teamIds = userTeams.map((team) => team._id);

    query = {
      $or: [
        { userId: user._id },
        { teamId: { $in: teamIds } }
      ]
    };
  }

  // Apply filters
  if (filter.status) {
    query.status = filter.status;
  }
  if (filter.priority) {
    query.priority = filter.priority;
  }
  if (filter.teamId) {
    query.teamId = filter.teamId;
  }

  // Return sorted tasks: updated recently first
  return Task.find(query)
    .populate('assignedTo', 'name email role')
    .populate('teamId', 'name')
    .sort({ updatedAt: -1 });
};

/**
 * Get a specific task by ID (enforcing team boundaries)
 * @param {string} taskId - Task ID
 * @param {object} user - Requester user object
 * @returns {Promise<object>} task
 */
const getTaskById = async (taskId, user) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (user.role === 'Admin') {
    return task;
  }

  // If task belongs to a team, verify membership
  if (task.teamId) {
    const isMember = await Team.exists({ _id: task.teamId, members: user._id });
    if (!isMember) {
      throw new ApiError(403, 'Access Denied: You do not belong to the team this task is scoped to');
    }
  } else {
    // Personal task: must belong to the user
    if (task.userId.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Access Denied: You do not own this task');
    }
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

  // Admin and PM can update everything
  if (user.role === 'Admin' || user.role === 'ProjectManager') {
    // If updating teamId, verify membership in the target team
    if (updateBody.teamId && user.role !== 'Admin') {
      const targetTeam = await Team.exists({ _id: updateBody.teamId, members: user._id });
      if (!targetTeam) {
        throw new ApiError(403, 'Access Denied: You are not a member of the target team');
      }
    }

    Object.assign(task, updateBody);
    await task.save();
    return task.populate('assignedTo', 'name email role');
  }

  // Team Members have heavily restricted permissions
  if (user.role === 'TeamMember') {
    // 1. Can only change the 'status' property
    const updateKeys = Object.keys(updateBody);
    const disallowedKeys = updateKeys.filter((key) => key !== 'status');
    if (disallowedKeys.length > 0) {
      throw new ApiError(
        403,
        `Access Denied: Team Members are only permitted to update task status. Cannot edit: ${disallowedKeys.join(', ')}`
      );
    }

    // 2. Allow if the user is the assignee
    const isAssignee = task.assignedTo && task.assignedTo.toString() === user._id.toString();
    const isTeamMember = task.teamId && (await Team.exists({ _id: task.teamId, members: user._id }));
    const isCreator = task.userId && task.userId.toString() === user._id.toString();

    if (!isAssignee && !isTeamMember && !isCreator) {
      throw new ApiError(403, 'Access Denied: You can only update the status of tasks assigned to you, within your team, or that you created');
    }

    task.status = updateBody.status;
    await task.save();
    return task.populate('assignedTo', 'name email role');
  }

  throw new ApiError(403, 'Access Denied: Unrecognized user role');
};

/**
 * Delete task by ID (enforcing role permissions)
 * @param {string} taskId - Task ID
 * @param {object} user - Requester user object
 * @returns {Promise<object>} task (deleted task)
 */
const deleteTaskById = async (taskId, user) => {
  const task = await getTaskById(taskId, user);

  // Team members are never allowed to delete tasks
  if (user.role === 'TeamMember') {
    throw new ApiError(403, 'Access Denied: Team Members are not permitted to delete tasks');
  }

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
