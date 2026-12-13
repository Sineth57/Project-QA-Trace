import { api } from './api.js';

export const testCasesApi = {
  list: (params) => api.get('/test-cases', { params }).then((r) => r.data),
  get: (id) => api.get(`/test-cases/${id}`).then((r) => r.data),
  create: (data) => api.post('/test-cases', data).then((r) => r.data),
  update: (id, data) => api.put(`/test-cases/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/test-cases/${id}`),
  duplicate: (id) => api.post(`/test-cases/${id}/duplicate`).then((r) => r.data),
  bulkUpdate: (ids, changes) => api.post('/test-cases/bulk-update', { ids, changes }).then((r) => r.data),
  bulkDelete: (ids) => api.post('/test-cases/bulk-delete', { ids }).then((r) => r.data),
};
