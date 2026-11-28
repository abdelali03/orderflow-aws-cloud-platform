import { useState } from 'react';
import { PageHeading } from '../components/PageHeading.jsx';
import { ProductArt } from '../components/ProductArt.jsx';
import { SearchField, SelectField } from '../components/Filters.jsx';
import { EmptyState } from '../components/States.jsx';
import { formatMoney } from '../lib/format.js';

export function Products({ products }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [stock, setStock] = useState('all');
  const categories = [...new Set(products.map((product) => product.category))];
  const query = search.trim().toLowerCase();
  const filtered = products.filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(query) && (category === 'All' || product.category === category) && (stock === 'all' || (stock === 'in' ? product.stock > 0 : product.stock === 0)));
  const reset = () => { setSearch(''); setCategory('All'); setStock('all'); };

  return <><PageHeading eyebrow="GOOD THINGS, WELL ORGANIZED" title="Product catalog" description="A thoughtfully curated collection. All in one place."><span className="subtle-tag">{products.length} products · {categories.length} categories</span></PageHeading>
    <div className="card catalog-toolbar"><SearchField value={search} onChange={setSearch} placeholder="Search products or SKU…" label="Search products" /><SelectField value={category} onChange={setCategory} label="Product category"><option value="All">All categories</option>{categories.map((entry) => <option key={entry}>{entry}</option>)}</SelectField><SelectField value={stock} onChange={setStock} label="Product stock"><option value="all">All inventory</option><option value="in">In stock</option><option value="out">Out of stock</option></SelectField>{(search || category !== 'All' || stock !== 'all') && <button className="text-link" onClick={reset}>Clear filters</button>}</div>
    <div className="catalog-count" role="status" aria-live="polite">Showing {filtered.length} of {products.length} products</div>
    {filtered.length ? <div className="product-grid">{filtered.map((product) => <article className="card product-card" key={product.id}><div className="product-visual"><ProductArt product={product} /><span className="product-category">{product.category}</span></div><div className="product-info"><span className="product-sku">{product.sku}</span><h2>{product.name}</h2><p>{product.description}</p><div className="product-meta"><strong>{formatMoney(product.price)}</strong><span className={`stock-label ${product.stock === 0 ? 'out' : product.stock < 10 ? 'low' : ''}`}><span />{product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}</span></div></div></article>)}</div> : <div className="card"><EmptyState title="No products found" message="Try another search or change your inventory filters." onReset={reset} icon="box" /></div>}
    <p className="catalog-note">A sample catalog for the OrderFlow demo. Inventory and prices are illustrative.</p>
  </>;
}
