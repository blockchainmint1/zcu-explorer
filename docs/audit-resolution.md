# ZCU explorer audit resolution

Checked on November 29, 2026 against the current source, local running explorer, and live `mempool.zerochill.com` API. This is a repair verification, not a guarantee against every security issue.

## Rules checked throughout the app

1. Show the records the ZCU backend actually returns; unavailable data must not appear as a zero balance, empty queue, or invented supply figure.
2. Invalid or missing identifiers should produce a useful not-found page, not a server failure, with navigation still available.
3. Public API compatibility must not become an arbitrary upstream relay or silently invent legacy results.

## Coverage

Every listed source file was read. Browser checks used real public chain records, without demo data or sign-in. All 14 page URLs below were exercised at desktop and 390px phone widths in dark and light mode: 56 page checks, no horizontal page overflow or uncaught page errors, and the optimized logo rendered.

| Surface                    | Result                                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                        | Shared live queries; explicit unavailable pending feed instead of fabricated zero; cadence uses sec/min; honest.money pool recognized                  |
| `/block/$hash`             | Fetches actual `/txs` response (`txs`, not the audit's assumed `transactions`); missing transaction feed distinguished from an empty block; fees shown |
| `/tx/$txid`                | Success/Failed status, fee, timestamp, index, created-contract link when provided, and event logs                                                      |
| `/address/$address`        | Live history, directions/status/fees/block/time; page 2 reads different records and has a shareable URL                                                |
| `/richlist`                | Requests 500, displays the 185 returned accounts across two pages; shareBps mapped; distribution calculated from exact balances and indexed supply     |
| `/mempool`                 | Shared query and local feed boundary; zero-count histogram buckets no longer imply activity                                                            |
| `/network`                 | Shared blocks query, consistent cadence and pool detection; no invented peer geography                                                                 |
| `/movement`                | Corrected stale claim that account history is unavailable; complete chain-wide monitoring remains explicitly unconnected                               |
| `/markets`                 | Explicitly unconnected DEX feed; no fabricated price or false claim that an adapter is implemented                                                     |
| `/claim`                   | Empty curated registry retained; blank/invalid lookup disabled rather than navigating to the zero address; real address lookup exercised               |
| `/api`                     | Current live field names, query parameters, transaction endpoint, compatibility methods and limits documented                                          |
| `/info`                    | Redirect to API documentation verified                                                                                                                 |
| `/privacy`                 | Google Fonts disclosure added; local preference and public-chain query handling retained                                                               |
| `/terms`                   | Read and exercised; existing terms retained                                                                                                            |
| Header search              | Block-number, transaction-hash, and address searches exercised; transaction fallback only on 400/404; outages not called missing records               |
| Shared shell/footer/theme  | Static "online" claim removed; light-theme hydration suppression; storage-blocked theme toggle remains usable                                          |
| `/api/v1/$`                | Known endpoint allowlist, bounded query parameters, GET/OPTIONS, POST 405, traversal rejection, JSON validation, timeout and no upstream redirects     |
| `/api/$fn`                 | Supported methods exercised; identifiers validated; JSON verified; unsupported voting no longer fabricates an empty list                               |
| `/ext/$`                   | Supported reads exercised; invalid balances/requests are errors, not zero; unsupported legacy formats explicitly explained                             |
| `/qr/$hash`                | Real address QR returns SVG; oversized values return 400 instead of 500                                                                                |
| Server/start/error helpers | Read; response headers verified on the running app; detailed failures stay out of client error text                                                    |

No database, scheduled jobs, user accounts, role/permission system, or settled payment/message records exist in this project. No operational secrets or user settings were changed.

## Security and maintenance

- Framework fix was already applied in the preceding README turn; the unused example server function and its config helper were removed.
- Compatible audited tooling updates and reviewed esbuild/minimatch overrides applied; unused direct dependencies removed. `bun audit --json` returned `{}` (zero reported advisories).
- Existing Nitro target and release-age settings were not changed merely because the report mentioned them; no current advisory for those was returned.
- Source formatted; ESLint exits successfully with zero errors. Six existing UI-kit fast-refresh warnings remain non-blocking; reusable design-system components were retained rather than removed solely for being unused by current pages.
- Added 14 Bun regression tests covering normalization, supply grouping, impossible shares, transactions, miner tags, precise balances, fees, pagination, request bounds, traversal, invalid responses, and not-found mapping. All pass.
- Added repository CI for lint, regression tests, and production build. CI itself has not run on the remote repository yet; the local preview build reports `build OK`.
- Existing logo optimized from 177,236 bytes to 4,208 bytes, served through the asset flow; visual identity unchanged.
- Added baseline CSP (`object-src`, `base-uri`, `form-action`), nosniff, and referrer policy. This is not a strict script-nonce CSP; hydration and preview embedding remain functional.

## Intentionally unavailable, not audit blockers

DEX prices still need a verified endpoint and pair/pool identifier. Automated identity claims still need a verification service and curated labels. Complete chain-wide transfer monitoring and peer geography still need appropriate feeds. The explorer does not fabricate these capabilities.

The repository README is updated, but no license was selected and Git history was not audited for historical secrets. Changes are saved in the repository; publishing is separate.
