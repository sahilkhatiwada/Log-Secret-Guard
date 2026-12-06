import { installConsoleGuard } from '../src/integrations/console';

// Console integration example
console.log('=== Before installing guard ===');
console.log({
  username: 'john',
  password: 'secret123',
  email: 'john@example.com',
});

console.log('\n=== Installing guard ===');
const restore = installConsoleGuard({
  preset: 'default',
});

console.log('=== After installing guard ===');
console.log({
  username: 'john',
  password: 'secret123',
  email: 'john@example.com',
});

console.error({
  errorCode: 'DB_ERROR',
  connectionString: 'postgres://user:password@localhost/db',
});

console.warn('Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U');

console.log('\n=== Restoring original console ===');
restore();

console.log('=== After restoring ===');
console.log({
  username: 'john',
  password: 'secret123',
  email: 'john@example.com',
});
