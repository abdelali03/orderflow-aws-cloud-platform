import { Component } from 'react';
import { Icon } from './Icon.jsx';

export function EmptyState({ title = 'No orders found', message = 'Try another search or clear your filters.', onReset, action = 'Clear filters', icon = 'search' }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={28} /></span><h3>{title}</h3><p>{message}</p>{onReset && <button className="button button-secondary" onClick={onReset}>{action}</button>}</div>;
}

export function LoadingState() {
  return <div className="loading-state" role="status" aria-live="polite"><span className="sr-only">Loading your workspace…</span><div className="skeleton skeleton-heading" /><div className="stats-grid">{[0, 1, 2, 3].map((i) => <div className="skeleton skeleton-stat" key={i} />)}</div><div className="skeleton skeleton-panel" /><div className="skeleton skeleton-panel" /></div>;
}

export function ErrorState({ message, onRetry }) {
  return <div className="card error-state" role="alert"><span className="empty-icon"><Icon name="alert" size={28} /></span><h2>Something didn’t load</h2><p>{message}</p><button className="button button-primary" onClick={onRetry}><Icon name="refresh" size={16} />Try again</button></div>;
}

export class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main className="fatal-error"><ErrorState message="The dashboard ran into a problem. Reload to get back to your workspace." onRetry={() => window.location.reload()} /></main> : this.props.children;
  }
}
