const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, 'accounts.db');

// Create database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error(' Error opening database:', err.message);
  } else {
    console.log(' Connected to SQLite database');
  }
});

// Initialize database tables
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create accounts table
      db.run(`
        CREATE TABLE IF NOT EXISTS accounts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          service TEXT NOT NULL,
          email TEXT NOT NULL,
          api_key TEXT,
          daily_limit INTEGER NOT NULL,
          used_today INTEGER DEFAULT 0,
          status TEXT DEFAULT 'active',
          last_reset DATE DEFAULT CURRENT_DATE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          notes TEXT
        )
      `, (err) => {
        if (err) {
          console.error(' Error creating accounts table:', err.message);
          reject(err);
        } else {
          console.log(' Accounts table ready');
        }
      });

      // Create usage logs table
      db.run(`
        CREATE TABLE IF NOT EXISTS usage_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          account_id INTEGER,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          request_type TEXT,
          success BOOLEAN,
          result_source TEXT,
          FOREIGN KEY (account_id) REFERENCES accounts(id)
        )
      `, (err) => {
        if (err) {
          console.error('Error creating usage_logs table:', err.message);
          reject(err);
        } else {
          console.log('Usage logs table ready');
          resolve();
        }
      });
    });
  });
}

// Helper functions for database operations
const dbOperations = {
  // Get all accounts for a service
  getAccounts: (service) => {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM accounts WHERE service = ? AND status = "active"',
        [service],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  },

  // Get next available account (smart rotation)
  getNextAccount: (service) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM accounts 
         WHERE service = ? 
         AND status = 'active' 
         AND used_today < daily_limit
         ORDER BY used_today ASC
         LIMIT 1`,
        [service],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  },

  // Increment usage counter
  incrementUsage: (accountId) => {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE accounts SET used_today = used_today + 1 WHERE id = ?',
        [accountId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  // Add new account
  addAccount: (service, email, apiKey, dailyLimit, notes = '') => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO accounts (service, email, api_key, daily_limit, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [service, email, apiKey, dailyLimit, notes],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  },

  // Reset daily counters (run at midnight)
  resetDailyCounters: () => {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE accounts 
         SET used_today = 0, last_reset = CURRENT_DATE 
         WHERE last_reset < CURRENT_DATE`,
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  // Get all accounts (for admin view)
  getAllAccounts: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM accounts ORDER BY service, created_at', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};

module.exports = {
  db,
  initializeDatabase,
  dbOperations
};