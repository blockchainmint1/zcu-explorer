# ZCU feed incident review — November 29, 2026

## User-facing rule
When mempool.zerochill.com supplies valid public data, all explorer data pages and compatibility URLs must be able to read it in the hosted runtime as well as locally. Missing data must not be represented as a zero balance.

## Evidence and scope
- Direct upstream `/api/v1/blocks`: HTTP 200, 15 blocks, latest height 68485 at inspection.
- Published explorer `/api/v1/blocks`: HTTP 502, `The ZCU data source could not be reached.`
- Published request logs confirmed HTTP 500 on data pages and HTTP 502 on compatibility endpoints.
- Local explorer returned HTTP 200 before the change, demonstrating a hosted-runtime-specific difference.
- Shared `requestJson` used `redirect: "error"`. The documented Worker runtime accepts only `manual` or `follow`; the catch hid that failure as a reachability error. No original exception was recorded, so the exact deployed exception cannot be independently confirmed.

## Minimal correction
Use `redirect: "manual"` and reject all HTTP 3xx responses before parsing JSON. The app never follows a redirect to another host. Existing endpoint allowlists, timeouts, permissions and data are unchanged.

## All affected paths reviewed
| User-facing path | Read behavior / result |
| --- | --- |
| Homepage, latest blocks, pending metric and timed refresh | Shared blocks/mempool query options lead to corrected requestJson; real-data page tested |
| Block details and block transactions | Shared blockDetails leads to corrected requestJson; real block page and home-to-block click tested |
| Transaction details | Shared tx query leads to corrected requestJson; real transaction tested |
| Account details and indexed history pagination | Shared address query leads to corrected requestJson; real account tested |
| Richlist and its client-side pagination/chart | Shared richlist query leads to corrected requestJson; real account rankings tested |
| Network miner statistics | Shared blocks query leads to corrected requestJson; page tested |
| Mempool queue and gas buckets | Shared mempool query leads to corrected requestJson; page tested |
| `/api/v1/*` | proxyRead leads to corrected requestJson; blocks, richlist, block transactions and mempool tested |
| `/api/*` compatibility | upstreamData leads to corrected requestJson; getblockcount tested |
| `/ext/*` compatibility | upstreamData leads to corrected requestJson; getsummary and getbalance tested |
| Search and address-directory lookup | Navigate to the same resource pages, with no separate upstream request |
| Markets and movement | No connected data requests; existing explicit unavailable states remain |

No database functions or background indexer jobs exist for these reads. Scheduled browser refreshes use the same query functions.

## Verification
- 16 regression tests pass, including new Worker-compatible redirect and rejected-redirect tests.
- Preview build reports `build OK`.
- Seven real-data pages tested locally with HTTP 200 and no unavailable-data boundary.
- Homepage-to-block navigation completed; no browser page errors recorded.
- Four additional compatibility/API requests returned HTTP 200.
- Screenshot confirmed the selected real block rendered its actual values.

## Release gate / limitations
Not published. External security review is required before publishing. The deployed preview probe returned HTTP 401, so hosted verification of the changed code remains pending; local success does not prove the live site is repaired. After approved deployment, verify the homepage and `/api/v1/blocks`, `/api/v1/mempool`, `/api/getblockcount`, `/ext/getsummary`, and a real block/account/transaction on explorer.zerochill.com.

This review is not a third-party security audit. No secrets, settled records, data-source host or access rules changed.