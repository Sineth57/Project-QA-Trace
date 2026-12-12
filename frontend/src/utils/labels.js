// Display names and badge colours for status values stored in the database.
export const workItemStatuses = [
  { value: 'TO_DO', label: 'To do', tone: 'grey' },
  { value: 'IN_PROGRESS', label: 'In progress', tone: 'blue' },
  { value: 'IN_REVIEW', label: 'In review', tone: 'amber' },
  { value: 'DONE', label: 'Done', tone: 'green' },
];

export const statusMeta = (value) =>
  workItemStatuses.find((s) => s.value === value) || { label: value, tone: 'grey' };
