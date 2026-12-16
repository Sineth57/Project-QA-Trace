import { api } from './api.js';

export const executionsApi = {
  list: (testCaseId) => api.get(`/test-cases/${testCaseId}/executions`).then((r) => r.data),
  create: (testCaseId, data) => api.post(`/test-cases/${testCaseId}/executions`, data).then((r) => r.data),
  remove: (id) => api.delete(`/executions/${id}`),
};
