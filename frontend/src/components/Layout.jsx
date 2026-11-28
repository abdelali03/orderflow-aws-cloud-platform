import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { formatDate, initials } from '../lib/format.js';

const links = [{ page: 'dashboard', label: 'Overview', icon: 'grid' }, { page: 'orders', label: 'Orders', icon: 'bag' }, { page: 'products', label: 'Products', icon: 'box' }];
const labels = { dashboard: 'Overview', orders: 'Orders', products: 'Products', detail: 'Order details', notfound: 'Page not found' };

export function Layout({ route, snapshotDate, refresh, loading, orderCount, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const navigation = useRef(null);
  const previousRoute = useRef(route);
  useEffect(() => {
    document.title = `OrderFlow | ${labels[route.page]}`;
    setMenuOpen(false);
    if (previousRoute.current !== route) {
      document.querySelector('main h1')?.focus();
      previousRoute.current = route;
    }
  }, [route.page, route.orderId]); // Only respond to navigation, not data refreshes.
  useEffect(() => {
    if (!menuOpen) return;
    navigation.current?.querySelector('a')?.focus();
    const close = (event) => {
      if (event.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
      if (event.key === 'Tab') {
        const focusable = [menuButton.current, ...navigation.current.querySelectorAll('a')];
        const first = focusable[0]; const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [menuOpen]);

  return <div className="app-shell">
    <a href="#main-content" className="skip-link" onClick={(event) => { event.preventDefault(); document.getElementById('main-content').focus(); }}>Skip to content</a>
    <button ref={menuButton} className="mobile-menu icon-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="sidebar" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
    {menuOpen && <div className="sidebar-backdrop" onClick={() => { setMenuOpen(false); menuButton.current?.focus(); }} />}
    <aside id="sidebar" className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
      <a className="brand" href="#/dashboard" aria-label="OrderFlow overview"><span className="brand-symbol"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m4 10 12-7 12 7-12 7Zm0 7 12 7 12-7v7l-12 7-12-7Z" fill="currentColor" /></svg></span>orderflow<span className="brand-dot">.</span></a>
      <div className="workspace"><span className="workspace-avatar">S</span><div><strong>Studio Store</strong><span>Demo workspace</span></div><span className="workspace-dot" aria-label="Local demo active" /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav ref={navigation} aria-label="Main navigation">{links.map(({ page, label, icon }) => {
        const active = route.page === page || (route.page === 'detail' && page === 'orders');
        return <a key={page} href={`#/${page}`} className={`nav-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}><Icon name={icon} /><span>{label}</span>{page === 'orders' && <span className="nav-count">{orderCount}</span>}{active && page !== 'orders' && <span className="nav-active-dot" />}</a>;
      })}</nav>
      <div className="sidebar-bottom"><div className="demo-note"><span className="demo-note-icon"><Icon name="box" size={19} /></span><strong>Small beginnings.<br />Built for what’s next.</strong><p>AWS learning project<br /><span>Phase 01 · Static frontend</span></p><span className="demo-pill"><span />Mock data environment</span></div><div className="sidebar-profile"><span className="profile-avatar">{initials('Alex Morgan')}</span><div><strong>Alex Morgan</strong><span>Demo administrator</span></div></div></div>
    </aside>
    <div className="main-shell"><header className="topbar"><div className="breadcrumb">Workspace <Icon name="chevron" size={13} /><span>{labels[route.page]}</span></div><div className="topbar-right"><span className="demo-indicator"><span />Local demo</span><span className="topbar-divider" /><button className="icon-button" aria-label="Refresh demo data" title="Refresh demo data" onClick={refresh} disabled={loading}><Icon name="refresh" className={loading ? 'spinning' : ''} size={18} /></button><span className="topbar-avatar" aria-label="Demo profile: Alex Morgan">AM</span></div></header>
      <main id="main-content" tabIndex="-1">{children}</main>
      <footer className="main-footer"><span>OrderFlow <span className="footer-dot">·</span> A little more order.</span><span>Sample data as of {formatDate(snapshotDate)} <span className="footer-dot">·</span> All times UTC</span></footer>
    </div>
  </div>;
}
