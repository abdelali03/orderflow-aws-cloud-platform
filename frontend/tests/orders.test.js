import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { orders, products, snapshotDate } from '../src/data/mockData.js';
import { filterOrders, getOrderStats, getRevenueSeries, getTopProducts, ORDER_STATUSES } from '../src/lib/orders.js';
import { parseRoute } from '../src/lib/routes.js';
import { formatMoney } from '../src/lib/format.js';

describe('order search and filters', () => {
  it('searches IDs, customer names, email addresses and product names without case sensitivity', () => {
    for (const search of [' of-1048 ', 'OLIVIA', 'olivia.martin@example.com', 'Studio headphones']) {
      assert.ok(filterOrders(orders, { search }).some((order) => order.id === 'OF-1048'));
    }
  });
  it('combines search, status and date filters', () => {
    const result = filterOrders(orders, { search: 'Olivia', status: 'Pending', range: '7', referenceDate: snapshotDate });
    assert.deepEqual(result.map((order) => order.id), ['OF-1048']);
  });
  it('filters each of the five statuses', () => {
    for (const status of ORDER_STATUSES) {
      const result = filterOrders(orders, { status });
      assert.ok(result.length > 0);
      assert.ok(result.every((order) => order.status === status));
    }
  });
  it('returns an empty array for an unmatched search', () => {
    assert.deepEqual(filterOrders(orders, { search: 'no-such-customer' }), []);
  });
  it('uses inclusive UTC calendar days and excludes future orders', () => {
    const sample = ['2026-11-19T23:59:59Z', '2026-11-20T00:00:00Z', '2026-11-26T18:00:00Z', '2026-11-26T19:00:00Z'].map((createdAt, index) => ({ ...orders[0], id: String(index), createdAt }));
    assert.deepEqual(filterOrders(sample, { range: '7', referenceDate: snapshotDate }).map((order) => order.id), ['2', '1']);
  });
  it('sorts newest first without mutating input', () => {
    const input = [...orders].reverse();
    const before = input.map((order) => order.id);
    assert.equal(filterOrders(input)[0].id, 'OF-1048');
    assert.deepEqual(input.map((order) => order.id), before);
  });
  it('includes older orders for all time', () => {
    assert.equal(filterOrders(orders).length, orders.length);
    assert.ok(filterOrders(orders, { range: '30', referenceDate: snapshotDate }).length < orders.length);
  });
});

describe('statistics and chart consistency', () => {
  it('counts all orders but excludes pending and cancelled payments from revenue', () => {
    const sample = ORDER_STATUSES.map((status) => ({ ...orders[0], status, total: 1000 }));
    assert.deepEqual(getOrderStats(sample), { revenue: 3000, total: 5, awaiting: 2, delivered: 1, average: 1000 });
  });
  it('handles empty data without division by zero', () => {
    assert.deepEqual(getOrderStats([]), { revenue: 0, total: 0, awaiting: 0, delivered: 0, average: 0 });
  });
  it('fills missing chart dates with zero and matches the filtered revenue', () => {
    const filtered = filterOrders(orders, { range: '30', referenceDate: snapshotDate });
    const series = getRevenueSeries(filtered, snapshotDate, 30);
    assert.equal(series.length, 30);
    assert.equal(series.at(-1).date, '2026-11-26');
    assert.ok(series.some((entry) => entry.revenue === 0));
    assert.equal(series.reduce((sum, entry) => sum + entry.revenue, 0), getOrderStats(filtered).revenue);
  });
  it('ranks products by paid item revenue and excludes shipping', () => {
    const ranked = getTopProducts(orders, products);
    assert.ok(ranked.every((product, index) => index === 0 || product.revenue <= ranked[index - 1].revenue));
    const paid = orders.filter((order) => ['Processing', 'Shipped', 'Delivered'].includes(order.status));
    assert.equal(ranked.reduce((sum, product) => sum + product.revenue, 0), paid.reduce((sum, order) => sum + order.subtotal, 0));
  });
});

describe('mock data integrity', () => {
  it('has unique order IDs, all statuses, valid totals and known product references', () => {
    assert.equal(new Set(orders.map((order) => order.id)).size, orders.length);
    assert.deepEqual([...new Set(orders.map((order) => order.status))].sort(), [...ORDER_STATUSES].sort());
    for (const order of orders) {
      assert.equal(order.total, order.subtotal + order.shipping);
      assert.equal(order.subtotal, order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
      assert.ok(order.items.every((item) => products.some((product) => product.id === item.productId)));
      assert.ok(Number.isInteger(order.total));
      assert.ok(new Date(order.createdAt) <= new Date(snapshotDate));
      assert.ok(order.customer.email.endsWith('@example.com'));
    }
  });
  it('contains non-negative integer inventory and prices', () => {
    assert.equal(new Set(products.map((product) => product.sku)).size, products.length);
    assert.ok(products.every((product) => Number.isInteger(product.price) && product.price > 0 && Number.isInteger(product.stock) && product.stock >= 0));
  });
  it('formats integer cents as USD', () => {
    assert.equal(formatMoney(12900), '$129.00');
  });
});

describe('static-host-safe navigation', () => {
  it('handles home, list, catalog and detail hash links', () => {
    assert.deepEqual(parseRoute(''), { page: 'dashboard' });
    assert.deepEqual(parseRoute('#/'), { page: 'dashboard' });
    assert.deepEqual(parseRoute('#/dashboard'), { page: 'dashboard' });
    assert.deepEqual(parseRoute('#/orders'), { page: 'orders' });
    assert.deepEqual(parseRoute('#/products'), { page: 'products' });
    assert.deepEqual(parseRoute('#/orders/OF-1048'), { page: 'detail', orderId: 'OF-1048' });
  });
  it('handles unknown and malformed routes', () => {
    for (const hash of ['#/missing', '#/orders/<script>', '#/orders/OF-1048/extra']) assert.deepEqual(parseRoute(hash), { page: 'notfound' });
  });
});
