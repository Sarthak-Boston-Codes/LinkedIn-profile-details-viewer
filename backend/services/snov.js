const axios = require('axios');

class SnovService {
  constructor() {
    this.baseURL = 'https://api.snov.io/v1';
  }

  /**
   * Find email using Snov.io API
   */
  async findEmail(firstName, lastName, domain, apiKey) {
    try {
      const response = await axios.post(
        `${this.baseURL}/get-emails-from-name`,
        {
          firstName: firstName,
          lastName: lastName,
          domain: domain
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data && response.data.success && response.data.data) {
        const emails = response.data.data.emails;
        if (emails && emails.length > 0) {
          return {
            success: true,
            email: emails[0].email,
            source: 'snov'
          };
        }
      }

      return {
        success: false,
        email: null,
        source: 'snov'
      };

    } catch (error) {
      console.error('Snov API error:', error.message);
      return {
        success: false,
        email: null,
        error: error.message,
        source: 'snov'
      };
    }
  }

  /**
   * Get prospect info including email and phone
   */
  async getProspectInfo(firstName, lastName, companyName, apiKey) {
    try {
      const response = await axios.post(
        `${this.baseURL}/get-profile-by-name`,
        {
          firstName: firstName,
          lastName: lastName,
          companyName: companyName
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data && response.data.success) {
        return {
          success: true,
          email: response.data.data.email || null,
          phone: response.data.data.phone || null,
          source: 'snov'
        };
      }

      return {
        success: false,
        email: null,
        phone: null,
        source: 'snov'
      };

    } catch (error) {
      console.error('Snov prospect info error:', error.message);
      return {
        success: false,
        email: null,
        phone: null,
        error: error.message,
        source: 'snov'
      };
    }
  }
}

module.exports = new SnovService();