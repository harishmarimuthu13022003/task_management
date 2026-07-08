const { z } = require('zod');

// Helpers for validation
const objectIdRegexp = /^[0-9a-fA-F]{24}$/;
const isObjectId = (val) => objectIdRegexp.test(val);

const priorityEnum = z.enum(['Low', 'Medium', 'High']);
const statusEnum = z.enum(['To Do', 'In Progress', 'Done']);

const createTask = {
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty').max(100, 'Title cannot exceed 100 characters'),
    description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional().nullable(),
    priority: priorityEnum.optional(),
    status: statusEnum.optional(),
    dueDate: z.string().datetime({ message: 'Invalid ISO date string format' }).or(z.string().date()).optional().nullable().or(z.literal('')),
    teamId: z.string().refine(isObjectId, { message: 'Invalid Team ID format' }).optional().nullable(),
    assignedTo: z.string().refine(isObjectId, { message: 'Invalid Assigned User ID format' }).optional().nullable()
  })
};

const updateTask = {
  params: z.object({
    id: z.string().refine(isObjectId, { message: 'Invalid Task ID format' })
  }),
  body: z.object({
    title: z.string().min(1, 'Title cannot be empty').max(100, 'Title cannot exceed 100 characters').optional(),
    description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional().nullable(),
    priority: priorityEnum.optional(),
    status: statusEnum.optional(),
    dueDate: z.string().datetime({ message: 'Invalid ISO date string format' }).or(z.string().date()).optional().nullable().or(z.literal('')),
    teamId: z.string().refine(isObjectId, { message: 'Invalid Team ID format' }).optional().nullable(),
    assignedTo: z.string().refine(isObjectId, { message: 'Invalid Assigned User ID format' }).optional().nullable()
  })
};

const getTask = {
  params: z.object({
    id: z.string().refine(isObjectId, { message: 'Invalid Task ID format' })
  })
};

const queryTasks = {
  query: z.object({
    priority: priorityEnum.or(z.string().max(0)).optional(),
    status: statusEnum.or(z.string().max(0)).optional()
  })
};

module.exports = {
  createTask,
  updateTask,
  getTask,
  queryTasks
};
