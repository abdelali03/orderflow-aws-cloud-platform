# Phase 1 architecture

## Scope

OrderFlow is a React application built with Vite. It needs a static file host in production and nothing else. The future infrastructure directory intentionally contains no provisioning code.

## Data flow and responsibilities

1. `src/data/mockData.js` defines a fixed, fictional store snapshot. Each order contains customer and address data, line item price snapshots, shipping and totals. Monetary values are integer cents.
2. `src/api/client.js` exposes asynchronous `listOrders`, `listProducts`, and `getOrder` methods. It returns independent copies, supports `AbortSignal`, adds a short deterministic delay, and can simulate a recoverable failure.
3. `useWorkspace` loads orders and products through that adapter, cancels obsolete loads, and exposes loading/error/retry state. `App` selects the page and keeps order filter state across detail navigation.
4. `src/lib/orders.js` contains pure search, filter, statistics and aggregation functions. UI components do not keep a second set of dashboard totals.
5. Shared components render layout, controls, badges, tables, SVG illustrations and states. Pages compose them. Styling is ordinary responsive CSS without a component framework.

The current workspace loads the small mock dataset once per refresh and filters it locally. `getOrder` is also available as a contract for a later independently loaded detail page; Phase 1 details reuse the workspace data.

## Navigation

The small hash route parser supports four views plus a not-found state. The browser handles history and back/forward navigation. Order IDs are validated by the route parser and missing IDs get a friendly view. Unknown routes do not become silent blank screens.

Hash routes keep object storage hosting simple: `https://distribution.example/#/orders/OF-1048` requests `/`, with the fragment interpreted by React. The CloudFront default root object will be `index.html`. Using path routes in a later phase would require an explicit rewrite strategy.

## Future Spring Boot integration

Replace the internals of `src/api/client.js` with `fetch` requests while preserving the returned order/product shapes and cancellation behavior. Keep backend DTO mapping at that boundary, rather than changing every component. Establish the real API contract before introducing a URL configuration; no unused environment variables or HTTP endpoints are shipped now.

For larger datasets, move searching, filtering, pagination and aggregate computation to backend endpoints. Return a consistent server-side snapshot so totals, charts and rows agree. Replace the demo's fixed reference date with backend timestamps and add API validation/error mapping.

## Future authentication

Add session state above the workspace and keep API authorization handling in the client module. Select the identity provider and session/token strategy with the backend architecture. Authorization must be enforced by that backend. Do not treat navigation visibility or the current demo profile as a security boundary. The displayed administrator is a static label with no session or privileges.

No speculative authentication implementation, token storage, credentials, AWS SDK or service configuration is included. Any future Vite environment variable is browser-visible build configuration and must never hold a secret.

## Deliberate limits

- Read-only data keeps Phase 1 centered on static hosting and cloud foundations.
- No global state library, chart library, UI kit, router dependency, backend, or database.
- No external asset requests; product art and icons are local SVG components.
- Currency is USD, dates are UTC, and all date ranges use the fixed demo snapshot.
- Vite 6.4.6 supports the workspace's Node 22.2 runtime. Reassess the toolchain when upgrading Node; dependencies are locked for reproducibility.

See [Vite's production build documentation](https://vite.dev/guide/build) for the static build model and [React's client root documentation](https://react.dev/reference/react-dom/client/createRoot) for the browser entry point.
