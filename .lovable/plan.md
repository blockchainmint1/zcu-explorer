# Zero Chill Units Explorer Rebuild

## Goal

Convert the entire TEXITcoin explorer into the official-feeling Zero Chill Units (ZCU) explorer, powered by `https://mempool.zerochill.com`, while preserving the existing route set and removing every TXC-specific assumption.

## Product and visual direction

- Rebuild the interface in the selected **Sub-zero protocol terminal** direction.
- Follow the visual identity of `zerochill.com`: near-black/navy foundation, icy cyan signal color, sharp competitive typography, compact uppercase labels, crisp borders, and restrained live-state motion.
- Replace the TXC lone-star mark and wordmark with Zero Chill Units branding using the brand asset available from `zerochill.com` where suitable.
- Preserve light/dark theme support, with dark mode as the primary branded experience and an icy, high-contrast light counterpart.
- Keep the explorer data-dense and functional; do not turn it into a marketing landing page.

## Data architecture

- Replace the Bitcoin/Esplora data layer with typed ZCU EVM models:
  - Blocks: number, hash, parent hash, timestamp, miner, difficulty, gas used/limit, base fee, size, transaction count, state root, extra data.
  - Transactions: EVM hash, block, from/to, value, gas, gas price, input, nonce, and status when exposed.
  - Addresses: wei-denominated balance, nonce, contract status, code size, and history availability.
- Centralize the ZCU backend URL instead of repeating hosts across modules and proxy routes.
- Use same-origin explorer proxy routes where browser-safe normalization is useful; reject HTML fallback responses from unknown backend paths instead of treating HTTP 200 as valid API data.
- Rename TXC-specific modules, types, query keys, formatter names, and RPC configuration to ZCU equivalents.
- Format ZCU values from wei with 18 decimals unless the backend exposes a different native-decimal value.

## Routes and features

### Core explorer

- `/` — branded command-center homepage with chain search, live status, latest units/blocks, gas utilization, block cadence, miner activity, and recent protocol activity when transactions exist.
- `/block/$hash` — EVM block detail with miner, gas, base fee, difficulty, roots, extra data, and transaction list when available.
- `/tx/$txid` — EVM transaction detail with sender, recipient/contract creation, value, gas fields, calldata, block status, and clear unavailable-state handling.
- `/address/$address` — ZCU balance, nonce, account/contract classification, code size, and transaction history when the backend enables it.
- Search will recognize block numbers, `0x` block/transaction hashes, and `0x` addresses.

### Existing advanced pages retained

- `/mempool` — retain the route; show live pending/gas data when a backend endpoint exists, otherwise a branded “pending feed unavailable” state with backend status.
- `/network` — retain the route; show chain cadence, miner distribution from recent blocks, difficulty, and merge-mining/pool signals available from block data. Peer geography appears only when the backend/RPC exposes real peer data.
- `/richlist` — retain the full top-500 table, distribution chart, and pagination; connect to `/api/v1/richlist` and display indexer availability clearly while it is returning 503.
- `/movement` — retain the route and derive large ZCU transfers when transaction history becomes available; do not invent movements while the backend has no transaction feed.
- `/claim` — convert to a curated ZCU address/contract directory and claim workflow shell; remove all TXC addresses and labels.
- `/markets` — replace CoinMarketCap/CoinGecko with a DEX-backed adapter. Until the DEX endpoint/pair is supplied, keep the route and render a transparent connection-ready state rather than zero or fake prices.
- `/api` and compatibility routes — rewrite documentation for the ZCU API and preserve existing explorer-owned URLs where meaningful. Bitcoin-only legacy responses will be translated only when a truthful ZCU equivalent exists; incompatible calls return explicit structured errors instead of misleading data.
- `/privacy` and `/terms` — rewrite for Zero Chill Units, the new backend, DEX sourcing, and current data handling.

## Branding and content cleanup

- Remove all visible and metadata references to TEXITcoin, TXC, Texas mining, `texitcoin.org`, `api.mempool.texitcoin.org`, `explorer.texitcoin.org`, CoinMarketCap, and CoinGecko.
- Update every route’s title, description, Open Graph title/description, and Twitter metadata for ZCU.
- Update the footer with Zero Chill links and backend attribution while retaining the standard honest.money ecosystem, privacy, terms, and manifesto links required by workspace conventions.
- Replace TXC address labels, denomination text, wallet config filenames, movement thresholds, block-time assumptions, supply assumptions, retarget logic, and Bitcoin fee terminology.

## Technical details

- Keep TanStack Start routing and TanStack Query loader/query patterns.
- Split runtime helpers out of every `*.functions.ts` module so server-function files remain thin wrappers.
- Add defensive response validation because unsupported `mempool.zerochill.com` paths currently return the website HTML with status 200.
- Use only real backend values; unsupported cards and pages expose explicit availability states.
- Make the layout responsive and verify desktop plus mobile rendering, route navigation, search, block details, address details, richlist failure/recovery states, and API errors.

## External inputs still needed during implementation

- The DEX API endpoint and ZCU pair/contract identifier for market price, history, volume, and trading venues.
- Any private ZCU RPC credentials or backend secret names required for peer/mempool/transaction data not exposed by the public API.
- Known system, treasury, bridge, DEX, burn, and ecosystem addresses for the claim/address directory. The page can ship without claimed labels and populate as those are supplied.

## Acceptance checks

- No TEXITcoin/TXC branding or old hosts remain in runtime code or visible content.
- All existing public page routes still resolve.
- Homepage, block lookup, address lookup, and search use live ZCU data from `mempool.zerochill.com`.
- Unsupported API capabilities never display fabricated values or parse HTML as JSON.
- Dark and light themes are legible and match the selected Zero Chill visual system.
- Desktop and mobile screenshots show no overflow, overlap, blank primary panels, or hydration errors.
