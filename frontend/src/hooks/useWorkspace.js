import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

export function useWorkspace() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ loading: true, error: null, orders: [], products: [], snapshotDate: api.getSnapshotDate() });
  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));
    const options = { signal: controller.signal, simulateError: attempt === 0 && new URLSearchParams(window.location.search).get('demoError') === '1' };
    Promise.all([api.listOrders(options), api.listProducts(options)])
      .then(([orders, products]) => { if (!controller.signal.aborted) setState({ loading: false, error: null, orders, products, snapshotDate: api.getSnapshotDate() }); })
      .catch((error) => { if (error.name !== 'AbortError' && !controller.signal.aborted) setState((previous) => ({ ...previous, loading: false, error: error.message })); });
    return () => controller.abort();
  }, [attempt]);
  const refresh = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, refresh };
}
