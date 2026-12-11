// Express 4 does not catch errors from async functions by itself.
// This wrapper sends any error to the central error handler.
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
