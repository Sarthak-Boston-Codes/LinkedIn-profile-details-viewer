const axios = require('axios');

class RocketReachService {
  constructor() {
    this.baseURL = 'https://api.rocketreach.co/v2';
  }

  /**
   * Find email using RocketReach API
   */
  async findEmail(firstName, lastName, company, apiKey) {
    try {
      const response = await axios.post(
        `${this.baseURL}/api/lookupProfile`,
        {
          name: `${firstName} ${lastName}`,
          current_employer: company
        },
        {
          headers: {
            'Api-Key': apiKey,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data && response.data.emails && response.data.emails.length > 0) {
        const email = response.data.emails[0];
        return {
          success: true,
          email: email.email || email,
          phone: response.data.phones && response.data.phones.length > 0 ? response.data.phones[0] : null,
          source: 'rocketreach'
        };
      }

      return {
        success: false,
        email: null,
        source: 'rocketreach'
      };

    } catch (error) {
      console.error('RocketReach API error:', error.message);
      return {
        success: false,
        email: null,
        error: error.message,
        source: 'rocketreach'
      };
    }
  }
}

module.exports = new RocketReachService();