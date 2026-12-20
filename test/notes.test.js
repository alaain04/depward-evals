const test = require('node:test');
const assert = require('node:assert');
const { startServer } = require('./server');
const { notesApi } = require('../src/notes');

test('lists, creates and removes notes', async () => {
  const { base, server } = await startServer();
  try {
    const api = notesApi(base, 't0k');
    assert.deepStrictEqual((await api.list()).map((n) => n.id), ['1']);
    const made = await api.create('second');
    assert.deepStrictEqual(made, { created: true, id: '2' });
    assert.strictEqual(await api.remove('2'), true);
    assert.strictEqual(await api.remove('2'), false);
  } finally {
    server.close();
  }
});
