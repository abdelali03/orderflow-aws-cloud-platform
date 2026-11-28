export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export const PAID_STATUSES = ['Processing', 'Shipped', 'Delivered'];

export function filterOrders(orders, { search = '', status = 'All', range = 'all', referenceDate } = {}) {
  const query = search.trim().toLowerCase();
  const end = referenceDate ? new Date(referenceDate) : null;
  const start = end && range !== 'all' ? new Date(end) : null;
  if (start) { start.setUTCDate(start.getUTCDate() - Number(range) + 1); start.setUTCHours(0, 0, 0, 0); }
  return orders.filter((order) => {
    const matchesQuery = `${order.id} ${order.customer.name} ${order.customer.email} ${order.items.map((item) => item.name).join(' ')}`.toLowerCase().includes(query);
    const date = new Date(order.createdAt);
    return matchesQuery && (status === 'All' || order.status === status)
      && (!start || (date >= start && date <= end));
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrderStats(orders) {
  const paid = orders.filter((order) => PAID_STATUSES.includes(order.status));
  return {
    revenue: paid.reduce((sum, order) => sum + order.total, 0),
    total: orders.length,
    awaiting: orders.filter((order) => ['Pending', 'Processing'].includes(order.status)).length,
    delivered: orders.filter((order) => order.status === 'Delivered').length,
    average: paid.length ? Math.round(paid.reduce((sum, order) => sum + order.total, 0) / paid.length) : 0,
  };
}

export function getRevenueSeries(orders, referenceDate, days = 14) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(referenceDate);
    date.setUTCDate(date.getUTCDate() - days + index + 1);
    const key = date.toISOString().slice(0, 10);
    return { date: key, revenue: orders.filter((order) => order.createdAt.startsWith(key) && PAID_STATUSES.includes(order.status)).reduce((sum, order) => sum + order.total, 0) };
  });
}

export function getTopProducts(orders, products) {
  return products.map((product) => {
    const sold = orders.filter((order) => PAID_STATUSES.includes(order.status)).flatMap((order) => order.items).filter((item) => item.productId === product.id);
    return { ...product, units: sold.reduce((sum, item) => sum + item.quantity, 0), revenue: sold.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) };
  }).filter((product) => product.units > 0).sort((a, b) => b.revenue - a.revenue);
}
