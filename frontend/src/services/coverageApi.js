import { api } from './api.js';

export const coverageApi = {
  summary: (params) => api.get('/coverage/summary', { params }).then((r) => r.data),
  matrix: (storyId) => api.get('/coverage/matrix', { params: { storyId } }).then((r) => r.data),
  scenarios: (params) => api.get('/coverage/scenarios', { params }).then((r) => r.data),
  setScenarioCategories: (criterionId, testTypes) =>
    api.put(`/acceptance-criteria/${criterionId}/scenario-categories`, { testTypes }).then((r) => r.data),
  setOverride: (criterionId, status, reason) =>
    api.put(`/acceptance-criteria/${criterionId}/coverage-override`, { status, reason }).then((r) => r.data),
  overrideHistory: (criterionId) => api.get(`/acceptance-criteria/${criterionId}/coverage-history`).then((r) => r.data),
  testCaseLinks: (testCaseId) => api.get(`/coverage/test-cases/${testCaseId}/links`).then((r) => r.data),
  link: (acceptanceCriteriaId, testCaseId) => api.post('/mappings', { acceptanceCriteriaId, testCaseId }).then((r) => r.data),
  unlink: (acceptanceCriteriaId, testCaseId) => api.delete('/mappings', { params: { acceptanceCriteriaId, testCaseId } }),
};
