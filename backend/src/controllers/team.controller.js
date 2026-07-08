const teamService = require('../services/team.service');
const catchAsync = require('../utils/catchAsync');
const { successResponse } = require('../utils/response');

/**
 * Create a team
 */

const createTeam = catchAsync(async (req, res) => {
  const { name } = req.body;
  const team = await teamService.createTeam(name, req.user._id);
  res.status(201).json(successResponse('Team created successfully', { team }));
});

/**
 * Add a member to a team
 */
const addMember = catchAsync(async (req, res) => {
  const { teamId } = req.params;
  const { email } = req.body;
  const team = await teamService.addMemberByEmail(teamId, email, req.user._id, req.user.role);
  res.status(200).json(successResponse('Member added to team successfully', { team }));
});

/**
 * Get teams for the current user (admin sees all, others see their teams)
 */
const getTeams = catchAsync(async (req, res) => {
  const teams = await teamService.getTeams(req.user._id, req.user.role);
  res.status(200).json(successResponse('Teams retrieved successfully', { teams }));
});

/**
 * Get members of a specific team
 */
const getTeamMembers = catchAsync(async (req, res) => {
  const { teamId } = req.params;
  const members = await teamService.getTeamMembers(teamId);
  res.status(200).json(successResponse('Team members retrieved successfully', { members }));
});

// New handler: Get tasks for a specific team
const taskService = require('../services/task.service');

// New handler: Get tasks for a specific team
const getTeamTasks = catchAsync(async (req, res) => {
  const { teamId } = req.params;
  // Query tasks scoped to this team for the requesting user
  const tasks = await taskService.queryTasks(req.user, { teamId });
  res.status(200).json(successResponse('Team tasks retrieved successfully', { tasks }));
});


module.exports = {
  createTeam,
  addMember,
  getTeams,
  getTeamMembers,
  getTeamTasks
};
