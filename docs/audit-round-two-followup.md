# ZCU explorer — approved round-two audit follow-up

Date: November 29, 2026. Not published.

## Summary for the auditor

The independently verified outage correction is already committed as `8302d36948836615f7c9cf458abc14a268c1dbf3`. This follow-up addresses N1–N4 and the release-check recommendation. N5's six shared UI-kit warnings and documented build-tool pins are unchanged; there is no justification for broad dependency or UI-kit refactoring during this incident.

## User-facing rules and coverage

| Rule                                                                         | Every affected place inspected                                                                                                                                                                                                        | Outcome                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand marks must render in clones as well as Lovable                         | Logo/LogoMark, shared header and footer, original asset manifest                                                                                                                                                                      | The 4,208-byte WebP is embedded as a data URL in a TypeScript source module. This achieves portable builds without a binary-storage exception. Original CDN asset retained so earlier deployments remain intact. Both marks render in browser checks.                            |
| Account links must open directly while explicit history pages stay shareable | Homepage miner links, block miner links, network miner links, richlist rows, transaction sender/recipient/created-contract/log links, shared transaction tables, HashLink, search, directory lookup, address route and shared queries | Links already point to the bare address route. The leaf search schema now omits page when absent; loader/query dependencies and component default to one. Explicit page two still reads the second history page. Direct HTTP response changed from 307 to 200.                   |
| The chart must hydrate with matching identifiers                             | Richlist distribution and Recharts identifier generation                                                                                                                                                                              | One chart exists; a stable chart ID replaces the generated counter. Actual mismatch reproduced before the change; no console errors afterward on desktop and phone, including navigation away and back. No balance/distribution formulas changed.                                |
| Documentation must match actual upstream results                             | API Blocks entry and base-URL note, README API section, config validator and client blocks query                                                                                                                                      | Requested limits 5, 50 and 100 each returned 15 blocks. Docs now say that; existing accepted query bounds are retained for compatibility. Richlist limits remain supported.                                                                                                      |
| Release checks must execute the hosted runtime, not just compile             | Package scripts, repository CI workflow, installed Nitro config generation, Wrangler CLI                                                                                                                                              | CI builds the Cloudflare target then starts its generated Worker config locally and checks homepage, blocks, mempool, legacy block count and summary. Missing config, failed startup, non-200 or invalid/empty responses fail. No deployments, credentials or production writes. |

No database functions or scheduled server jobs exist for these features. Browser refreshes use the same shared data functions. No balances, permissions, secrets, settled records, external host settings or example data were changed.

## Verification performed

- 18 regression tests passed, including bare account URLs, explicit page validation, redirect rejection and Worker-compatible fetch options.
- ESLint: zero errors, six pre-existing shared UI-kit warnings.
- Dependency audit: no vulnerabilities across 607 packages, including the added Wrangler development dependency.
- Automatic preview build: latest entry reports `build OK`.
- Playwright at 1366 × 900 and 390 × 844: logos loaded, stable chart clip ID, no richlist overflow, no browser console/page errors, richlist page two starts at rank 101, bare richlist account link returns HTTP 200, account page two shows different real transactions and survives reload, address search and directory lookup do not add query parameters.
- Screenshots inspected: desktop/phone richlist and phone account page; logo, chart and wrapped account address render correctly.
- Isolated Wrangler/workerd probe importing the actual shared HTTP module: real blocks/mempool and compatibility read checks passed. A deliberate HTTP 502 probe failed as expected. Missing production build failed as expected.
- Content-page metadata inspected; existing unique ZCU titles/descriptions/social metadata retained.

## Important release limitation

**The complete application production Worker has not been executed in this sandbox.** The platform's automatic build reports success but does not leave its generated Worker/configuration files accessible here; manually duplicating the application build is prohibited in this environment. The workerd check above used an isolated HTTP-module probe, not the complete SSR application.

The committed CI step is configured to execute the complete generated Worker after the repository's production build. Its first successful run is still required before publishing. It intentionally depends on live upstream availability; an upstream outage fails the release gate rather than producing a false success. Auditors can run `bun install --frozen-lockfile`, `NITRO_PRESET=cloudflare-module bun run build`, and `bun run smoke:worker` in a clean clone, then verify browser hydration there.

The small logo uses an inline source representation instead of the auditor's literal binary-file suggestion; image bytes and appearance are unchanged. The stable chart ID follows the auditor's preferred first option rather than suppressing SSR for the whole chart. Address pagination follows the same bounds and query keys as before.

External security review and explicit publishing approval remain required. This handoff is an implementation review, not independent audit clearance for these new changes.
