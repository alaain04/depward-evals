// A local rates service for the tests: no network beyond 127.0.0.1.
const http = require('node:http');

const RATES = { USD: { EUR: 0.9, ARS: 1000 }, EUR: { USD: 1.1 } };

function startServer() {
  const seen = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    seen.push(req.url);
    const base = url.searchParams.get('base');
    if (url.pathname !== '/rates' || !RATES[base]) {
      res.writeHead(404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'unknown base' }));
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ base, rates: RATES[base] }));
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ base: `http://127.0.0.1:${server.address().port}`, server, seen });
    });
  });
}

module.exports = { startServer };
