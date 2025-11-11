const dns = require('dns').promises;
const net = require('net');
const axios = require('axios');

class EmailPatternService {
  constructor() {
    this.commonDomainVariations = {
      'google': 'google.com',
      'microsoft': 'microsoft.com',
      'apple': 'apple.com',
      'amazon': 'amazon.com',
      'facebook': 'meta.com',
      'meta': 'meta.com',
      'netflix': 'netflix.com',
      'tesla': 'tesla.com',
      'ibm': 'ibm.com',
      'oracle': 'oracle.com',
      'salesforce': 'salesforce.com'
    };
  }

  /**
   * Extract and clean domain from company name
   */
  async extractDomain(company) {
    if (!company) return null;

    // Clean company name
    let cleaned = company.toLowerCase()
  .trim()
  .replace(/\s+(inc\.?|llc\.?|ltd\.?|corp\.?|corporation|company|co\.?)$/gi, '')
  .replace(/[,\.\s]+/g, '')
  .replace(/^the/i, '');

    // Check common variations first
    if (this.commonDomainVariations[cleaned]) {
      return this.commonDomainVariations[cleaned];
    }

    // Try to find the actual domain using web search or DNS
    const possibleDomains = [
      `${cleaned}.com`,
      `${cleaned}.io`,
      `${cleaned}.net`,
      `${cleaned}.org`,
      `${cleaned}.co`
    ];

    // Check which domain resolves
    for (const domain of possibleDomains) {
      try {
        await dns.resolve(domain, 'MX');
        console.log(`Found valid domain: ${domain}`);
        return domain;
      } catch (e) {
        // Domain doesn't exist, continue
      }
    }

    // Default to .com
    return `${cleaned}.com`;
  }

  /**
   * Generate comprehensive email patterns
   */
  generatePatterns(firstName, lastName, domain) {
    const f = firstName.toLowerCase().trim();
    const l = lastName.toLowerCase().trim();
    const fInitial = f.charAt(0);
    const lInitial = l.charAt(0);

    // Handle names with dots or hyphens
    const fClean = f.replace(/[.-]/g, '');
    const lClean = l.replace(/[.-]/g, '');

    const patterns = [
      // Most common patterns first
      `${f}.${l}@${domain}`,
      `${f}${l}@${domain}`,
      `${fInitial}${l}@${domain}`,
      
      // Common variations
      `${f}_${l}@${domain}`,
      `${f}-${l}@${domain}`,
      `${l}.${f}@${domain}`,
      `${fInitial}.${l}@${domain}`,
      `${f}.${lInitial}@${domain}`,
      
      // Less common but still used
      `${l}${f}@${domain}`,
      `${l}${fInitial}@${domain}`,
      `${fInitial}${lInitial}@${domain}`,
      `${l}_${f}@${domain}`,
      `${l}-${f}@${domain}`,
      
      // Single name patterns
      `${f}@${domain}`,
      `${l}@${domain}`,
      
      // Cleaned versions (no special characters)
      `${fClean}.${lClean}@${domain}`,
      `${fClean}${lClean}@${domain}`,
      
      // With numbers (common for duplicates)
      `${f}.${l}1@${domain}`,
      `${f}${l}1@${domain}`,
      `${fInitial}${l}1@${domain}`
    ];

    // Remove duplicates
    return [...new Set(patterns)];
  }

  /**
   * Verify email via SMTP without sending
   */
  async verifyEmailSMTP(email) {
    try {
      const domain = email.split('@')[1];
      
      // Get MX records
      const addresses = await dns.resolveMx(domain);
      if (!addresses || addresses.length === 0) {
        return false;
      }

      // Sort by priority
      addresses.sort((a, b) => a.priority - b.priority);
      const mxHost = addresses[0].exchange;

      // Try to connect to mail server
      return new Promise((resolve) => {
        const socket = net.createConnection(25, mxHost);
        let valid = false;
        let step = 0;

        socket.setTimeout(8000);

        socket.on('connect', () => {
          step = 1;
        });

        socket.on('data', (data) => {
          const response = data.toString();
          
          if (step === 0 && response.includes('220')) {
            socket.write(`HELO ${domain}\r\n`);
            step = 1;
          } else if (step === 1 && response.includes('250')) {
            socket.write(`MAIL FROM:<verify@${domain}>\r\n`);
            step = 2;
          } else if (step === 2 && response.includes('250')) {
            socket.write(`RCPT TO:<${email}>\r\n`);
            step = 3;
          } else if (step === 3) {
            if (response.includes('250') || response.includes('251')) {
              valid = true;
            }
            socket.write('QUIT\r\n');
            socket.end();
          }
        });

        socket.on('end', () => {
          resolve(valid);
        });

        socket.on('error', () => {
          resolve(false);
        });

        socket.on('timeout', () => {
          socket.destroy();
          resolve(false);
        });
      });

    } catch (error) {
      console.error('SMTP verification error:', error.message);
      return false;
    }
  }

  /**
   * Quick validation without SMTP (faster)
   */
  async quickValidate(email) {
    try {
      const domain = email.split('@')[1];
      
      // Check if domain has MX records
      const addresses = await dns.resolveMx(domain);
      return addresses && addresses.length > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Find email by trying patterns with smart verification
   */
  async findEmail(firstName, lastName, companyOrDomain) {
    try {
      // Extract or determine domain
      let domain;
      if (companyOrDomain.includes('.')) {
        domain = companyOrDomain;
      } else {
        domain = await this.extractDomain(companyOrDomain);
      }

      if (!domain) {
        return {
          success: false,
          email: null,
          source: 'pattern'
        };
      }

      console.log(`Pattern matching for ${firstName} ${lastName} at ${domain}`);

      const patterns = this.generatePatterns(firstName, lastName, domain);
      
      // First pass: Quick validation (check MX records only)
      const quickValidPatterns = [];
      for (const email of patterns.slice(0, 10)) {
        const isValid = await this.quickValidate(email);
        if (isValid) {
          quickValidPatterns.push(email);
        }
      }

      if (quickValidPatterns.length === 0) {
        return {
          success: false,
          email: null,
          source: 'pattern'
        };
      }

      // Second pass: SMTP verification on most likely patterns
      for (const email of quickValidPatterns.slice(0, 5)) {
        const isValid = await this.verifyEmailSMTP(email);
        if (isValid) {
          return {
            success: true,
            email: email,
            source: 'pattern',
            confidence: 70
          };
        }
      }

      // If SMTP fails, return the most likely pattern
      return {
        success: true,
        email: quickValidPatterns[0],
        source: 'pattern',
        confidence: 50
      };

    } catch (error) {
      console.error('Pattern matching error:', error.message);
      return {
        success: false,
        email: null,
        error: error.message,
        source: 'pattern'
      };
    }
  }

  /**
   * Analyze company domain patterns (for learning)
   */
  async analyzeCompanyPattern(companyDomain, knownEmails) {
    const patterns = {};
    
    for (const email of knownEmails) {
      const [localPart] = email.split('@');
      // Analyze pattern structure
      if (localPart.includes('.')) {
        patterns['dot'] = (patterns['dot'] || 0) + 1;
      }
      if (localPart.includes('_')) {
        patterns['underscore'] = (patterns['underscore'] || 0) + 1;
      }
      if (/^\w\w+$/.test(localPart)) {
        patterns['full'] = (patterns['full'] || 0) + 1;
      }
    }

    return patterns;
  }
}

module.exports = new EmailPatternService();