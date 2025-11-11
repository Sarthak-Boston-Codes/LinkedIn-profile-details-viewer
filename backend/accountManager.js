const { dbOperations } = require('./database');

class AccountManager {
  constructor() {
    this.services = {
      hunter: { name: 'Hunter.io', dailyLimit: 25 },
      snov: { name: 'Snov.io', dailyLimit: 50 },
      findthatlead: { name: 'FindThatLead', dailyLimit: 50 },
      rocketreach: { name: 'RocketReach', dailyLimit: 5 },
      getprospect: { name: 'GetProspect', dailyLimit: 50 },
      kaspr: { name: 'Kaspr', dailyLimit: 10 },
      signalhire: { name: 'SignalHire', dailyLimit: 5 }
        };
  }

  /**
   * Get next available account for a service
   * Returns null if all accounts exhausted
   */
  async getAccount(serviceName) {
    try {
      // Reset counters if new day
      await dbOperations.resetDailyCounters();

      // Get next available account
      const account = await dbOperations.getNextAccount(serviceName);

      if (!account) {
        console.log(`  All ${serviceName} accounts exhausted!`);
        return null;
      }

      console.log(` Using ${serviceName} account: ${account.email} (${account.used_today}/${account.daily_limit} used)`);
      return account;

    } catch (error) {
      console.error(` Error getting account for ${serviceName}:`, error);
      return null;
    }
  }

  /**
   * Mark account as used (increment counter)
   */
  async markAccountUsed(accountId) {
    try {
      await dbOperations.incrementUsage(accountId);
      console.log(` Account ${accountId} usage incremented`);
    } catch (error) {
      console.error(` Error incrementing usage:`, error);
    }
  }

  /**
   * Add new account to pool
   */
  async addAccount(serviceName, email, apiKey, notes = '') {
    try {
      const serviceConfig = this.services[serviceName];
      
      if (!serviceConfig) {
        throw new Error(`Unknown service: ${serviceName}`);
      }

      const accountId = await dbOperations.addAccount(
        serviceName,
        email,
        apiKey,
        serviceConfig.dailyLimit,
        notes
      );

      console.log(` Added ${serviceConfig.name} account: ${email}`);
      return accountId;

    } catch (error) {
      console.error(` Error adding account:`, error);
      throw error;
    }
  }

  /**
   * Get account statistics for dashboard
   */
  async getAccountStats() {
    try {
      const accounts = await dbOperations.getAllAccounts();
      
      const stats = {};
      
      for (const serviceName in this.services) {
        const serviceAccounts = accounts.filter(acc => acc.service === serviceName);
        
        const active = serviceAccounts.filter(acc => acc.status === 'active');
        const totalUsed = active.reduce((sum, acc) => sum + acc.used_today, 0);
        const totalLimit = active.reduce((sum, acc) => sum + acc.daily_limit, 0);
        const available = active.filter(acc => acc.used_today < acc.daily_limit).length;

        stats[serviceName] = {
          name: this.services[serviceName].name,
          totalAccounts: active.length,
          availableAccounts: available,
          usedToday: totalUsed,
          totalLimit: totalLimit,
          percentage: totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0
        };
      }

      return stats;

    } catch (error) {
      console.error(` Error getting stats:`, error);
      return {};
    }
  }

  /**
   * Check if service needs more accounts
   */
  async needsMoreAccounts(serviceName) {
    try {
      const account = await dbOperations.getNextAccount(serviceName);
      return account === null || account === undefined;
    } catch (error) {
      return true;
    }
  }
}

module.exports = new AccountManager();