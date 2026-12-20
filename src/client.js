// A small JSON client over `request`. Every function returns a promise of { status, body }
// and rejects with HttpError (non-2xx) or TimeoutError; callers never see request's errors.
const request = require('request');
const { HttpError, TimeoutError } = require('./errors');

const DEFAULT_TIMEOUT = 5000;

function call(options) {
  const timeout = options.timeout || DEFAULT_TIMEOUT;
  return new Promise((resolve, reject) => {
    request({ ...options, json: true, timeout }, (err, res, body) => {
      if (err) {
        if (err.code === 'ETIMEDOUT' || err.code === 'ESOCKETTIMEDOUT') {
          reject(new TimeoutError(timeout));
        } else {
          reject(err);
        }
        return;
      }
      if (res.statusCode < 200 || res.statusCode >= 300) {
        reject(new HttpError(res.statusCode, body));
        return;
      }
      resolve({ status: res.statusCode, body });
    });
  });
}

// query: an object; arrays become repeated keys (?tag=a&tag=b).
function getJson(url, { query, headers, timeout } = {}) {
  return call({ method: 'GET', url, qs: query, qsStringifyOptions: { arrayFormat: 'repeat' },
    headers, timeout });
}

function postJson(url, data, { headers, timeout } = {}) {
  return call({ method: 'POST', url, body: data, headers, timeout });
}

function deleteJson(url, { headers, timeout } = {}) {
  return call({ method: 'DELETE', url, headers, timeout });
}

module.exports = { getJson, postJson, deleteJson, DEFAULT_TIMEOUT };
