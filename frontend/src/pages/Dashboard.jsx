import { useState } from 'react';
import { PageHeading } from '../components/PageHeading.jsx';
import { Icon } from '../components/Icon.jsx';
import { SelectField } from '../components/Filters.jsx';
import { OrdersTable } from '../components/OrdersTable.jsx';
import { RevenueChart } from '../components/RevenueChart.jsx';
import { ProductArt } from '../components/ProductArt.jsx';
import { EmptyState } from '../components/States.jsx';
import { filterOrders, getOrderStats, getTopProducts, ORDER_STATUSES } from '../lib/orders.js';
import { formatMoney } from '../lib/format.js';

const statusColors = { Pending: '#dbad66', Processing: '#8c98bf', Shipped: '#8bb5b3', Delivered: '#49665b', Cancelled: '#db9386' };

export function Dashboard({ orders, products, snapshotDate }) {
  const [range, setRange] = useState('30');
  const filtered = filterOrders(orders, { range, referenceDate: snapshotDate });
  const stats = getOrderStats(filtered);
  const top = getTopProducts(filtered, products).slice(0, 3);
  const counts = ORDER_STATUSES.map((status) => ({ status, count: filtered.filter((order) => order.status === status).length }));
  let offset = 0;
  const stops = counts.map(({ status, count }) => { const start = offset; offset += filtered.length ? count / filtered.length * 100 : 0; return `${statusColors[status]} ${start}% ${offset}%`; });
  const metrics = [
    { label: 'Total revenue', value: formatMoney(stats.revenue), icon: 'dollar', context: 'Paid orders, including shipping', tone: 'green' },
    { label: 'Total orders', value: stats.total, icon: 'bag', context: 'Across all order statuses', tone: 'lavender' },
    { label: 'Awaiting fulfillment', value: stats.awaiting, icon: 'clock', context: 'Pending & processing orders', tone: 'amber' },
    { label: 'Delivered orders', value: stats.delivered, icon: 'checkCircle', context: 'Successfully completed', tone: 'green' },
  ];

  return <>
    <PageHeading eyebrow="LET’S SEE THE BIG PICTURE" title={<>Store overview <span className="version-badge">V1.1</span></>} description="A clear view of your orders and what’s moving."><SelectField value={range} onChange={setRange} label="Dashboard date range" icon="calendar"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="all">All time</option></SelectField></PageHeading>
    <section className="card announcement-banner" aria-labelledby="deployment-announcement-title">
      <h2 id="deployment-announcement-title">OrderFlow V1.1 – AWS CloudFront Deployment</h2>
      <p>Successfully deployed on Amazon S3 and CloudFront.</p>
    </section>
    <div className="stats-grid">{metrics.map((metric) => <section key={metric.label} className="card stat-card"><div className="stat-label">{metric.label}<span className={`stat-icon tone-${metric.tone}`}><Icon name={metric.icon} size={17} /></span></div><strong className="stat-value">{metric.value}</strong><span className="stat-context">{metric.context}</span></section>)}</div>
    <div className="dashboard-charts"><RevenueChart orders={filtered} referenceDate={snapshotDate} days={range === '7' ? 7 : range === 'all' ? 36 : 30} /><section className="card status-card"><div className="card-heading"><div><h2>Order breakdown</h2><p>Every order, at a glance</p></div><Icon name="bag" size={19} /></div><div className="donut" role="img" aria-label={`${stats.total} orders. ${counts.map(({ status, count }) => `${count} ${status.toLowerCase()}`).join(', ')}.`} style={{ background: `conic-gradient(${filtered.length ? stops.join(', ') : '#e8ece6 0% 100%'})` }}><div><strong>{stats.total}</strong><span>Total orders</span></div></div><div className="status-legend">{counts.map(({ status, count }) => <div key={status}><span><span className="legend-dot" style={{ background: statusColors[status] }} />{status}</span><strong>{count}</strong></div>)}</div></section></div>
    <section className="card recent-card"><div className="card-heading"><div><h2>Recent orders <span className="count-pill">{filtered.length}</span></h2><p>The latest from your store</p></div><a className="text-link" href="#/orders">View all orders <Icon name="arrow" size={16} /></a></div>{filtered.length ? <OrdersTable orders={filtered.slice(0, 5)} /> : <EmptyState title="No orders in this period" message="Choose a different date range to see your orders." onReset={() => setRange('all')} action="Show all time" />}</section>
    <div className="dashboard-bottom"><section className="card top-products"><div className="card-heading"><div><h2>Top products</h2><p>Ranked by paid item revenue</p></div><a href="#/products" className="text-link">Catalog <Icon name="arrow" size={16} /></a></div>{top.map((product, index) => <div className="top-product" key={product.id}><span className="product-rank">0{index + 1}</span><ProductArt product={product} small /><div><strong>{product.name}</strong><span>{product.units} units sold</span></div><strong>{formatMoney(product.revenue)}</strong></div>)}{top.length === 0 && <p className="muted">No paid product sales in this period.</p>}</section><section className="insight-card"><span className="insight-icon"><Icon name="box" size={27} /></span><div className="eyebrow">ROOM TO GROW</div><h2>Your next chapter<br />starts in the cloud.</h2><p>One dashboard today. A connected, cloud-powered platform tomorrow.</p><span className="phase-label">PHASE 01 <span /> Frontend foundation</span></section></div>
  </>;
}
