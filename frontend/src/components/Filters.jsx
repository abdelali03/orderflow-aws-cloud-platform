import { Icon } from './Icon.jsx';

export function SearchField({ value, onChange, placeholder, label = 'Search orders' }) {
  return <div className="search-field"><Icon name="search" size={18} /><input type="search" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />{value && <button className="icon-button" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => onChange('')}><Icon name="close" size={14} /></button>}</div>;
}

export function SelectField({ value, onChange, label, children, icon }) {
  return <label className={`select-field ${icon ? 'with-icon' : ''}`}><span className="sr-only">{label}</span>{icon && <Icon name={icon} size={16} />}<select value={value} onChange={(event) => onChange(event.target.value)}>{children}</select><Icon name="down" size={14} /></label>;
}
