const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./database');
const aggregator = require('./aggregator');
const accountManager = require('./accountManager');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database on startup
initializeDatabase()
  .then(() => console.log('Database initialized'))
  .catch(err => console.error('Database init failed:', err));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Main endpoint: Find contact information
app.post('/api/find-contact', async (req, res) => {
  try {
    const { firstName, lastName, company } = req.body;

    if (!firstName || !lastName || !company) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: firstName, lastName, company'
      });
    }

    console.log(`Request: ${firstName} ${lastName} at ${company}`);

    const result = await aggregator.findContact(firstName, lastName, company);

    res.json(result);

  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get account statistics
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await aggregator.getStats();
    res.json({ success: true, stats });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to get stats' });
  }
});

// Add new account
app.post('/api/accounts', async (req, res) => {
  try {
    const { service, email, apiKey, notes } = req.body;

    if (!service || !email || !apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: service, email, apiKey'
      });
    }

    const accountId = await accountManager.addAccount(service, email, apiKey, notes);

    res.json({
      success: true,
      accountId,
      message: `Account added successfully`
    });

  } catch (error) {
    console.error('Add account error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all accounts (for settings page)
app.get('/api/accounts', async (req, res) => {
  try {
    const { dbOperations } = require('./database');
    const accounts = await dbOperations.getAllAccounts();
    
    // Don't send API keys to frontend (security)
    const sanitized = accounts.map(acc => ({
      id: acc.id,
      service: acc.service,
      email: acc.email,
      daily_limit: acc.daily_limit,
      used_today: acc.used_today,
      status: acc.status,
      created_at: acc.created_at
    }));

    res.json({ success: true, accounts: sanitized });

  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({ success: false, error: 'Failed to get accounts' });
  }
});

// Delete account
app.delete('/api/accounts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { db } = require('./database');

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM accounts WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ success: true, message: 'Account deleted' });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete account' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`\nAvailable endpoints:`);
  console.log(`  GET  /health`);
  console.log(`  POST /api/find-contact`);
  console.log(`  GET  /api/stats`);
  console.log(`  GET  /api/accounts`);
  console.log(`  POST /api/accounts`);
  console.log(`  DELETE /api/accounts/:id`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  const { db } = require('./database');
  db.close(() => {
    console.log('Database connection closed');
    process.exit(0);
  });
});