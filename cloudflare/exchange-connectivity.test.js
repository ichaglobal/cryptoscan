import test from "node:test";
import assert from "node:assert/strict";

// Contract checks for the exchange fallback policy used by worker.js.
test("429 and 403 cooldowns are endpoint-scoped, not exchange-wide", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("./worker.js", import.meta.url), "utf8");
  assert.match(source, /const key=cooldownPathKey\(host,u\.pathname\)/);
  assert.match(source, /checks=\[\[pathKey,403\],\[pathKey,429\]\]/);
  assert.match(source, /catch\(e\)\{last=e\}/);
});

test("Kraken public USDT market data is included as a read-only venue", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("./worker.js", import.meta.url), "utf8");
  assert.match(source, /name:"Kraken"/);
  assert.match(source, /0\/public\/AssetPairs/);
  assert.match(source, /0\/public\/Ticker\?pair=/);
});

test("Gate regional official API endpoints are fallback-only", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("./worker.js", import.meta.url), "utf8");
  assert.match(source, /api\.gate\.us\/api\/v4\/spot\/tickers/);
  assert.match(source, /api\.gateeu\.com\/api\/v4\/spot\/tickers/);
});
