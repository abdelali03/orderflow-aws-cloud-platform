import { formatDate, formatMoney, initials } from '../lib/format.js';
import { StatusBadge } from './StatusBadge.jsx';
import { Icon } from './Icon.jsx';

export function OrdersTable({ orders }) {
  return <div className="table-scroll"><table className="orders-table"><caption className="sr-only">Orders, customers, dates, payment totals and fulfillment statuses</caption><thead><tr><th scope="col">Order ID</th><th scope="col">Customer</th><th scope="col">Date <span className="sort-indicator" title="Newest first">↓</span></th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Details</span></th></tr></thead><tbody>{orders.map((order, index) => <tr key={order.id}>
    <td><a className="order-id" href={`#/orders/${order.id}`}>#{order.id}</a></td>
    <td><div className="customer-cell"><span className={`customer-avatar avatar-${index % 4}`}>{initials(order.customer.name)}</span><div><strong>{order.customer.name}</strong><span>{order.customer.email}</span></div></div></td>
    <td className="date-cell">{formatDate(order.createdAt, { year: undefined })}</td><td className="amount-cell">{formatMoney(order.total)}</td><td><StatusBadge status={order.status} /></td><td><a href={`#/orders/${order.id}`} className="table-arrow icon-button" aria-label={`View order ${order.id}`}><Icon name="chevron" size={16} /></a></td>
  </tr>)}</tbody></table></div>;
}
