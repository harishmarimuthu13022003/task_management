const express = require('express');
const authRoute = require('./auth.route');
const taskRoute = require('./task.route');
const aiRoute = require('./ai.route');

const router = express.Router();

// Mount authentication routes
router.use('/auth', authRoute);

// Mount task routes
router.use('/tasks', taskRoute);

// Mount AI routes
router.use('/ai', aiRoute);

// Mount team routes
const teamRoute = require('./team.route');
router.use('/teams', teamRoute);



module.exports = router;
