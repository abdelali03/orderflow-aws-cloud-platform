# OrderFlow

A small order management dashboard built as the frontend foundation of an AWS cloud engineering portfolio. Phase 1 runs entirely in the browser, using fictional data. No API server, database, authentication, or AWS account is needed to run it.

## Run locally

Prerequisites: Node.js 22+ and npm. A current supported Node LTS is recommended. The app was built and tested with Node 22.2.0 and npm 10.7.0; Vite 6 is used for compatibility with that runtime.

From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://127.0.0.1:5173`. To install after intentionally changing dependencies, use `npm install` and commit the updated lockfile. If PowerShell blocks the `npm.ps1` launcher, use `npm.cmd` in place of `npm`.

```sh
# Run the lightweight automated tests
npm test

# Create the production files
npm run build

# Serve that build locally for review
npm run preview
```

`npm run preview` requires a build first and normally serves `http://127.0.0.1:4173`. It is a local review tool, not a production server.

## What is included

- Overview with date-filtered order statistics, daily/cumulative revenue, status breakdown, recent orders, and top products.
- Orders with case-insensitive search by ID, customer, email, or product; five status filters; date filters; and pagination.
- Order detail pages with line items, totals, customer/shipping information, illustrative payment information, and fulfillment progress.
- A searchable product catalog with category and inventory filters and locally drawn product illustrations.
- Responsive navigation, keyboard focus styles, a skip link, accessible labels, screen-reader chart data, and reduced-motion support.
- Loading skeletons, empty search results, recoverable loading failures, missing routes/orders, and a render error boundary.

All 24 orders and 8 products are fictional. The data snapshot is fixed at **November 26, 2026**, and date filters are relative to that snapshot. Money uses integer US cents; display currency is USD and times are UTC. Revenue includes processing, shipped, and delivered orders, including shipping. Pending and cancelled orders are excluded. Top product rankings exclude shipping.

## Repository structure

```text
orderflow-aws-cloud-platform/
├── frontend/
│   ├── public/                 # Favicon
│   ├── src/
│   │   ├── api/                # Async mock API adapter
│   │   ├── components/         # Shared UI and layout
│   │   ├── data/               # Mock orders and products
│   │   ├── hooks/              # Workspace loading and hash navigation
│   │   ├── lib/                # Search, statistics, formatting and routes
│   │   ├── pages/              # Overview, orders, details and catalog
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── tests/                  # Node's built-in test runner
│   ├── package-lock.json
│   └── vite.config.js
├── infrastructure/             # Reserved for future Terraform
├── docs/
│   ├── ARCHITECTURE.md
│   ├── STATIC_HOSTING.md
│   └── VERIFICATION.md
├── README.md
├── LEARNING_PROGRESS.md
└── .gitignore
```

The generated `frontend/dist/` and `node_modules/` directories are ignored by Git.

## Architecture and hosting

React and Vite produce a **fully static** `frontend/dist/` directory. There is no production Node server, SSR, runtime API, remote font, or third-party image service. Only React and React DOM are runtime dependencies. Charts, icons and product illustrations use SVG/CSS, and tests use Node's built-in runner.

Navigation uses `#/dashboard`, `#/orders`, `#/orders/OF-1048`, and `#/products`. Hash fragments stay in the browser, so refreshes and copied detail links request the same root document. No routing library or CloudFront SPA error rewrite is needed. The default Vite base assumes hosting at the distribution root.

The future production path is **browser → CloudFront → private S3 REST origin with OAC**. Upload the contents of `frontend/dist/`, preserving the `assets/` directory. Do not use the S3 website endpoint. Cache policy details, publish order and verification steps are in [the static hosting guide](docs/STATIC_HOSTING.md); integration boundaries are described in [the architecture notes](docs/ARCHITECTURE.md).

No AWS resources have been created and no deployment is included in this phase.

## Verification and limitations

The 21 automated tests cover search, combined filters, date boundaries, statistics, chart consistency, mock data integrity, routing, mock API isolation, errors, and cancellation. The production build and development server HTTP response were verified. Browser automation was unavailable, so visual and interactive browser checks remain manual. See [the verification checklist](docs/VERIFICATION.md).

Orders and inventory are read-only; there are no real payments, shipments, customer records, persistent changes, sign-in, or permission checks. The static demo is not an access-controlled application. A private origin bucket restricts direct S3 access; application authentication is a separate future concern.

To view the recoverable failure state locally, open `http://127.0.0.1:5173/?demoError=1#/dashboard` and select **Try again**. The next attempt loads normally. This flag simulates a local adapter failure and makes no network request. Use the refresh icon to observe the normal loading state.
