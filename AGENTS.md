# Architecture rules

- Keep the public backend host and input validators in `src/lib/zcu-config.ts`; client reads, proxies, and documentation must use the same source to avoid drift.
- Keep reusable query options and normalized explorer models in `src/lib/zcu-api.ts`; pages must use the same query keys and refresh settings.
- Public compatibility routes are read-only adapters to allowlisted ZCU endpoints, not arbitrary upstream relays; preserve existing URLs without inventing unsupported results.
- Resource loaders translate upstream 400/404 failures into leaf not-found boundaries; all data-loading pages own retry/error boundaries so the shared shell remains visible.
- Put pure regression tests under `tests/` and run them with Bun; this keeps test-only runtime types outside the application's source graph.
- Apply baseline response-security headers in the SSR entry without blocking hydration or preview embedding; proxy handlers validate paths and responses before returning public data.
- Public upstream fetches use manual redirects and reject every 3xx response; Workers reject redirect:error, and following redirects would bypass the fixed upstream boundary.
- Repository CI executes the built Worker with Wrangler locally and verifies public reads; a successful build alone cannot catch Worker-only runtime failures.
- Bare address URLs omit the page parameter and default to page one in shared query dependencies; explicit history pages remain URL-addressable without mandatory redirects.
- Give SSR-rendered charts stable identifiers so server and client markup agree.
- Embed the small brand mark in a source module for portable builds, retaining its asset pointer for provenance and older deployments; clones must not rely on Lovable-only image serving.
- Keep the existing reusable UI kit as design-system building blocks; remove unused explorer/template code rather than deleting shared controls just because a current screen does not use them.
- Use reviewed dependency overrides for patched build tools when compatible range updates cannot resolve an advisory; regression tests and the preview build must stay green.
