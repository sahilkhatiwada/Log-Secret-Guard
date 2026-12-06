import { createLogGuard } from '../src/index';

// Basic usage example
const guard = createLogGuard();

const userData = {
  username: 'john_doe',
  password: 'my-super-secret-password',
  email: 'john@example.com',
  api_key: 'sk-abc123def456ghi789',
  profile: {
    name: 'John Doe',
    ssn: '123-45-6789', // Will not be redacted unless custom
  },
};

console.log('Original data:');
console.log(userData);

console.log('\nRedacted data:');
const redacted = guard.redact(userData);
console.log(redacted);

// Redacting strings
const authHeader = 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
console.log('\nOriginal auth header:');
console.log(authHeader);

console.log('\nRedacted auth header:');
console.log(guard.redactString(authHeader));
