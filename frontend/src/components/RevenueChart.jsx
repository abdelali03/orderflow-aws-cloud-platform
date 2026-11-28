import { useId, useState } from 'react';
import { getRevenueSeries } from '../lib/orders.js';
import { formatDate, formatMoney } from '../lib/format.js';

export function RevenueChart({ orders, referenceDate, days }) {
  const [mode, setMode] = useState('daily');
  const titleId = useId();
  const raw = getRevenueSeries(orders, referenceDate, days);
  let accumulated = 0;
  const series = raw.map((entry) => { accumulated += entry.revenue; return { ...entry, value: mode === 'daily' ? entry.revenue : accumulated }; });
  const max = Math.max(...series.map((entry) => entry.value), 10000);
  const chartMax = Math.ceil(max / 10000) * 10000;
  const chart = { x: 54, y: 14, width: 600, height: 166 };
  const step = chart.width / days;
  const barWidth = Math.min(22, step * 0.58);

  return <section className="card revenue-card" aria-labelledby={titleId}>
    <div className="card-heading"><div><h2 id={titleId}>Revenue overview</h2><p>Paid orders over the last {days} days</p></div><div className="segmented-control" aria-label="Revenue chart display">{['daily', 'cumulative'].map((value) => <button key={value} onClick={() => setMode(value)} aria-pressed={mode === value} className={mode === value ? 'selected' : ''}>{value === 'daily' ? 'Daily' : 'Cumulative'}</button>)}</div></div>
    <div className="revenue-summary"><strong>{formatMoney(raw.reduce((sum, entry) => sum + entry.revenue, 0))}</strong><span><span className="legend-dot" />Paid order value</span></div>
    <svg className="revenue-chart" viewBox="0 0 680 220" role="img" aria-label={`${mode === 'daily' ? 'Daily' : 'Cumulative'} revenue chart for ${formatDate(series[0].date)} through ${formatDate(referenceDate)}. Total paid revenue ${formatMoney(accumulated)}.`}>
      {[0, 0.5, 1].map((fraction) => <g key={fraction}><line x1={chart.x} x2={chart.x + chart.width} y1={chart.y + chart.height * fraction} y2={chart.y + chart.height * fraction} stroke="#e7ebe6" strokeDasharray="3 5" /><text x={chart.x - 12} y={chart.y + chart.height * fraction + 4} textAnchor="end">${Math.round(chartMax * (1 - fraction) / 100)}</text></g>)}
      {series.map((entry, index) => {
        const height = entry.value / chartMax * chart.height;
        return <rect key={entry.date} x={chart.x + step * index + (step - barWidth) / 2} y={chart.y + chart.height - Math.max(2, height)} width={barWidth} height={Math.max(2, height)} rx="3" fill={index === series.length - 1 ? '#c5e5a3' : '#49665b'} opacity={entry.value ? 1 : 0.18}><title>{formatDate(entry.date)}: {formatMoney(entry.value)}{mode === 'cumulative' ? ' cumulative' : ''}</title></rect>;
      })}
      {[0, Math.floor((days - 1) / 3), Math.floor((days - 1) * 2 / 3), days - 1].map((index) => <text key={index} x={chart.x + step * (index + 0.5)} y="209" textAnchor="middle">{formatDate(series[index].date, { year: undefined })}</text>)}
    </svg>
    <table className="sr-only"><caption>{mode} revenue breakdown</caption><thead><tr><th>Date</th><th>Revenue</th></tr></thead><tbody>{series.map((entry) => <tr key={entry.date}><td>{formatDate(entry.date)}</td><td>{formatMoney(entry.value)}</td></tr>)}</tbody></table>
  </section>;
}
