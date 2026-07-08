const { z } = require('zod');

const signup = {
  body: z.object({
    name: z.string({ required_error: 'Name is required' }).min(1, 'Name is required').max(50, 'Name cannot exceed 50 characters'),
    email: z.string({ required_error: 'Email is required' }).email('Please enter a valid email address'),
    password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters'),
    role: z.enum(['Admin', 'ProjectManager', 'TeamMember']).optional()
  })
};

const login = {
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Please enter a valid email address'),
    password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required')
  })
};

module.exports = {
  signup,
  login
};
