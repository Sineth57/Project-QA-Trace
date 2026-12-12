import { api } from './api.js';

export const storiesApi = {
  list: (params) => api.get('/stories', { params }).then((r) => r.data),
  get: (id) => api.get(`/stories/${id}`).then((r) => r.data),
  create: (data) => api.post('/stories', data).then((r) => r.data),
  update: (id, data) => api.put(`/stories/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/stories/${id}`),
};

export const subtasksApi = {
  create: (storyId, data) => api.post(`/stories/${storyId}/subtasks`, data).then((r) => r.data),
  update: (id, data) => api.put(`/subtasks/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/subtasks/${id}`),
};
