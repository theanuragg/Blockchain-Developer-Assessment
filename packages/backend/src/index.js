'use strict';

const express = require('express');
const cors = require('cors');
const { PORT, NODE_ENV } = require('./config');
const walletRoutes = require('./routes/wallet');
const contractRoutes = require('./routes/contract');
const chainRoutes = require('./routes/chain');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/wallet', walletRoutes);
app.use('/api/contract', contractRoutes);
app.use('/api/chain', chainRoutes);

// Health check endpoint — standard for monitoring and readiness probes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'blockchain-api' });
});

// Global error handler — catches unhandled errors and responds with JSON { error: message } and HTTP 500 status
app.use((err, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.path}:`, err.message);

  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error'
  });
});

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Backend running at http://localhost:${port}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} in use, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      throw err;
    }
  });
}

startServer(PORT);
