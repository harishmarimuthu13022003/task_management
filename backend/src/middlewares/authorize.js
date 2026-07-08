/**
 * Middleware to restrict access to specific roles (simplified to passthrough)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    next();
  };
};

module.exports = authorize;
