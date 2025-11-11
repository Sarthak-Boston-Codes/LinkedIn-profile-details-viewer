const aggregator = require('./aggregator');
const { initializeDatabase } = require('./database');
const accountManager = require('./accountManager');

async function testAggregator() {
  console.log('Testing Result Aggregator...\n');

  try {
    // Initialize database
    await initializeDatabase();

    // Add some test accounts (use fake API keys for now)
    console.log('Adding test accounts...');
    await accountManager.addAccount('hunter', 'test-hunter@temp.com', 'fake_key_123', 'Test');
    await accountManager.addAccount('snov', 'test-snov@temp.com', 'fake_key_456', 'Test');
    console.log('');

    // Test 1: Search for a contact
    console.log('=== Test 1: Find Contact ===');
    const result1 = await aggregator.findContact('John', 'Smith', 'Google');
    console.log('Result:', JSON.stringify(result1, null, 2));
    console.log('');

    // Test 2: Get statistics
    console.log('=== Test 2: Get Statistics ===');
    const stats = await aggregator.getStats();
    console.log('Stats:', JSON.stringify(stats, null, 2));
    console.log('');

    // Test 3: Try pattern matching directly
    console.log('=== Test 3: Pattern Matching ===');
    const emailPattern = require('./services/emailPattern');
    const patterns = emailPattern.generatePatterns('jane', 'doe', 'example.com');
    console.log('Generated patterns:', patterns);

    console.log('\nAggregator test completed!');
    process.exit(0);

  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

testAggregator();