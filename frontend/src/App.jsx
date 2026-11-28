import { useState } from 'react';
import { Layout } from './components/Layout.jsx';
import { LoadingState, ErrorState, EmptyState } from './components/States.jsx';
import { PageHeading } from './components/PageHeading.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Orders } from './pages/Orders.jsx';
import { Products } from './pages/Products.jsx';
import { OrderDetail } from './pages/OrderDetail.jsx';
import { useWorkspace } from './hooks/useWorkspace.js';
import { useRoute } from './hooks/useRoute.js';

export default function App() {
  const route = useRoute();
  const workspace = useWorkspace();
  const [filters, setFilters] = useState({ search: '', status: 'All', range: 'all' });
  let content;
  if (workspace.loading) content = <LoadingState />;
  else if (workspace.error) content = <ErrorState message={workspace.error} onRetry={workspace.refresh} />;
  else if (route.page === 'dashboard') content = <Dashboard {...workspace} />;
  else if (route.page === 'orders') content = <Orders {...workspace} filters={filters} setFilters={setFilters} />;
  else if (route.page === 'products') content = <Products products={workspace.products} />;
  else if (route.page === 'detail') content = <OrderDetail order={workspace.orders.find((order) => order.id === route.orderId)} products={workspace.products} />;
  else content = <><PageHeading eyebrow="A SMALL DETOUR" title="Page not found" description="Let’s get you back to your workspace." /><div className="card"><EmptyState title="There’s nothing here yet" message="Use the navigation to explore your store." icon="box" /><a href="#/dashboard" className="button button-primary not-found-link">Back to overview</a></div></>;
  return <Layout route={route} snapshotDate={workspace.snapshotDate} refresh={workspace.refresh} loading={workspace.loading} orderCount={workspace.orders.length}>{content}</Layout>;
}
