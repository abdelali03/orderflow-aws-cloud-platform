export function parseRoute(hash) {
  const path = hash.replace(/^#/, '') || '/dashboard';
  if (path === '/dashboard' || path === '/') return { page: 'dashboard' };
  if (path === '/orders') return { page: 'orders' };
  if (path === '/products') return { page: 'products' };
  const match = path.match(/^\/orders\/(OF-\d+)$/);
  return match ? { page: 'detail', orderId: match[1] } : { page: 'notfound' };
}
