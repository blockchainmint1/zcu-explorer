## TEXITcoin Block Explorer

A clean, fast block explorer for TXC. No backend needed — the public API at `https://mempool.texitcoin.org` is CORS-friendly and key-free, so the browser calls it directly via TanStack Query.

### Pages (TanStack Router routes)

- `/` — Home
  - Network stats row: block height, hashrate (3d), difficulty + retarget progress, recommended fees, avg block time
  - Latest 10 blocks table (height, age, txs, size, hash → link to block)
  - Search bar (height / block hash / txid / address — routes based on input shape)
- `/block/$hash` — Block detail (header info, timestamp, miner pool if available, list of txids with pagination)
- `/tx/$txid` — Transaction detail (inputs, outputs, fee, size, confirmations, status)
- `/address/$address` — Address summary (balance, tx count, chain stats) + recent transactions

### Data layer

- `src/lib/txc-api.ts` — typed fetch helpers for the endpoints we need:
  - `GET /api/blocks`, `/api/blocks/:startHeight`
  - `GET /api/block/:hash`, `/api/block/:hash/txids`, `/api/block-height/:height`
  - `GET /api/tx/:txid`
  - `GET /api/address/:address`, `/api/address/:address/txs`
  - `GET /api/v1/fees/recommended`
  - `GET /api/v1/mining/hashrate/3d`
  - `GET /api/v1/difficulty-adjustment`
- TanStack Query `queryOptions` factories per endpoint; loaders use `ensureQueryData`, components use `useSuspenseQuery`. Home stats auto-refetch every ~30s.

### Design direction

Texas-flavored builder aesthetic to match texitcoin.org: dark background, mono numerals for hashes/heights, single warm accent (Texas red/orange) on a near-black canvas. Compact, data-dense tables; sharp corners; small caps section labels. I'll add design tokens to `src/styles.css` and keep everything semantic (no raw hex in components).

### Out of scope (for this pass)

- Mempool live view (you said that's the other project)
- Broadcasting transactions
- Charts beyond a small hashrate sparkline
- Omni/L2 tokens, IPFS

### Technical notes

- Pure client-side fetching — no server functions, no Lovable Cloud needed.
- Per-route `head()` meta (title + description) for each page.
- Search input parses: 64-hex → tx or block hash (try block first, fall back to tx); all-digits → height lookup; otherwise → address.

Want me to also add a small hashrate sparkline on the home page, or keep it to plain stat tiles for v1?
