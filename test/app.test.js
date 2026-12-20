const { createApp } = require('../src/app');

async function start(store, opts) {
  const server = await new Promise((resolve) => {
    const s = createApp(store, opts).listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, close: () => new Promise((resolve) => server.close(resolve)) };
}

describe('notes API', () => {
  test('a created note can be read back', async () => {
    const onCreate = jest.fn();
    const srv = await start(new Map(), { onCreate });
    try {
      const created = await fetch(`${srv.base}/notes`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'a' }),
      });
      const note = await created.json();
      expect(onCreate).toBeCalledTimes(1);
      expect(onCreate).toBeCalledWith(expect.objectContaining({ title: 'a' }));
      const read = await fetch(`${srv.base}/notes/${note.id}`);
      expect(await read.json()).toEqual(note);
    } finally {
      await srv.close();
    }
  });

  test('an invalid note is not stored', async () => {
    const onCreate = jest.fn();
    const srv = await start(new Map(), { onCreate });
    try {
      const res = await fetch(`${srv.base}/notes`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title: '' }),
      });
      expect(await res.json()).toEqual({ error: 'title is required' });
      expect(onCreate).not.toBeCalled();
    } finally {
      await srv.close();
    }
  });

  test('unknown notes are 404', async () => {
    const srv = await start(new Map());
    try {
      expect((await fetch(`${srv.base}/notes/nope`)).status).toBe(404);
    } finally {
      await srv.close();
    }
  });
});
