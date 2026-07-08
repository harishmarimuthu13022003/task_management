/**
 * Catch exceptions from async middleware/handlers and forward them to the next error middleware.
 * @param {Function} fn - Async express handler
 * @returns {Function} wrapped handler
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => next(err));
};

module.exports = catchAsync;
