'use strict';

/**
 * Backend configuration constants.
 * These are centralized to allow for environment-based overrides.
 */
module.exports = {
  PORT: process.env.PORT || 3001,
  CONTRACT_OWNER: process.env.CONTRACT_OWNER || '0xabc',
  NODE_ENV: process.env.NODE_ENV || 'development',
  MAX_BLOCKS_LIMIT: 100,
};
