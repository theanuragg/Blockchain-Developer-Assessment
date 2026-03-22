'use strict';

const express = require('express');
const { state } = require('../store/chainStore');
const { MAX_BLOCKS_LIMIT } = require('../config');

const router = express.Router();

// GET /api/chain/blocks - list latest blocks
router.get('/blocks', (req, res) => {
  const raw = req.query.limit;
  const limit = parseInt(raw, 10);
  
  // Guard before using limit — bad input should 400, not silently return wrong data
  if (!raw || isNaN(limit) || limit <= 0 || limit > MAX_BLOCKS_LIMIT) {
    return res.status(400).json({ error: `limit must be a positive integer ≤ ${MAX_BLOCKS_LIMIT}` });
  }

  // Return the tail of the chain — latest N blocks
  const latest = state.blocks.slice(-limit);
  res.json(latest);
});

// GET /api/chain/blocks/:number - get block by number (1-based index)
router.get('/blocks/:number', (req, res) => {
  const number = parseInt(req.params.number, 10);
  if (Number.isNaN(number) || number < 1) {
    return res.status(400).json({ error: 'Invalid block number' });
  }
  const block = state.blocks.find(b => b.number === number);
  if (!block) {
    return res.status(404).json({ error: 'Block not found' });
  }
  res.json(block);
});

module.exports = router;
