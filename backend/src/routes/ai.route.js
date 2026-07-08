const express = require('express');
const validate = require('../middlewares/validate');
const aiValidator = require('../validators/ai.validator');
const aiController = require('../controllers/ai.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// Apply auth middleware to all AI endpoints
router.use(auth);

// Suggest Task description & priority
router.post('/suggest', validate(aiValidator.suggestTask), aiController.suggestTask);

module.exports = router;
