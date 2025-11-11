const axios = require('axios');

class HunterService {
  constructor() {
    this.baseURL = 'https://api.hunter.io/v2';
  }

  /**
   * Find email using Hunter.io API
   */
  async findEmail(firstName, lastName, domain, apiKey) {
    try {
      const response = await axios.get(`${this.baseURL}/email-finder`, {
        params: {
          first_name: firstName,
          last_name: lastName,
          domain: domain,
          api_key: apiKey
        },
        timeout: 10000
      });

      if (response.data && response.data.data && response.data.data.email) {
        return {
          success: true,
          email: response.data.data.email,
          score: response.data.data.score || 0,
          source: 'hunter'
        };
      }

      return {
        success: false,
        email: null,
        source: 'hunter'
      };

    } catch (error) {
      console.error('Hunter API error:', error.message);
      return {
        success: false,
        email: null,
        error: error.message,
        source: 'hunter'
      };
    }
  }

  /**
   * Verify email using Hunter.io
   */
  async verifyEmail(email, apiKey) {
    try {
      const response = await axios.get(`${this.baseURL}/email-verifier`, {
        params: {
          email: email,
          api_key: apiKey
        },
        timeout: 10000
      });

      if (response.data && response.data.data) {
        return {
          valid: response.data.data.status === 'valid',
          status: response.data.data.status,
          score: response.data.data.score || 0
        };
      }

      return { valid: false, status: 'unknown' };

    } catch (error) {
      console.error('Hunter verify error:', error.message);
      return { valid: false, status: 'error', error: error.message };
    }
  }
}

module.exports = new HunterService();