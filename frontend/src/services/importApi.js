import { api } from './api.js';

export const importApi = {
  // Upload the file; the server reads it and returns headers, rows and a guessed column mapping.
  parse: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/test-case-imports/parse', form, { timeout: 60000 }).then((r) => r.data);
  },
  preview: (body) => api.post('/test-case-imports/preview', body, { timeout: 60000 }).then((r) => r.data),
  commit: (body) => api.post('/test-case-imports/commit', body, { timeout: 120000 }).then((r) => r.data),
  templateUrl: '/api/test-case-imports/template',
};
