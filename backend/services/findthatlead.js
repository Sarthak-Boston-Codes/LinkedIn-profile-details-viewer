const axios = require('axios');

class FindThatLeadService {
  constructor() {
    this.baseURL = 'https://api.findthatlead.com/v1';
  }

  /**
   * Find email using FindThatLead API
   */
  async findEmail(firstName, lastName, domain, apiKey) {
    try {
      const response = await axios.get(`${this.baseURL}/getEmail`, {
        params: {
          first_name: firstName,
          last_name: lastName,
          domain: domain,
          key: apiKey
        },
        timeout: 10000
      });

      if (response.data && response.data.email) {
        return {
          success: true,
          email: response.data.email,
          source: 'findthatlead'
        };
      }

      return {
        success: false,
        email: null,
        source: 'findthatlead'
      };

    } catch (error) {
      console.error('FindThatLead API error:', error.message);
      return {
        success: false,
        email: null,
        error: error.message,
        source: 'findthatlead'
      };
    }
  }
}

module.exports = new FindThatLeadService();