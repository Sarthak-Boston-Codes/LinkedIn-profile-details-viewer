const axios = require('axios');

class GetProspectService {
  constructor() {
    this.baseURL = 'https://api.getprospect.com/public/v1';
  }

  /**
   * Find email using GetProspect API
   */
  async findEmail(firstName, lastName, company, apiKey) {
    try {
      const response = await axios.post(
        `${this.baseURL}/search/person`,
        {
          first_name: firstName,
          last_name: lastName,
          company: company
        },
        {
          headers: {
            'X-Api-Key': apiKey,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (response.data && response.data.results && response.data.results.length > 0) {
        const person = response.data.results[0];
        return {
          success: true,
          email: person.email || null,
          phone: person.phone || null,
          source: 'getprospect'
        };
      }

      return {
        success: false,
        email: null,
        source: 'getprospect'
      };

    } catch (error) {
      console.error('GetProspect API error:', error.message);
      return {
        success: false,
        email: null,
        error: error.message,
        source: 'getprospect'
      };
    }
  }
}

module.exports = new GetProspectService();