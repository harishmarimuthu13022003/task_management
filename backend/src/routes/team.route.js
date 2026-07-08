const express = require('express');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const teamValidator = require('../validators/team.validator');
const teamController = require('../controllers/team.controller');

const router = express.Router();

// All team routes require authentication
router.use(auth);

// Get list of teams the user belongs to
router.get('/', teamController.getTeams);

// Create a new team (Only Admins and Project Managers can create teams)
router.post(
  '/',
  authorize('Admin', 'ProjectManager'),
  validate(teamValidator.createTeam),
  teamController.createTeam
);

// Add a member to a team (Only Admins and Project Managers can add members)
router.post(
  '/:teamId/members',
  authorize('Admin', 'ProjectManager'),
  validate(teamValidator.addMember),
  teamController.addMember
);

// Get members of a specific team
router.get('/:teamId/tasks', teamController.getTeamTasks);

module.exports = router;
