import { orders, products, snapshotDate } from '../data/mockData.js';

// This is the integration boundary. Keep these return shapes when replacing
// the adapter with fetch() calls to a Spring Boot REST API.
export function createMockApi({ delay = 400 } = {}) {
  async function respond(data, { signal, simulateError = false } = {}) {
    await new Promise((resolve, reject) => {
      if (signal?.aborted) { reject(new DOMException('Request aborted', 'AbortError')); return; }
      const abort = () => { clearTimeout(timer); reject(new DOMException('Request aborted', 'AbortError')); };
      const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, delay);
      signal?.addEventListener('abort', abort, { once: true });
    });
    if (simulateError) throw new Error('The demo data could not be loaded. Please try again.');
    return structuredClone(data);
  }

  return {
    listOrders: (options) => respond(orders, options),
    listProducts: (options) => respond(products, options),
    getOrder: async (id, options) => {
      const order = orders.find((entry) => entry.id === id);
      if (!order) throw new Error(`Order ${id} was not found.`);
      return respond(order, options);
    },
    getSnapshotDate: () => snapshotDate,
  };
}

export const api = createMockApi();
