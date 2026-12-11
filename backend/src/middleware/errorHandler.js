// Handles requests to routes that do not exist.
export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler: every error ends up here.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Something went wrong on the server.' : err.message,
  });
}
