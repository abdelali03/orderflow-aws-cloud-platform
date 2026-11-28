import { useState } from 'react';
import { PageHeading } from '../components/PageHeading.jsx';
import { OrdersTable } from '../components/OrdersTable.jsx';
import { SearchField, SelectField } from '../components/Filters.jsx';
import { EmptyState } from '../components/States.jsx';
import { Icon } from '../components/Icon.jsx';
import { ORDER_STATUSES, filterOrders } from '../lib/orders.js';

const PAGE_SIZE = 8;

export function Orders({ orders, snapshotDate, filters, setFilters }) {
  const [page, setPage] = useState(1);
  const filtered = filterOrders(orders, { ...filters, referenceDate: snapshotDate });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const offset = (currentPage - 1) * PAGE_SIZE;
  const update = (key, value) => { setFilters((previous) => ({ ...previous, [key]: value })); setPage(1); };
  const reset = () => { setFilters({ search: '', status: 'All', range: 'all' }); setPage(1); };

  return <><PageHeading eyebrow="EVERY DETAIL, IN ORDER" title="Orders" description="Keep track of every order, from first click to doorstep."><span className="subtle-tag"><span />{orders.length} sample orders</span></PageHeading>
    <section className="card order-list-card"><div className="status-tabs" aria-label="Filter orders by status">{['All', ...ORDER_STATUSES].map((status) => <button key={status} onClick={() => update('status', status)} aria-pressed={filters.status === status} className={filters.status === status ? 'selected' : ''}>{status === 'All' ? 'All orders' : status}<span>{status === 'All' ? orders.length : orders.filter((order) => order.status === status).length}</span></button>)}</div>
      <div className="filter-toolbar"><SearchField value={filters.search} onChange={(value) => update('search', value)} placeholder="Search order, customer or product…" /><SelectField value={filters.range} onChange={(value) => update('range', value)} label="Order date range" icon="calendar"><option value="all">All dates</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></SelectField>{(filters.search || filters.status !== 'All' || filters.range !== 'all') && <button className="text-link clear-filter" onClick={reset}>Clear filters</button>}</div>
      <p className="sr-only" role="status" aria-live="polite">{filtered.length} matching orders</p>
      {filtered.length ? <OrdersTable orders={filtered.slice(offset, offset + PAGE_SIZE)} /> : <EmptyState onReset={reset} />}
      <div className="table-footer"><span>{filtered.length ? `Showing ${offset + 1}–${Math.min(offset + PAGE_SIZE, filtered.length)} of ${filtered.length} orders` : '0 orders'}</span><div className="pagination"><button className="icon-button" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page"><Icon name="back" size={16} /></button><span>Page {currentPage} of {pageCount}</span><button className="icon-button" onClick={() => setPage(currentPage + 1)} disabled={currentPage >= pageCount} aria-label="Next page"><Icon name="arrow" size={16} /></button></div></div>
    </section><div className="data-note"><Icon name="info" size={16} /><span>You’re exploring a sample store. Orders are read-only and reset when the app reloads.</span></div>
  </>;
}
