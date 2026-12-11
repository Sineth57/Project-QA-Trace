// Turns an Axios error into a message a person can read.
export function getErrorMessage(err) {
  if (!err.response) return 'Cannot reach the backend. Is it running?';
  return err.response.data?.error || 'Something went wrong. Please try again.';
}

// Returns { fieldName: 'message' } from the backend's validation details.
export function getFieldErrors(err) {
  const details = err.response?.data?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.filter((d) => d.field).map((d) => [d.field, d.message]));
}
