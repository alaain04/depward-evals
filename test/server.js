// A local notes service for the tests: no network beyond 127.0.0.1.
const http = require('node:http');

function startServer() {
  const notes = new Map([['1', { id: '1', title: 'first', tags: ['a'] }]]);
  const seen = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    seen.push({ method: req.method, url: req.url, headers: req.headers });
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (req.headers.authorization !== 'Bearer t0k') return send(401, { error: 'no token' });
    if (url.pathname === '/slow') return setTimeout(() => send(200, {}), 2000);
    if (req.method === 'GET' && url.pathname === '/notes') {
      const tags = url.searchParams.getAll('tag');
      const out = [...notes.values()].filter((n) => tags.every((t) => n.tags.includes(t)));
      return send(200, { notes: out });
    }
    if (req.method === 'POST' && url.pathname === '/notes') {
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', () => {
        const { title } = JSON.parse(raw || '{}');
        if (!title) return send(400, { error: 'title required' });
        const id = String(notes.size + 1);
        notes.set(id, { id, title, tags: [] });
        send(201, { id });
      });
      return undefined;
    }
    const m = url.pathname.match(/^\/notes\/(.+)$/);
    if (req.method === 'DELETE' && m) {
      if (!notes.delete(decodeURIComponent(m[1]))) return send(404, { error: 'not found' });
      res.writeHead(204);
      return res.end();
    }
    return send(404, { error: 'no route' });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ base: `http://127.0.0.1:${server.address().port}`, server, seen });
    });
  });
}

module.exports = { startServer };
