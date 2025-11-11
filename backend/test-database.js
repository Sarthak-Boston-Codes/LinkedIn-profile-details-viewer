const { initializeDatabase, dbOperations } = require('./database');

async function testDatabase() {
  console.log(' Starting database test...\n');

  try {
    // Initialize database
    await initializeDatabase();
    console.log('\n Database initialized successfully!\n');

    // Test adding an account
    console.log(' Testing account creation...');
    const accountId = await dbOperations.addAccount(
      'hunter',
      'test@tempmail.com',
      'test_api_key_123',
      25,
      'Test account'
    );
    console.log(` Account created with ID: ${accountId}\n`);

    // Test retrieving accounts
    console.log(' Testing account retrieval...');
    const accounts = await dbOperations.getAllAccounts();
    console.log(' Found accounts:', accounts);
    console.log('\n');

    // Test getting next available account
    console.log(' Testing smart rotation...');
    const nextAccount = await dbOperations.getNextAccount('hunter');
    console.log(' Next available account:', nextAccount);
    console.log('\n');

    console.log(' All tests passed! Database is working correctly.');
    process.exit(0);

  } catch (error) {
    console.error(' Test failed:', error);
    process.exit(1);
  }
}

testDatabase();