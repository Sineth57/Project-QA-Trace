import { useCallback, useEffect, useState } from 'react';
import { fetchHealth } from '../services/api.js';

// Loads /api/health and exposes loading / error state.
export function useHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setHealth(await fetchHealth());
    } catch {
      setHealth(null);
      setError('Cannot reach the backend. Start it with: npm run dev:backend');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { health, loading, error, reload: load };
}
