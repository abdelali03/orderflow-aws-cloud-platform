// All people, addresses and transactions are fictional. Money is stored in cents.
export const snapshotDate = '2026-11-26T18:00:00Z';

export const products = [
  { id: 'prd-01', name: 'Studio headphones', sku: 'OF-AUD-001', category: 'Audio', price: 12900, stock: 42, art: 'headphones', color: 'sage', description: 'Wireless over-ear headphones with a soft finish and all-day comfort.' },
  { id: 'prd-02', name: 'Mechanical keyboard', sku: 'OF-WRK-002', category: 'Workspace', price: 14900, stock: 18, art: 'keyboard', color: 'sand', description: 'A compact mechanical keyboard with tactile switches and a considered layout.' },
  { id: 'prd-03', name: 'Arc desk lamp', sku: 'OF-LGT-003', category: 'Lighting', price: 8900, stock: 8, art: 'lamp', color: 'lavender', description: 'A dimmable task light that brings a little warmth to your workspace.' },
  { id: 'prd-04', name: 'Everyday backpack', sku: 'OF-ACC-004', category: 'Accessories', price: 7900, stock: 31, art: 'backpack', color: 'clay', description: 'A lightweight everyday bag with a padded laptop pocket and room for the essentials.' },
  { id: 'prd-05', name: 'Wireless mouse', sku: 'OF-WRK-005', category: 'Workspace', price: 4900, stock: 56, art: 'mouse', color: 'lavender', description: 'A quiet, ergonomic mouse for focused work, with a rechargeable battery.' },
  { id: 'prd-06', name: 'Ceramic travel cup', sku: 'OF-ACC-006', category: 'Accessories', price: 2900, stock: 64, art: 'cup', color: 'sand', description: 'Your daily coffee companion, with a ceramic lining and a spill-resistant lid.' },
  { id: 'prd-07', name: 'Portable speaker', sku: 'OF-AUD-007', category: 'Audio', price: 6900, stock: 0, art: 'speaker', color: 'sage', description: 'Room-filling sound in a portable form, designed to go where you go.' },
  { id: 'prd-08', name: 'Desk organizer', sku: 'OF-WRK-008', category: 'Workspace', price: 3900, stock: 23, art: 'organizer', color: 'clay', description: 'A home for your small essentials, made with a warm, matte finish.' },
];

const customers = [
  ['Olivia Martin', 'Austin', 'TX'], ['Jackson Lee', 'Portland', 'OR'],
  ['Sophia Brown', 'Seattle', 'WA'], ['Noah Williams', 'Denver', 'CO'],
  ['Emma Davis', 'Boston', 'MA'], ['Liam Wilson', 'Chicago', 'IL'],
  ['Isabella Garcia', 'San Diego', 'CA'], ['Ethan Miller', 'Brooklyn', 'NY'],
  ['Ava Robinson', 'Nashville', 'TN'], ['Lucas Taylor', 'Atlanta', 'GA'],
  ['Mia Anderson', 'Minneapolis', 'MN'], ['James Thomas', 'Raleigh', 'NC'],
];

const seeds = [
  [0, 'Pending', 0, 1], [0, 'Processing', 1, 1], [1, 'Shipped', 3, 2],
  [1, 'Delivered', 2, 1], [2, 'Pending', 4, 1], [2, 'Processing', 5, 3],
  [3, 'Delivered', 0, 1], [4, 'Cancelled', 6, 1], [5, 'Shipped', 7, 2],
  [6, 'Delivered', 1, 1], [7, 'Processing', 2, 2], [8, 'Delivered', 3, 1],
  [9, 'Delivered', 4, 2], [10, 'Shipped', 5, 2], [11, 'Cancelled', 7, 1],
  [12, 'Delivered', 6, 1], [14, 'Delivered', 0, 2], [16, 'Delivered', 1, 1],
  [18, 'Delivered', 2, 1], [20, 'Delivered', 3, 2], [23, 'Delivered', 4, 1],
  [26, 'Delivered', 5, 2], [31, 'Delivered', 6, 1], [35, 'Delivered', 7, 3],
];

export const orders = seeds.map(([daysAgo, status, productIndex, quantity], index) => {
  const [name, city, region] = customers[index % customers.length];
  const date = new Date(snapshotDate);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(15 - (index % 8), 32 - index, 0, 0);
  const selected = [products[productIndex]];
  if (index % 4 === 0) selected.push(products[(productIndex + 3) % products.length]);
  const items = selected.map((product, itemIndex) => ({
    productId: product.id, name: product.name, sku: product.sku,
    unitPrice: product.price, quantity: itemIndex === 0 ? quantity : 1,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shipping = subtotal >= 15000 ? 0 : 800;
  return {
    id: `OF-${1048 - index}`, createdAt: date.toISOString(), status,
    customer: { name, email: `${name.toLowerCase().replaceAll(' ', '.')}@example.com`, address: { line1: `${120 + index} Example Avenue`, city, region, postalCode: `${10001 + index}`, country: 'United States' } },
    items, subtotal, shipping, total: subtotal + shipping,
    paymentMethod: 'Visa •••• 4242',
    paymentStatus: status === 'Pending' ? 'Awaiting payment' : status === 'Cancelled' ? 'Refunded' : 'Paid',
    channel: index % 5 === 0 ? 'Mobile' : 'Online store',
  };
});
