import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createMockApi } from '../src/api/client.js';

describe('mock API integration contract', () => {
  const api = createMockApi({ delay: 0 });
  it('returns independent copies so consumers cannot mutate mock state', async () => {
    const first = await api.listOrders();
    first[0].customer.name = 'Changed';
    assert.notEqual((await api.listOrders())[0].customer.name, 'Changed');
    const products = await api.listProducts();
    products[0].stock = -10;
    assert.ok((await api.listProducts())[0].stock >= 0);
  });
  it('resolves an order by ID and rejects missing orders', async () => {
    assert.equal((await api.getOrder('OF-1048')).id, 'OF-1048');
    await assert.rejects(api.getOrder('OF-9999'), /not found/);
  });
  it('provides a recoverable failure for the error state demo', async () => {
    await assert.rejects(api.listOrders({ simulateError: true }), /could not be loaded/);
    assert.ok((await api.listOrders()).length > 0);
  });
  it('rejects requests aborted before they start', async () => {
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(api.listOrders({ signal: controller.signal }), { name: 'AbortError' });
  });
  it('cancels in-flight requests', async () => {
    const slowApi = createMockApi({ delay: 1000 });
    const controller = new AbortController();
    const request = slowApi.listProducts({ signal: controller.signal });
    controller.abort();
    await assert.rejects(request, { name: 'AbortError' });
  });
});
