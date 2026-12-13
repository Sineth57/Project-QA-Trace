import { api } from './api.js';

export const criteriaApi = {
  list: (params) => api.get('/acceptance-criteria', { params }).then((r) => r.data),
  create: (storyId, data) => api.post(`/stories/${storyId}/acceptance-criteria`, data).then((r) => r.data),
  update: (id, data) => api.put(`/acceptance-criteria/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/acceptance-criteria/${id}`),
};
