// Display names and badge colours for status values stored in the database.
export const workItemStatuses = [
  { value: 'TO_DO', label: 'To do', tone: 'grey' },
  { value: 'IN_PROGRESS', label: 'In progress', tone: 'blue' },
  { value: 'IN_REVIEW', label: 'In review', tone: 'amber' },
  { value: 'DONE', label: 'Done', tone: 'green' },
];

export const statusMeta = (value) =>
  workItemStatuses.find((s) => s.value === value) || { label: value, tone: 'grey' };

export const priorities = [
  { value: 'LOW', label: 'Low', tone: 'grey' },
  { value: 'MEDIUM', label: 'Medium', tone: 'blue' },
  { value: 'HIGH', label: 'High', tone: 'amber' },
  { value: 'CRITICAL', label: 'Critical', tone: 'red' },
];

export const criteriaReviewStatuses = [
  { value: 'PENDING_REVIEW', label: 'Pending review', tone: 'grey' },
  { value: 'REVIEWED', label: 'Reviewed', tone: 'green' },
  { value: 'NEEDS_CLARIFICATION', label: 'Needs clarification', tone: 'amber' },
];

export const testTypes = [
  { value: 'POSITIVE', label: 'Positive', tone: 'grey' },
  { value: 'NEGATIVE', label: 'Negative', tone: 'grey' },
  { value: 'BOUNDARY_VALUE', label: 'Boundary value', tone: 'grey' },
  { value: 'VALIDATION', label: 'Validation', tone: 'grey' },
  { value: 'FUNCTIONAL', label: 'Functional', tone: 'grey' },
  { value: 'SECURITY', label: 'Security', tone: 'grey' },
  { value: 'PERMISSION_ROLE_BASED', label: 'Permission / Role-based', tone: 'grey' },
  { value: 'ERROR_HANDLING', label: 'Error handling', tone: 'grey' },
  { value: 'INTEGRATION', label: 'Integration', tone: 'grey' },
  { value: 'UI_UX', label: 'UI/UX', tone: 'grey' },
];

export const testReviewStatuses = [
  { value: 'PENDING_REVIEW', label: 'Pending review', tone: 'grey' },
  { value: 'APPROVED', label: 'Approved', tone: 'green' },
  { value: 'NEEDS_MODIFICATION', label: 'Needs modification', tone: 'amber' },
  { value: 'REJECTED', label: 'Rejected', tone: 'red' },
];

export const automationStatuses = [
  { value: 'NOT_AUTOMATED', label: 'Not automated', tone: 'grey' },
  { value: 'PLANNED', label: 'Planned', tone: 'blue' },
  { value: 'AUTOMATED', label: 'Automated', tone: 'green' },
  { value: 'AUTOMATION_FAILED', label: 'Automation failed', tone: 'red' },
];

export const automationSuitabilities = [
  { value: 'SUITABLE', label: 'Suitable', tone: 'green' },
  { value: 'PARTIALLY_SUITABLE', label: 'Partially suitable', tone: 'amber' },
  { value: 'NOT_SUITABLE', label: 'Not suitable', tone: 'grey' },
];

export const coverageStatuses = [
  { value: 'COVERED', label: 'Covered', tone: 'green' },
  { value: 'PARTIALLY_COVERED', label: 'Partially covered', tone: 'amber' },
  { value: 'NOT_COVERED', label: 'Not covered', tone: 'red' },
  { value: 'NEEDS_CLARIFICATION', label: 'Needs clarification', tone: 'blue' },
  { value: 'NOT_REVIEWED', label: 'Not reviewed', tone: 'grey' },
];

export const executionResults = [
  { value: 'PASSED', label: 'Passed', tone: 'green' },
  { value: 'FAILED', label: 'Failed', tone: 'red' },
  { value: 'BLOCKED', label: 'Blocked', tone: 'amber' },
  { value: 'SKIPPED', label: 'Skipped', tone: 'grey' },
];
