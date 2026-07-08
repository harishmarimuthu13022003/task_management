const { z } = require('zod');

const suggestTask = {
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty').max(100, 'Title cannot exceed 100 characters'),
    description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional().nullable()
  })
};

module.exports = {
  suggestTask
};
