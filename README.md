# ICHA Crypto Scanner

ICHA Crypto Scanner is a Node.js spot-market comparison and paper-trading application. It scans 60 configured USDT spot pairs, compares public order books across supported exchanges, estimates fees and slippage, and presents opportunities for review. The dashboard includes customer accounts, exchange connection verification, paper-trading controls, trade history, and Bybit Testnet tooling.

## Current operating mode

- **Paper trading is the default development and validation path.** Paper results are simulations, not earnings and not a promise of future returns.
- **Cross-exchange automatic live arbitrage is not implemented.** The app does not automatically buy on one exchange and sell on another with real funds.
- Bybit mainnet order submission is separately gated by `LIVE_BYBIT_ORDER_SUBMISSION_ENABLED`. Keep it unset or set to `false`. The server rejects mainnet order-submission requests unless it is exactly `true` and the customer explicitly confirms the real-money order.
- Bybit Testnet is separate from mainnet. Use Testnet for API and order-flow testing.
- Never enable live order submission just to test the scanner. A displayed spread is not guaranteed profit; fees, slippage, latency, inventory, transfer costs, and fills can erase it.

## Features in this repository

- Public market-data adapters for Binance, Bybit, OKX, MEXC, and Bitget.
- Binance combined WebSocket depth stream plus exchange REST order-book data.
- 60 configured USDT spot symbols and all-pairs scanning endpoints.
- Fee-aware opportunity estimates and visible order-book depth checks.
- Owner paper account with persistent Supabase ledger, multi-coin portfolio state, mark-to-market P&L, risk checks, and five-minute automatic paper cycles.
- Customer email/password authentication through Supabase Auth.
- Per-customer paper accounts and scanner controls.
- Encrypted exchange credential storage (AES-256-GCM) and permission verification.
- Bybit Testnet order flow and a separately gated Bybit mainnet order interface.
- GitHub Actions syntax checks and Node test suite.

## Requirements

- Node.js 18 or newer.
- A Supabase project with the application's required tables and Auth enabled.
- A private owner control key.
- A 32-byte hexadecimal encryption key if customers will save exchange credentials.

## Local setup

```bash
npm install
cp .env.example .env
# Fill in the required values in .env; never commit .env.
npm start
```

Open http://localhost:3000.

Run checks:

```bash
node --check server.js
npm test
```

## Environment variables

| Variable | Required for | Notes |
|---|---|---|
| `PORT` | Hosting | Render supplies this automatically. |
| `SUPABASE_URL` | Accounts and persistent paper ledger | Project URL; keep server-side. |
| `SUPABASE_PUBLISHABLE_KEY` | Customer sign-in and token validation | Publishable/anon-compatible key; server uses it for Auth requests. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side database and account administration | Secret. Never expose it in browser code or commit it. |
| `ADMIN_API_KEY` | Owner paper controls | Use a long, random secret. Send only as the `x-admin-key` header. |
| `EXCHANGE_ENCRYPTION_KEY` | Saved exchange credentials | Exactly 64 hexadecimal characters (32 bytes). Keep a secure backup; losing it makes saved credentials unreadable. |
| `LIVE_BYBIT_ORDER_SUBMISSION_ENABLED` | Bybit mainnet order submission | Leave unset or `false`. Do not set `true` without a separate safety review and explicit authorization. |

Do not paste secrets into GitHub issues, source files, screenshots, or chat messages.

## Supabase tables

The server expects the existing project schema to include the application's tables, including:

- `paper_account_state`
- `customer_profiles`
- `customer_paper_accounts`
- `exchange_connections`
- `customer_subscriptions`
- `customer_crypto_payment_requests`
- `customer_testnet_orders`
- `customer_live_orders`
- `customer_live_arbitrage_settings`
- `customer_live_arbitrage_runs`

The repository contains the Bitget exchange-connection migration. Do not apply ad-hoc schema changes to production without reviewing the current schema, RLS policies, and a migration plan first. Keep RLS enabled on exposed customer tables. The backend uses the service-role key and must enforce ownership checks on every customer operation.

## Deploy on Render

Create or update a **Web Service** connected to `ichaglobal/cryptoscan`:

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`
- Region: Singapore (or a region chosen for the lowest reliable exchange-data latency)

Add the required secrets in Render's Environment settings. Do not put secret values in `render.yaml`. Keep `LIVE_BYBIT_ORDER_SUBMISSION_ENABLED` unset or `false`.

A free service may sleep when idle. This can interrupt continuous scanning and WebSocket freshness. Confirm the hosting plan and persistent service behaviour before relying on scheduled paper cycles.

## API overview

- `GET /api/health` — service mode, feature flags, scanner health, risk thresholds.
- `GET /api/pairs` — configured symbols.
- `GET /api/scan?symbol=BTCUSDT` — one-symbol comparison.
- `GET /api/scan-all` — configured multi-symbol scan.
- `GET /api/paper/state` — owner paper account snapshot (owner key required).
- `GET /api/paper/auto/state` — owner automatic paper status (owner key required).
- `POST /api/paper/auto/start` and `POST /api/paper/auto/stop` — owner paper controls (owner key required).
- `/api/customer/*` — customer authentication, customer-owned paper accounts, exchange connections, and order/testnet routes.

Owner paper endpoints require the `x-admin-key` header. Customer endpoints require a valid Supabase bearer session. Responses containing account state or credentials should not be cached.

## Safety notes

- The paper ledger must be connected and a save must be confirmed before paper execution is allowed.
- Risk checks include fees, slippage reserves, spread limits, price-move guards, daily loss limits, drawdown locks, and consecutive-loss pauses.
- Keep exchange API withdrawals and transfers disabled. Use the minimum permissions needed for verification or Testnet.
- Never share exchange API secrets. Rotate a key immediately if it is exposed.
- Check `/api/health`, the paper ledger status, and recent scan errors before trusting any result.
- Simulated P&L must always be labelled **paper / simulated**, not real profit.

## CI

Every push and pull request to `main` runs JavaScript syntax checks and `npm test` through GitHub Actions.
