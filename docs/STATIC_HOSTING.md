# Static S3 + CloudFront hosting plan

This is a plan for a later learning phase. No resources, policies, credentials, deployment scripts or AWS changes are created by this repository.

## Origin and delivery

- Create a private S3 bucket with Block Public Access enabled and bucket-owner-enforced object ownership.
- Use the bucket's **regional REST endpoint** as the CloudFront origin. Leave S3 website hosting disabled.
- Configure CloudFront Origin Access Control (OAC) with signed requests and a read-only bucket policy restricted to that distribution. Keep direct anonymous S3 reads blocked.
- Set CloudFront's default root object to `index.html`; redirect viewer HTTP to HTTPS.
- Deploy at the distribution root: Vite's `base` is `/`. Preserve object paths from `dist/` when uploading.
- The browser's hash navigation needs no CloudFront Function, Lambda@Edge, or 403/404-to-200 SPA fallback. Missing assets should remain errors.

AWS documents the REST origin, signed OAC requests, and distribution-scoped bucket policy in [Restrict access to an Amazon S3 origin](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html).

## Build artifact

From `frontend/`, run `npm ci`, `npm test`, and `npm run build`. Upload **the contents** of `frontend/dist/` to the bucket root, rather than nesting the `dist` folder. Expected objects:

```text
index.html
favicon.svg
assets/index-<content-hash>.js
assets/index-<content-hash>.css
```

Vite generates the content hashes. A content change produces a new asset URL. There are no server bundles or runtime dependencies to install in S3. Serve HTML as `text/html`, JavaScript as `application/javascript` (or `text/javascript`), CSS as `text/css`, and SVG as `image/svg+xml`. Enable CloudFront automatic compression for suitable content types.

## Recommended cache settings

Set these as S3 object response metadata during deployment; they are not configured by Vite:

| Object | Recommended Cache-Control | CloudFront behavior |
| --- | --- | --- |
| `index.html`, including default-root requests | `public, max-age=0, must-revalidate` | Minimum TTL **0**, default TTL **0**; revalidate the entry document |
| `assets/*` with content hashes | `public, max-age=31536000, immutable` | Long-lived caching; maximum TTL at least 31536000 seconds |
| `favicon.svg` and future files without hashes | `public, max-age=3600` | Short caching; invalidate or version when updated |

Use a default cache behavior with minimum TTL 0 and default TTL 0, and a separate `assets/*` behavior for immutable assets. Do not put mutable public files under the immutable assets behavior. Queries and cookies are not used to vary static content, so exclude them from the cache key and origin forwarding unless a future requirement changes this.

A nonzero minimum TTL overrides revalidation-oriented origin headers. See AWS's [cache policy TTL rules](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cache-key-understand-cache-policy.html) and [cache expiration guide](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html).

## Publishing and rollback

1. Build and test locally. Retain the complete versioned artifact for rollback.
2. Upload the new hashed assets first, then other supporting files, applying their cache metadata.
3. Upload `index.html` last, with its revalidation metadata. This prevents a new document from referencing assets that have not arrived.
4. If immediate propagation is needed, invalidate both `/` and `/index.html`. Hashed assets normally need no invalidation. Invalidate `/favicon.svg` when appropriate.
5. Keep previous hashed assets for a retention period so open browser tabs and rollbacks continue to work. Do not blindly delete old assets during a routine deployment.

Rollback by restoring a previous entry document and its supporting files while retaining the referenced asset hashes.

## Later deployment verification

- The distribution root and `/#/orders/OF-1048` both load and refresh successfully.
- The browser uses HTTPS and downloads all assets from the distribution.
- Direct anonymous bucket/object access fails.
- `index.html`, JavaScript, CSS and favicon responses have the expected content types and cache headers.
- Hashed assets are cached; entry documents revalidate. A new deployment references new hashes.
- Missing asset URLs return an error rather than HTML.
- No source tree, environment files, credentials or `node_modules` are uploaded.

Private S3 origin access and application sign-in are separate concerns. OAC protects the origin; it does not create user accounts or restrict who can open the public CloudFront application.
