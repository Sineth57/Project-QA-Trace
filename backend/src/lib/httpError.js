// Creates an error with an HTTP status code, e.g. httpError(404, 'Project not found').
export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
