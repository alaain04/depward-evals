// Exchange rates from the rates service, cached per base currency for `ttlMs`.
const axios = require('axios');

function ratesClient(baseURL, { ttlMs = 60_000, timeout = 3000 } = {}) {
  const http = axios.create({ baseURL, timeout });
  const cache = new Map();

  async function rates(base) {
    const hit = cache.get(base);
    if (hit && Date.now() - hit.at < ttlMs) return hit.rates;
    const res = await http.get('/rates', { params: { base } });
    cache.set(base, { at: Date.now(), rates: res.data.rates });
    return res.data.rates;
  }

  async function convert(amount, from, to) {
    if (from === to) return amount;
    const r = await rates(from);
    if (!(to in r)) throw new Error(`no rate ${from}->${to}`);
    return Math.round(amount * r[to] * 100) / 100;
  }

  return { rates, convert };
}

module.exports = { ratesClient };
