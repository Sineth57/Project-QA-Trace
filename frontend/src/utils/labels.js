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
