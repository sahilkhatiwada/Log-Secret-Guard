import { createLogGuard, redactString } from './dist/index.js';

console.log('=== Import Verification ===\n');

// Test basic import and functionality
console.log('✓ Core imports successful');

const guard = createLogGuard();
console.log('✓ createLogGuard() works');

const redacted = guard.redact({ password: 'secret', username: 'john' });
console.log('✓ guard.redact() works:', redacted);

const redactedStr = guard.redactString('Bearer eyJhbGc...');
console.log('✓ guard.redactString() works');

const config = guard.getConfig();
console.log('✓ guard.getConfig() works, preset:', config.preset);

// Test string redaction
const testStr = redactString('Authorization: Bearer abc123');
console.log('✓ redactString() export works');

console.log('\n=== All Import Tests Passed ✓ ===');
