const Team = require('../models/Team');
const User = require('../models/User');
const { ApiError } = require('../middlewares/error');

/**
 * Create a new team
 * @param {string} name - Team name
 * @param {string} ownerId - Owner ID
 * @returns {Promise<object>} Team
 */
const createTeam = async (name, ownerId) => {
  return Team.create({
    name,
    ownerId,
    members: [ownerId] // Owner is automatically a member
  });
};

/**
 * Add a member to a team
 * @param {string} teamId - Team ID
 * @param {string} email - Email of user to add
 * @param {string} requesterId - Requester ID (must be team owner or Admin)
 * @param {string} requesterRole - Requester Role
 * @returns {Promise<object>} Team
 */
const addMemberByEmail = async (teamId, email, requesterId, requesterRole) => {
  const team = await Team.findById(teamId);
  if (!team) {
    throw new ApiError(404, 'Team not found');
  }

  // Only team owner or Admin can add members
  if (team.ownerId.toString() !== requesterId.toString() && requesterRole !== 'Admin') {
    throw new ApiError(403, 'Only team owners or Admins can add members');
  }

  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, 'User with this email not found');
  }

  // Check if member already in team
  if (team.members.includes(user._id)) {
    throw new ApiError(400, 'User is already a member of this team');
  }

  team.members.push(user._id);
  await team.save();
  return team.populate('members', 'name email role');
};

/**
 * List teams for a user
 * @param {string} userId - User ID
 * @param {string} role - User Role
 * @returns {Promise<Array>} List of teams
 */
const getTeams = async (userId, role) => {
  if (role === 'Admin') {
    return Team.find().populate('members', 'name email role');
  }
  return Team.find({ members: userId }).populate('members', 'name email role');
};

// New helper: getTeamMembers returns populated members for a given teamId
const getTeamMembers = async (teamId) => {
  const team = await Team.findById(teamId).populate('members', 'name email role');
  if (!team) {
    throw new Error('Team not found');
  }
  return team.members;
};

module.exports = {
  createTeam,
  addMemberByEmail,
  getTeams,
  getTeamMembers
};
