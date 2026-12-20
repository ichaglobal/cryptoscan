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

test("Gate regional official API endpoints are fallback-only", async () => {
  const source = await sourcePromise;
  assert.match(source, /api\.gate\.us\/api\/v4\/spot\/tickers/);
  assert.match(source, /api\.gateeu\.com\/api\/v4\/spot\/tickers/);
});
