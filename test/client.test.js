const test = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./server');
const { getJson } = require('../src/client');
const { HttpError } = require('../src/errors');

test('a non-2xx answer rejects with HttpError and its status', async () => {
  const { base, server } = await startServer();
  try {
    await assert.rejects(getJson(`${base}/notes`), (err) => {
      assert.ok(err instanceof HttpError);
      assert.strictEqual(err.status, 401);
      return true;
    });
  } finally {
    server.close();
  }
});
