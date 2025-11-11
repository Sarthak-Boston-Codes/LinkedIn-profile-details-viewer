const accountManager = require('./accountManager');
const { initializeDatabase } = require('./database');

async function testAccountManager() {
  console.log(' Testing Account Manager...\n');

  try {
    // Initialize
    await initializeDatabase();

    // Add some test accounts
    console.log(' Adding test accounts...');
    await accountManager.addAccount('hunter', 'hunter1@temp.com', 'key1', 'First hunter account');
    await accountManager.addAccount('hunter', 'hunter2@temp.com', 'key2', 'Second hunter account');
    await accountManager.addAccount('snov', 'snov1@temp.com', 'key3', 'First snov account');
    console.log('\n');

    // Get account statistics
    console.log(' Account Statistics:');
    const stats = await accountManager.getAccountStats();
    console.log(JSON.stringify(stats, null, 2));
    console.log('\n');

    // Test getting accounts (simulate usage)
    console.log(' Testing account rotation...');
    for (let i = 0; i < 3; i++) {
      const account = await accountManager.getAccount('hunter');
      if (account) {
        await accountManager.markAccountUsed(account.id);
      }
    }
    console.log('\n');

    // Check stats again
    console.log(' Updated Statistics:');
    const updatedStats = await accountManager.getAccountStats();
    console.log(JSON.stringify(updatedStats, null, 2));

    console.log('\n Account Manager test completed!');
    process.exit(0);

  } catch (error) {
    console.error(' Test failed:', error);
    process.exit(1);
  }
}

testAccountManager();