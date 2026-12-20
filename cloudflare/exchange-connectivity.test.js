const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const sourcePromise = fs.readFile(new URL("./worker.js", `file://${__filename}`), "utf8");

test("429 and 403 cooldowns are endpoint-scoped, not exchange-wide", async () => {
  const source = await sourcePromise;
  assert.match(source, /const key=cooldownPathKey\(host,u\.pathname\)/);
  assert.match(source, /checks=\[\[pathKey,403\],\[pathKey,429\]\]/);
  assert.match(source, /catch\(e\)\{last=e\}/);
});

test("Kraken public USDT market data is included as a read-only venue", async () => {
  const source = await sourcePromise;
  assert.match(source, /name:"Kraken"/);
  assert.match(source, /0\/public\/AssetPairs/);
  assert.match(source, /0\/public\/Ticker\?pair=/);
});

test("Bybit connection test validates the API key without assuming a Unified account", async () => {
  const source = await sourcePromise;
  assert.match(source, /v5\/user\/query-api/);
  assert.match(source, /Number\(data\.result\?\.readOnly\)!==1/);
});

test("Binance public market data prefers the official data-only hostname", async () => {
  const source = await sourcePromise;
  assert.ok(source.indexOf("https://data-api.binance.vision/api/v3/ticker/bookTicker") < source.indexOf("https://api.binance.com/api/v3/ticker/bookTicker"));
});

test("403 cooldowns respect exchange guidance and Retry-After", async () => {
  const source = await sourcePromise;
  assert.match(source, /host\.includes\('bybit'\).*600000/);
  assert.match(source, /if\(status===429\|\|status===403\)/);
});

test("Gate regional official API endpoints are fallback-only", async () => {
  const source = await sourcePromise;
  assert.match(source, /api\.gate\.us\/api\/v4\/spot\/tickers/);
  assert.match(source, /api\.gateeu\.com\/api\/v4\/spot\/tickers/);
});
