'use strict';

const { getContract, setContract, getWallet, setWallet } = require('../store/chainStore');
const { serializeNumeric } = require('../utils/serialize');

/**
 * Simulated smart contract: TokenVault
 * Candidates may need to fix bugs (e.g. overflow, access control, return value).
 */
function deposit(contractAddress, fromAddress, amount) {
  const contract = getContract(contractAddress);
  const wallet = getWallet(fromAddress);
  if (!contract || !wallet) return { success: false, error: 'Contract or wallet not found' };
  const amountBigInt = BigInt(amount);
  if (wallet.balance < amountBigInt) return { success: false, error: 'Insufficient balance' };

  // Update balances: mirrors internal state transitions in EVM
  contract.balance += amountBigInt;
  wallet.balance -= amountBigInt;
  setContract(contractAddress, contract);
  setWallet(fromAddress, wallet);
  return { success: true, newContractBalance: serializeNumeric(contract.balance) };
}

function withdraw(contractAddress, toAddress, amount, callerAddress) {
  const contract = getContract(contractAddress);
  if (!contract) return { success: false, error: 'Contract not found' };
  
  // Access control: ensure only the contract owner can invoke the withdraw function
  if (callerAddress.toLowerCase() !== contract.owner.toLowerCase()) {
    const err = new Error('Only owner can withdraw');
    err.statusCode = 403;
    throw err;
  }
  
  const amountBigInt = BigInt(amount);
  if (contract.balance < amountBigInt) return { success: false, error: 'Insufficient contract balance' };

  let toWallet = getWallet(toAddress);
  if (!toWallet) toWallet = { balance: 0n, nonce: 0 };
  
  // State changes must be atomic to prevent inconsistent states
  contract.balance -= amountBigInt;
  toWallet.balance += amountBigInt;
  setContract(contractAddress, contract);
  setWallet(toAddress, toWallet);
  return { success: true, newContractBalance: serializeNumeric(contract.balance) };
}

/**
 * Retrieves the current balance of the contract.
 * @param {string} contractAddress 
 * @returns {{ success: boolean, balance: string }} 
 */
function balanceOf(contractAddress) {
  const contract = getContract(contractAddress);
  if (!contract) return { success: false, error: 'Contract not found' };
  
  // Coerce balance to string to ensure JSON compatibility across clients
  return { success: true, balance: serializeNumeric(contract.balance) };
}

module.exports = {
  deposit,
  withdraw,
  balanceOf
};
