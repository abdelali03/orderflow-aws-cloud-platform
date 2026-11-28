# Phase 1 verification

## Automated checks performed

- `npm install`: completed; npm reported zero dependency vulnerabilities at installation time.
- `npm test`: **21 tests passed** using Node's built-in runner.
- `npm run build`: passed and emitted static HTML, hashed JavaScript/CSS, and the favicon in `frontend/dist/`.
- `npm run dev -- --port 5173 --strictPort`: started successfully; `/` returned HTTP 200.
- `npm run preview -- --port 4173 --strictPort`: served the production HTML, hashed JavaScript, hashed CSS and favicon successfully with HTTP 200 and appropriate content types.
- Inspected `dist/index.html` and the output directory: exactly four static files, with valid content-hashed JS/CSS references and no server output.

Environment: Windows, Node 22.2.0, npm 10.7.0. The execution sandbox blocked Node child processes from resolving a parent directory; the tests and build passed when run through the approved local executor outside that sandbox. No application changes were needed for that environment restriction.

## Test coverage

`tests/orders.test.js` covers case-insensitive search by order/customer/email/product, combined filters, every status, no matches, inclusive UTC date boundaries, exclusion of future orders, newest-first ordering without mutation, all-time history, paid revenue rules, empty totals, chart/statistic consistency, product rankings, mock-data integrity, currency formatting and route parsing.

`tests/api.test.js` covers copied responses, detail lookup, missing orders, recoverable failures, pre-aborted requests and in-flight cancellation.

These tests exercise data and integration behavior. They do not render the React UI or replace browser interaction checks.

## Browser verification status

Automated visual/browser checks could not be completed. The dedicated browser connection was unavailable, and native Chrome access was stopped by the computer-use tool because it could not confidently determine the current URL. Browser automation was stopped at that point. No screenshots or mobile rendering checks were obtained.

## Manual review checklist

After `npm run dev`, check the following in a browser:

- Overview shows statistics, chart, status breakdown, five recent orders and top products. Change the date range and the daily/cumulative chart control.
- Orders: search `Olivia`, `OF-1048`, an email, or `headphones`; combine with status/date filters. Clear filters and move through the three pages.
- Search an unmatched value to see the empty state. Reset it with **Clear filters**.
- Open an order from either its ID or arrow, review its item totals and progress, then return. Order filters should still be selected.
- Open a cancelled order to review its cancellation/payment state.
- Catalog: search, select categories, and select out-of-stock inventory. Confirm the portable speaker is out of stock.
- Refresh a copied detail hash link; use browser back and forward. Try an unknown route and `#/orders/OF-9999`.
- Open `/?demoError=1#/dashboard`, confirm the error state, then select **Try again**. Use the header refresh button to review the loading skeleton.
- At desktop, tablet and 375px phone widths, confirm readable content and navigation. Tables should scroll within their card on narrow screens.
- Use only the keyboard to navigate. Test the skip link, filters, detail links, mobile menu, Escape to close it, and visible focus styles.
- Review the generated build with `npm run preview` and repeat a direct-link refresh.

The future cloud deployment has a separate [hosting verification checklist](STATIC_HOSTING.md).
