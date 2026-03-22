'use strict';

/**
 * Serializes numeric values, ensuring BigInt and other non-JSON-safe
 * numeric types are converted to strings to preserve precision.
 * @param {any} val - Value to serialize
 * @returns {string|any} Serialized value
 */
function serializeNumeric(val) {
  // BigInt and BN objects are not JSON-serializable — coerce to string to preserve precision
  if (typeof val === 'bigint') return val.toString();
  if (val && typeof val.toString === 'function' && typeof val !== 'string' && typeof val !== 'number') {
    return val.toString();
  }
  return val;
}

module.exports = { serializeNumeric };
