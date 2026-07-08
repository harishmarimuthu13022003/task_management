const { errorResponse } = require('../utils/response');

/**
 * Express middleware to validate request data against a Zod schema
 * @param {object} schema - Zod schema (object structure containing body, query, and/or params)
 */
const validate = (schema) => (req, res, next) => {
  try {
    const validData = {};
    
    if (schema.body) {
      validData.body = schema.body.parse(req.body);
    }
    if (schema.query) {
      validData.query = schema.query.parse(req.query);
    }
    if (schema.params) {
      validData.params = schema.params.parse(req.params);
    }
    
    // Assign parsed & sanitized values back to request
    Object.assign(req, validData);
    return next();
  } catch (error) {
    if (error.name === 'ZodError') {
      const fieldErrors = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        fieldErrors[path] = err.message;
      });
      return res.status(400).json(errorResponse('Validation error', fieldErrors));
    }
    return next(error);
  }
};

module.exports = validate;
