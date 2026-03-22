'use strict';

const express = require('express');
const TokenVault = require('../contracts/TokenVault');

const router = express.Router();

/**
 * @typedef {Object} ContractBalanceResponse
 * @property {string} balance - The current balance of the contract
 */

// POST /api/contract/deposit
router.post('/deposit', (req, res) => {
  const { contractAddress, fromAddress, amount } = req.body;
  if (!contractAddress || !fromAddress || amount === undefined) {
    return res.status(400).json({ error: 'Missing contractAddress, fromAddress, or amount' });
  }
  const result = TokenVault.deposit(contractAddress, fromAddress, amount);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  res.json(result);
});

// POST /api/contract/withdraw
router.post('/withdraw', (req, res) => {
  const { contractAddress, toAddress, amount, callerAddress } = req.body;
  if (!contractAddress || !toAddress || amount === undefined || !callerAddress) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const result = TokenVault.withdraw(contractAddress, toAddress, amount, callerAddress);
    res.json(result);
  } catch (err) {
    // 403 for access control, let global handler manage 500s
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message });
  }
});

/**
 * Retrieves the balance of a specific contract.
 * @route GET /api/contract/balance/:contractAddress
 * @returns {ContractBalanceResponse}
 */
router.get('/balance/:contractAddress', (req, res) => {
  const { contractAddress } = req.params;
  const result = TokenVault.balanceOf(contractAddress);
  if (!result.success) {
    return res.status(404).json({ error: result.error });
  }
  // Shape must be: { balance: string }
  res.json(result);
});

module.exports = router;
