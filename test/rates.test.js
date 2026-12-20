const test = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./server');
const { ratesClient } = require('../src/rates');

test('converts with the service rates and caches them per base', async () => {
  const { base, server, seen } = await startServer();
  try {
    const c = ratesClient(base);
    assert.strictEqual(await c.convert(10, 'USD', 'EUR'), 9);
    assert.strictEqual(await c.convert(2, 'USD', 'ARS'), 2000);
    assert.strictEqual(await c.convert(5, 'EUR', 'EUR'), 5);
    assert.deepStrictEqual(seen, ['/rates?base=USD']);
  } finally {
    server.close();
  }
});
