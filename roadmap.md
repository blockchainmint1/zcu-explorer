# Explorer audit fixes

## Approved round-two follow-up

- [x] Add a production Worker smoke check to repository checks; validate pass/fail behavior with an isolated workerd probe.
- [x] Make the small logo portable without a Lovable-only request.
- [x] Remove unnecessary address redirects while preserving history pagination.
- [x] Remove richlist chart hydration mismatch and correct block-limit documentation.
- [x] Verify real flows and provide auditor handoff with commit; do not publish.
- [ ] First repository CI run must pass the complete built-Worker smoke check before release; sandbox automatic build does not expose generated Worker files.

- [x] Correct hosted-runtime request incompatibility and verify real-data reads; leave publishing pending external security review.

- [x] Check the same real-data, missing-data, and safe-lookup rules across every page, search, and compatibility path; record what was read or run.
- [x] Verify and adapt richlist, block transactions, account pagination, and transaction details to live API responses.
- [x] Preserve page layout and return not-found responses for invalid or missing lookups.
- [x] Correct cadence units, miner tags, theme hydration, and unsupported feed displays.
- [x] Restrict proxies to validated read endpoints; handle compatibility and QR failures safely.
- [x] Centralize API configuration and queries; refresh API, privacy, and README documentation.
- [x] Add response security headers and remove verified unused code/dependencies; review dependency advisories.
- [x] Format source, resolve lint findings, add regression tests and lint CI, verify real-data desktop/mobile flows.

Verification and deliberately retained limitations are recorded in `docs/audit-resolution.md`.
