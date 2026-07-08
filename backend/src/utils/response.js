/**
 * Format a successful API response
 * @param {string} message - Response message
 * @param {object|array} [data={}] - Response payload
 * @returns {object} formatted response object
 */
const successResponse = (message, data = {}) => {
  return {
    success: true,
    message,
    data
  };
};

/**
 * Format an error API response
 * @param {string} message - Error message
 * @param {object} [errors=null] - Detailed validation errors
 * @returns {object} formatted response object
 */
const errorResponse = (message, errors = null) => {
  const response = {
    success: false,
    message
  };
  if (errors) {
    response.errors = errors;
  }
  return response;
};

module.exports = {
  successResponse,
  errorResponse
};
