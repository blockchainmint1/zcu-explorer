# Zero Chill Units Explorer

A web-based block explorer for **Zero Chill Units (ZCU)**, powered by the public API at [mempool.zerochill.com](https://mempool.zerochill.com).

Explore blocks, transactions, accounts, gas usage, and recent mining activity through a compact, data-focused interface with light and dark themes. The explorer uses ZCU's EVM-style account model; native balances are interpreted as wei with 18 decimal places.

- **Live explorer:** [explorer.zerochill.com](https://explorer.zerochill.com)
- **Zero Chill:** [zerochill.com](https://zerochill.com)
- **Ecosystem:** [Honest Money Ecosystem](https://honest.money)

## Features and availability

The interface uses real backend data. Availability depends on the upstream API and indexer; an unavailable feed is not a zero balance, zero price, or empty network.

| Area | What is included | Availability notes |
| --- | --- | --- |
| Search | Block numbers, `0x` block/transaction hashes, and account addresses | Resolves against the ZCU backend |
| Blocks | Latest blocks and individual block details | Miner, timestamps, gas, difficulty, roots, and transactions where exposed |
| Transactions | Transaction details and block status | Fields depend on the transaction feed |
| Accounts | Balance, nonce, account/contract classification, code size, and QR codes | Transaction history depends on indexing support |
| Mempool | Pending/queued activity and gas-price buckets | Shows an availability state when the feed is unavailable |
| Network | Recent block cadence, gas usage, difficulty, and miner distribution | Miner statistics describe sampled blocks, not the full peer network; no fabricated node map |
| Richlist | Top-500 address view, pagination in groups of 100, and supply distribution | Requires the richlist indexer; distribution requires authoritative supply data |
| Markets | Dedicated DEX-market page | Not connected yet; a DEX endpoint and ZCU pair/pool identifier are required |
| Movement | Dedicated large-transfer page | Not active yet; requires indexed transfer history |
| Address directory | Curated label directory and account lookup | Currently has no labels; automated ownership verification is not connected |
| API | ZCU endpoint documentation and selected compatibility routes | Legacy URLs do not imply legacy response formats or full method support |

## Getting started

### Requirements

- [Bun](https://bun.sh/docs/installation) for package installation and scripts.
- A current Node.js LTS release (Node.js 22 or newer recommended) for tooling compatibility.
- Network access to `https://mempool.zerochill.com`.

Clone this repository using its Git host's clone URL, then open a terminal in the repository folder and run:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by Vite. The committed `bun.lock` is the dependency lockfile; use Bun rather than generating a competing npm or Yarn lockfile.

### Configuration

The current explorer reads public ZCU endpoints. **No API key, RPC credentials, wallet connection, or database setup is required for those reads.**

The upstream host is configured in `src/lib/zcu-api.ts` and the API route handlers. If adapting the explorer to another deployment, update both the data client and proxy handlers together. There is currently no environment-variable override for the upstream URL.

Private credentials must remain outside the repository. Any future `VITE_*` environment variable is public browser configuration—not a place for secrets. Never commit wallet private keys, seed phrases, API tokens, or local credential files.

### Available commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run build:dev` | Build using development mode |
| `bun run preview` | Preview the built application locally |
| `bun run lint` | Run ESLint |
| `bun run format` | Format project files with Prettier; modifies files |

## Routes

| URL | Page |
| --- | --- |
| `/` | Overview and latest blocks |
| `/block/:hash` | Block details; accepts a hash or block number |
| `/tx/:txid` | Transaction details |
| `/address/:address` | Account details |
| `/mempool` | Pending activity |
| `/network` | Network observations |
| `/richlist` | Address rankings and distribution |
| `/movement` | Large-transfer availability |
| `/markets` | DEX-market connection status |
| `/claim` | Address directory and ownership-claim information |
| `/api` | API documentation |
| `/info` | Redirect to `/api` |
| `/privacy` | Privacy policy |
| `/terms` | Terms of use |

The footer also links to the [Honest Money manifesto](https://honest.money/manifesto).

## API access

Browser requests use same-origin `/api/v1/*` routes, which forward to the ZCU backend. Server-rendered reads use the upstream directly. The data client and v1 proxy reject non-JSON responses so an upstream HTML fallback is not mistaken for explorer data.

Examples using the live explorer:

```sh
# Recent blocks
curl --fail-with-body https://explorer.zerochill.com/api/v1/blocks

# Block number reported by the compatibility endpoint
curl --fail-with-body https://explorer.zerochill.com/api/getblockcount

# Recent ZCU summary
curl --fail-with-body https://explorer.zerochill.com/ext/getsummary
```

The ZCU client also consumes `/api/v1/block/{hash-or-number}`, `/api/v1/tx/{hash}`, `/api/v1/address/{address}`, `/api/v1/mempool`, and `/api/v1/richlist`.

### Compatibility boundaries

Selected older explorer URLs remain available, including `/api/getdifficulty`, `/api/getblockhash?index=…`, `/api/getblock?hash=…`, `/api/getrawtransaction?txid=…`, `/ext/getaddress/{address}`, `/ext/getbalance/{address}`, and `/ext/gettx/{hash}`. `/qr/{value}` returns an SVG QR code encoding the supplied value.

These are **ZCU adaptations, not a drop-in Bitcoin/Iquidus API**. For example, `getrawtransaction` returns the upstream ZCU transaction response, not Bitcoin raw transaction hex. Unsupported methods return structured errors where implemented, including HTTP `501` for capabilities without an exposed ZCU equivalent and `503` for the unconfigured DEX price feed. Upstream failures can also prevent otherwise supported calls from succeeding.

Use the [API documentation](https://explorer.zerochill.com/api) and inspect the relevant handler before depending on a compatibility response.

## Project structure

```text
src/
  assets/               Zero Chill visual assets
  components/           Shared explorer UI and design-system controls
  hooks/                Shared React hooks
  lib/                  ZCU API types, formatting, labels, and utilities
  routes/               File-based pages and API handlers
  router.tsx            TanStack Router setup
  server.ts             Server entry and SSR error handling
  start.ts              TanStack Start configuration
  styles.css            Theme tokens and global styles
public/                 Static public assets
vite.config.ts          Build and development configuration
```

Built with React 19, TypeScript, TanStack Start/Router, TanStack Query, Vite, Tailwind CSS v4, Radix UI, and Recharts. Routing is file-based; `src/routeTree.gen.ts` is generated and should not be edited manually.

## Deployment

The application includes server-side rendering and API handlers; it is **not a static-only site**. The existing build configuration targets Cloudflare by default through the Lovable TanStack configuration package. Deploy with Lovable publishing or a compatible server deployment configured for that target; copying static assets alone will not provide the API routes.

This project was built with [Lovable](https://lovable.dev). Saving code to the repository and publishing the live site are separate actions.

## Contributing and responsible reporting

- Keep changes focused and explain the problem, solution, and verification in your pull request.
- Preserve ZCU branding, account-based data models, and explicit unavailable states.
- Do not introduce invented balances, market prices, supply figures, transfers, or peer statistics.
- For public bug reports, include the affected page, reproduction steps, and sanitized errors. Never include credentials or wallet recovery material.
- Report security issues privately through the repository host's private vulnerability reporting feature if enabled; do not disclose sensitive exploit details in a public issue.

## License and public-release notes

No project license file is currently included. Making the repository public does **not** automatically grant permission to reuse, modify, or redistribute the code or Zero Chill brand assets. Maintainers should choose an appropriate license before describing the project as open source.

Before making the repository public, review tracked files **and Git history** for credentials, private documents, and material that should not be published. Updating this README is not a security audit or a review of historical commits. If a secret was ever committed, revoke or rotate it; deleting the current file does not remove it from history.
