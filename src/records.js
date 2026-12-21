'use strict';

const _ = require('lodash');

// Operations a deployment may choose for incoming records; anything else is refused.
const FIELD_OPS = new Set(['get', 'has', 'omit', 'unset']);

function applyFieldOp(op, record, path) {
  if (!FIELD_OPS.has(op)) {
    throw new Error(`unsupported field operation: ${op}`);
  }
  return _[op](record, path);
}

module.exports = { applyFieldOp };
