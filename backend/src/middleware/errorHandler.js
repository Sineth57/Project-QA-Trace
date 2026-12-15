import { ZodError } from 'zod';

// Handles requests to routes that do not exist.
export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler: every error ends up here.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // 1. Bad input from the browser
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Please fix the highlighted fields.',
      details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }

  // File upload problems (multer)
  if (err.name === 'MulterError') {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return res.status(tooBig ? 413 : 400).json({ error: tooBig ? 'The file is too large. The limit is 5 MB.' : 'The upload failed. Please try again.' });
  }

  // 2. Known database errors (Prisma error codes)
  if (err.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : '';
    let message = 'A record with the same unique value already exists.';
    let field = null;
    if (target.includes('jiraKey')) {
      message = 'This Jira key is already used here. Jira keys must be unique.';
      field = 'jiraKey';
    } else if (target.includes('testCaseId')) {
      message = 'This test case is already linked to that criterion.';
    } else if (target.includes('code')) {
      message = 'That ID is already taken. Please try again.';
    } else if (target.includes('key')) {
      message = 'A project with this key already exists.';
      field = 'key';
    }
    return res.status(409).json({ error: message, details: field ? [{ field, message }] : [] });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'That record was not found. It may have been deleted.' });
  }

  // 3. Our own errors (httpError) and everything else
  const status = err.status || 500;
  if (status === 500) console.error('Unhandled error:', err.message);
  res.status(status).json({
    error: status === 500 ? 'Something went wrong on the server.' : err.message,
  });
}
