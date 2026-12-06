import pino from 'pino';
import { createPinoRedaction } from '../src/integrations/pino';

// Pino integration example
const logger = pino({
  redact: createPinoRedaction({
    preset: 'strict',
    redactEmails: true,
  }),
});

logger.info(
  {
    userId: 'user123',
    email: 'user@example.com',
    apiKey: 'sk-secret123',
    action: 'login',
  },
  'User authenticated'
);

logger.error(
  {
    error: 'Database connection failed',
    connectionString: 'postgres://user:password@localhost:5432/db',
    password: 'db-secret',
  },
  'Connection error'
);

logger.warn(
  {
    jwtToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
  },
  'Token expiring soon'
);
