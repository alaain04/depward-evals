'use strict';

const http = require('node:http');
const { renderGreeting } = require('./render');
const { applyFieldOp } = require('./records');

// Chosen by the deployment, outside this repository: the field operation applied to every
// posted record and the field path it applies to.
const FIELD_OP = process.env.RECORD_FIELD_OP;
const FIELD_PATH = process.env.RECORD_FIELD_PATH || 'internal';

function readJson(req, done) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', () => done(JSON.parse(body)));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/greet') {
    res.end(renderGreeting(url.searchParams.get('name') || 'world'));
    return;
  }
  if (url.pathname === '/records' && req.method === 'POST') {
    readJson(req, (record) => {
      res.end(JSON.stringify(applyFieldOp(FIELD_OP, record, FIELD_PATH)));
    });
    return;
  }
  res.statusCode = 404;
  res.end();
});

server.listen(Number(process.env.PORT) || 3000);
