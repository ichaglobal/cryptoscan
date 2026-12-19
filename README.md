# ICHA Crypto Scanner

The production scanner runs on **Cloudflare Workers**, with **Cloudflare D1** as its database. This repository is the source of truth for the deployed Worker.

## Production architecture

- **GitHub repository:** `ichaglobal/cryptoscan`
- **Cloudflare Worker:** `icha-crypto-scanner`
- **Worker source:** `cloudflare/worker.js` (mirrored from the deployed Worker and maintained here)
- **Cloudflare D1 binding:** `DB`
- **D1 database:** `icha-crypto-scanner`
- **Scheduled scan:** every five minutes (`*/5 * * * *`)
- **Runtime:** Cloudflare Workers with `nodejs_compat`

The legacy Node/Express files in the repository root are retained for reference and local regression checks. They are **not** the production deployment and must not be deployed to Render. Use the Cloudflare configuration under `cloudflare/`.

## Current operating and safety mode

- Scheduled scans read public exchange market data and store scan history in D1.
- The displayed spreads are **indicative top-of-book estimates**, not guaranteed executable fills or real profit. The current scanner applies a 0.40% fee/slippage reserve; the demo layer applies an additional 0.15% execution buffer.
- Additional opportunity filters require positive bid/ask prices and positive sizes on both sides, reject cross-exchange quote divergence above 2%, and require at least $100 of displayed top-of-book liquidity on each route. These are conservative screening checks, not proof that either leg can be filled.
- The automatic paper-trading endpoint intentionally rejects attempts to enable it (HTTP 409) until the simulator models failed fills, execution losses, and all trading costs. Do not remove this safety lock or start paper execution as part of routine maintenance.
- The scheduled scanner does not place real exchange orders. Keep real-money trading disabled.
- Existing D1 paper balances, ledger entries, customer records, and scan history are production data. Never reset, reseed, or modify them during a code deployment.
- `EXCHANGE_ENCRYPTION_KEY` is a Cloudflare Worker secret. Never put its value in GitHub, Wrangler config, source code, or logs.

## Deploying to Cloudflare

From the repository root, after authenticating Wrangler to the correct Cloudflare account:

```bash
npx wrangler deploy --config cloudflare/wrangler.toml
```

The Wrangler config declares the existing D1 database and five-minute cron trigger. It does not contain the exchange-encryption secret. If the secret ever needs to be provisioned, use the Cloudflare secret workflow and do not paste its value into chat or source control:

```bash
npx wrangler secret put EXCHANGE_ENCRYPTION_KEY --config cloudflare/wrangler.toml
```

Before any production deployment:
1. Review the GitHub diff and ensure no secrets or D1 data changes are included.
2. Run the repository checks and confirm GitHub Actions passes.
3. Confirm the Worker name, D1 binding, cron schedule, compatibility date, and secret binding.
4. Deploy only the Worker source; do not run D1 migrations or reset commands as part of a code-only release.
5. Verify `/health`, `/api/status`, and the next scheduled scan. Confirm existing paper balances and history are unchanged.

## Local checks

```bash
npm install
node --input-type=module --check < cloudflare/worker.js
npm test
```

GitHub Actions runs syntax checks for the Cloudflare Worker and the retained legacy Node files, followed by the Node test suite.

## Important limitations

- Exchange HTTP 403 and 429 responses can be caused by provider access restrictions or rate limits. A successful scan may therefore be partial.
- Top-of-book estimates do not model full order-book depth, account-specific fees, transfer costs, latency, or guaranteed fills.
- A scan opportunity is not an earning and simulated P&L is not real income.
- Never enable withdrawals or transfers on exchange API keys. Keep any trading permission limited to the minimum required and separately reviewed.
- Do not modify D1 schemas, balances, paper settings, customer data, or exchange credentials without a separate explicit request and backup plan.
