const accountManager = require('./accountManager');
const hunterService = require('./services/hunter');
const snovService = require('./services/snov');
const emailPatternService = require('./services/emailPattern');
const rocketreachService = require('./services/rocketreach');
const findthatleadService = require('./services/findthatlead');
const getprospectService = require('./services/getprospect');

class ResultAggregator {
  /**
   * Extract domain from company name or LinkedIn URL
   */
  async extractDomain(company) {
    // Simple domain extraction - you can enhance this
    const cleaned = company.toLowerCase()
      .replace(/\s+/g, '')
      .replace(/,.*/, '')
      .replace(/inc\.?|llc\.?|ltd\.?|corp\.?/gi, '');
    
    // Common domain patterns
    return `${cleaned}.com`;
  }

  /**
   * Query Hunter.io for email
   */
  async queryHunter(firstName, lastName, domain) {
    try {
      const account = await accountManager.getAccount('hunter');
      if (!account) {
        console.log('No Hunter accounts available');
        return null;
      }

      const result = await hunterService.findEmail(
        firstName,
        lastName,
        domain,
        account.api_key
      );

      if (result.success) {
        await accountManager.markAccountUsed(account.id);
      }

      return result;

    } catch (error) {
      console.error('Hunter query error:', error.message);
      return null;
    }
  }

  /**
   * Query Snov.io for email
   */
  async querySnov(firstName, lastName, domain) {
    try {
      const account = await accountManager.getAccount('snov');
      if (!account) {
        console.log('No Snov accounts available');
        return null;
      }

      const result = await snovService.findEmail(
        firstName,
        lastName,
        domain,
        account.api_key
      );

      if (result.success) {
        await accountManager.markAccountUsed(account.id);
      }

      return result;

    } catch (error) {
      console.error('Snov query error:', error.message);
      return null;
    }
  }

  /**
   * Query RocketReach for email/phone
   */
  async queryRocketReach(firstName, lastName, company) {
    try {
      const account = await accountManager.getAccount('rocketreach');
      if (!account) {
        console.log('No RocketReach accounts available');
        return null;
      }

      const result = await rocketreachService.findEmail(
        firstName,
        lastName,
        company,
        account.api_key
      );

      if (result.success) {
        await accountManager.markAccountUsed(account.id);
      }

      return result;

    } catch (error) {
      console.error('RocketReach query error:', error.message);
      return null;
    }
  }

  /**
   * Query FindThatLead for email
   */
  async queryFindThatLead(firstName, lastName, domain) {
    try {
      const account = await accountManager.getAccount('findthatlead');
      if (!account) {
        console.log('No FindThatLead accounts available');
        return null;
      }

      const result = await findthatleadService.findEmail(
        firstName,
        lastName,
        domain,
        account.api_key
      );

      if (result.success) {
        await accountManager.markAccountUsed(account.id);
      }

      return result;

    } catch (error) {
      console.error('FindThatLead query error:', error.message);
      return null;
    }
  }

  /**
   * Query GetProspect for email/phone
   */
  async queryGetProspect(firstName, lastName, company) {
    try {
      const account = await accountManager.getAccount('getprospect');
      if (!account) {
        console.log('No GetProspect accounts available');
        return null;
      }

      const result = await getprospectService.findEmail(
        firstName,
        lastName,
        company,
        account.api_key
      );

      if (result.success) {
        await accountManager.markAccountUsed(account.id);
      }

      return result;

    } catch (error) {
      console.error('GetProspect query error:', error.message);
      return null;
    }
  }

  /**
   * Try email pattern matching (free fallback)
   */
  async queryPattern(firstName, lastName, domain) {
    try {
      console.log('Trying pattern matching...');
      return await emailPatternService.findEmail(firstName, lastName, domain);
    } catch (error) {
      console.error('Pattern matching error:', error.message);
      return null;
    }
  }

  /**
   * Query PhantomBuster for profile data
   */
  async queryPhantomBuster(firstName, lastName, company) {
    try {
      const account = await accountManager.getAccount('phantombuster');
      if (!account) {
        console.log('No PhantomBuster accounts available');
        return null;
      }

      const result = await phantombusterService.findEmail(
        firstName,
        lastName,
        null, // LinkedIn URL would go here if available
        account.api_key
      );

      if (result.success) {
        await accountManager.markAccountUsed(account.id);
      }

      return result;

    } catch (error) {
      console.error('PhantomBuster query error:', error.message);
      return null;
    }
  }

  /**
   * Main function: Query all services and return best result
   */
  async findContact(firstName, lastName, company) {
    console.log(`\nSearching for: ${firstName} ${lastName} at ${company}`);
    
    try {
      const domain = await this.extractDomain(company);
      console.log(`Domain: ${domain}`);

      const results = await Promise.allSettled([
        this.queryHunter(firstName, lastName, domain),
        this.querySnov(firstName, lastName, domain),
        this.queryRocketReach(firstName, lastName, company),
        this.queryFindThatLead(firstName, lastName, domain),
        this.queryGetProspect(firstName, lastName, company),
        this.queryPattern(firstName, lastName, domain)
      ]);

      const successfulResults = results
        .filter(r => r.status === 'fulfilled' && r.value && r.value.success)
        .map(r => r.value);

      console.log(`Found ${successfulResults.length} results from different sources`);
      successfulResults.forEach(r => console.log(`  - ${r.source}: ${r.email}`));

      if (successfulResults.length === 0) {
        console.log('No email found from any source');
        return {
          success: false,
          email: null,
          phone: null,
          message: 'No contact information found from any source'
        };
      }

      const bestResult = this.selectBestResult(successfulResults);

      console.log(`Selected best result from: ${bestResult.source}`);
      console.log(`Email: ${bestResult.email}\n`);

      return {
        success: true,
        email: bestResult.email,
        phone: bestResult.phone || null,
        source: bestResult.source,
        confidence: bestResult.score || bestResult.confidence || 100,
        alternativeSources: successfulResults.filter(r => r.source !== bestResult.source).map(r => r.source)
      };

    } catch (error) {
      console.error('Aggregator error:', error.message);
      return {
        success: false,
        email: null,
        phone: null,
        error: error.message
      };
    }
  }

  /**
   * Select best result based on source priority and confidence
   */
  selectBestResult(results) {
    const sourcePriority = {
      'hunter': 5,
      'rocketreach': 4,
      'getprospect': 3,
      'snov': 3,
      'findthatlead': 2,
      'pattern': 1
    };

    results.sort((a, b) => {
      const priorityA = sourcePriority[a.source] || 0;
      const priorityB = sourcePriority[b.source] || 0;
      
      if (priorityA !== priorityB) {
        return priorityB - priorityA;
      }
      
      const scoreA = a.score || a.confidence || 0;
      const scoreB = b.score || b.confidence || 0;
      return scoreB - scoreA;
    });

    return results[0];
  }

  /**
   * Get statistics for dashboard
   */
  async getStats() {
    return await accountManager.getAccountStats();
  }
}

module.exports = new ResultAggregator();