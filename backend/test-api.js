const axios = require('axios');

async function testAPI() {
  const baseURL = 'http://localhost:3000';

  try {
    // Test 1: Health check
    console.log('Test 1: Health check');
    const health = await axios.get(`${baseURL}/health`);
    console.log('Response:', health.data);
    console.log('');

    // Test 2: Get stats
    console.log('Test 2: Get statistics');
    const stats = await axios.get(`${baseURL}/api/stats`);
    console.log('Response:', JSON.stringify(stats.data, null, 2));
    console.log('');

    // Test 3: Find contact
    console.log('Test 3: Find contact');
    const contact = await axios.post(`${baseURL}/api/find-contact`, {
      firstName: 'Elon',
      lastName: 'Musk',
      company: 'Tesla'
    });
    console.log('Response:', JSON.stringify(contact.data, null, 2));
    console.log('');

    // Test 4: Get accounts
    console.log('Test 4: Get all accounts');
    const accounts = await axios.get(`${baseURL}/api/accounts`);
    console.log('Response:', JSON.stringify(accounts.data, null, 2));

    console.log('\nAll API tests passed!');

  } catch (error) {
    console.error('API test failed:', error.message);
  }
}

testAPI();