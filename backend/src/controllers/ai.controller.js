const catchAsync = require('../utils/catchAsync');
const aiService = require('../services/ai.service');
const { successResponse } = require('../utils/response');

/**
 * Request task details and priority suggestions using AI
 */
const suggestTask = catchAsync(async (req, res) => {
  const { title, description } = req.body;
  const suggestions = await aiService.getTaskSuggestions(title, description);
  res.status(200).json(successResponse('AI suggestions generated successfully', suggestions));
});

module.exports = {
  suggestTask
};
