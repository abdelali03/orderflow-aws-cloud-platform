const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatMoney = (cents) => money.format(cents / 100);
export const formatDate = (value, options = {}) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC', ...options }).format(new Date(value));
export const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('');
