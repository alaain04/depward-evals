import type { AddressInfo } from 'node:net';
import { createApp, Hooks, Stored } from '../src/app';

async function start(store = new Map<string, Stored>(), hooks?: Hooks) {
  const server = await new Promise<import('node:http').Server>((resolve) => {
    const s = createApp(store, hooks).listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { base, close: () => new Promise((resolve) => server.close(resolve)) };
}

describe('tasks API', () => {
  test('a created task can be read back', async () => {
    const onCreate = jest.fn();
    const srv = await start(undefined, { onCreate });
    try {
      const created = await fetch(`${srv.base}/tasks`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'a' }),
      });
      const task = (await created.json()) as Stored;
      expect(onCreate).toBeCalledTimes(1);
      expect(onCreate).lastCalledWith(expect.objectContaining({ title: 'a' }));
      const read = await fetch(`${srv.base}/tasks/${task.id}`);
      expect(await read.json()).toEqual(task);
    } finally {
      await srv.close();
    }
  });

  test('an invalid task is not stored', async () => {
    const onCreate = jest.fn();
    const srv = await start(undefined, { onCreate });
    try {
      const res = await fetch(`${srv.base}/tasks`, {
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

  test('unknown tasks are 404', async () => {
    const srv = await start();
    try {
      expect((await fetch(`${srv.base}/tasks/nope`)).status).toBe(404);
    } finally {
      await srv.close();
    }
  });
});
