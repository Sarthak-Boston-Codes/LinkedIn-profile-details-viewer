const emailPattern = require('./services/emailPattern');

async function testPatternMatching() {
  console.log('Testing improved email pattern matching...\n');

  // Test 1: Common company
  console.log('Test 1: Microsoft');
  const result1 = await emailPattern.findEmail('Satya', 'Nadella', 'Microsoft');
  console.log('Result:', result1);
  console.log('');

  // Test 2: Domain directly
  console.log('Test 2: Direct domain');
  const result2 = await emailPattern.findEmail('Tim', 'Cook', 'apple.com');
  console.log('Result:', result2);
  console.log('');

  // Test 3: Extract domain
  console.log('Test 3: Domain extraction');
  const domain = await emailPattern.extractDomain('Google Inc.');
  console.log('Extracted domain:', domain);
  console.log('');

  // Test 4: Generate patterns
  console.log('Test 4: Pattern generation');
  const patterns = emailPattern.generatePatterns('John', 'Smith', 'example.com');
  console.log('Generated patterns:', patterns.slice(0, 10));
}

testPatternMatching();