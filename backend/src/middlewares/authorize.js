const { ApiError } = require('./error');

/**
 * Middleware to restrict access to specific roles
 * @param {...string} allowedRoles - List of roles that are allowed to access the route
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Please authenticate'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access Denied: Insufficient permissions (Requires ${allowedRoles.join(' or ')})`)
      );
    }

    next();
  };
};

module.exports = authorize;
