import axios from 'axios';

// All requests go to /api. Vite forwards them to the backend (see vite.config.js).
export const api = axios.create({ baseURL: '/api', timeout: 10000 });

export async function fetchHealth() {
  const { data } = await api.get('/health');
  return data;
}
