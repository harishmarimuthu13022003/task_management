const { z } = require('zod');

const createTeam = {
  body: z.object({
    name: z
      .string({ required_error: 'Team name is required' })
      .trim()
      .min(1, 'Team name cannot be empty')
      .max(100, 'Team name cannot exceed 100 characters')
  })
};

const addMember = {
  params: z.object({
    teamId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Team ID format')
  }),
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Please enter a valid email address')
  })
};

module.exports = {
  createTeam,
  addMember
};
