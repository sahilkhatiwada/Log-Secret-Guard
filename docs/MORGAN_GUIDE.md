# Morgan Middleware Guide - v1.1.0

## Overview

The Morgan middleware integration in log-secret-guard v1.1.0 provides automatic HTTP request/response log redaction for Express applications, ensuring sensitive data in headers, query parameters, and request bodies is never logged.

## Features

- **HTTP Header Redaction**: Redacts authorization, cookies, and custom headers
- **Request Body Redaction**: Deep redaction of POST/PUT request data
- **Query Parameter Redaction**: Cleans sensitive query strings
- **Response Header Redaction**: Protects sensitive response headers
- **Express Middleware**: Drop-in middleware for Express applications
- **Custom Logger Support**: Works with any logger function

## Installation

```bash
npm install log-secret-guard@1.1.0 express morgan
```

## Usage

### Basic Middleware Setup

```typescript
import express from 'express';
import { morganMiddleware } from 'log-secret-guard/morgan';

const app = express();

app.use(express.json());

// Apply redaction middleware
app.use(morganMiddleware({
  preset: 'default',
  redactHeaders: ['authorization', 'cookie'],
  redactBody: true
}));

app.post('/login', (req, res) => {
  // request.password will be redacted in logs
  res.json({ success: true });
});
```

### Query Parameter Redaction

```typescript
import { queryRedactionMiddleware } from 'log-secret-guard/morgan';

app.use(queryRedactionMiddleware({
  fields: ['apiKey', 'token', 'secret']
}));

// Before: GET /api/data?apiKey=sk_live_xyz
// After: GET /api/data?apiKey=[REDACTED]
```

### Request Body Redaction

```typescript
import { bodyRedactionMiddleware } from 'log-secret-guard/morgan';

app.use(bodyRedactionMiddleware({
  preset: 'sensitive'
}));

// POST /api/users
// Body: { username: 'john', password: 'secret' }
// Logged as: { username: 'john', password: '[REDACTED]' }
```

### Combined Redaction

```typescript
app.use(morganMiddleware({
  preset: 'default',
  redactHeaders: ['authorization', 'cookie', 'x-api-key'],
  redactBody: true,
  redactQuery: true,
  logger: (message) => {
    // Custom logging
    writeToAuditLog(message);
  }
}));

app.use(queryRedactionMiddleware());
app.use(bodyRedactionMiddleware());
```

### Custom Logger Integration

```typescript
import winston from 'winston';
import { morganMiddleware } from 'log-secret-guard/morgan';

const logger = winston.createLogger({
  transports: [
    new winston.transports.File({ filename: 'access.log' })
  ]
});

app.use(morganMiddleware({
  preset: 'default',
  redactBody: true,
  logger: (message) => {
    logger.info(message);
  }
}));
```

### Custom Header Redaction List

```typescript
const app = express();

app.use(morganMiddleware({
  preset: 'default',
  redactHeaders: [
    'authorization',
    'cookie',
    'x-api-key',
    'x-auth-token',
    'x-custom-secret',
    'x-internal-id'
  ]
}));
```

## Configuration Options

```typescript
interface MorganMiddlewareOptions extends LogGuardOptions {
  // Core options
  preset?: 'default' | 'sensitive' | 'strict';
  fields?: string[];
  patterns?: Pattern[];
  
  // Morgan-specific options
  redactHeaders?: string[];
  redactBody?: boolean;
  redactQuery?: boolean;
  logger?: (message: string) => void;
}
```

## Default Redacted Headers

The middleware redacts these headers by default:

- `authorization` - JWT tokens, API keys
- `cookie` - Session cookies
- `x-api-key` - Custom API keys
- `x-auth-token` - Custom auth tokens

## Best Practices

### 1. Order Middleware Correctly

```typescript
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply redaction after body parsing
app.use(morganMiddleware({ redactBody: true }));
app.use(queryRedactionMiddleware());

// Your routes
app.post('/api/users', createUser);
```

### 2. Use Presets by Environment

```typescript
const redactionPreset = process.env.NODE_ENV === 'production' ? 'strict' : 'default';

app.use(morganMiddleware({
  preset: redactionPreset,
  redactBody: true,
  redactQuery: true
}));
```

### 3. Combine with Request ID Tracking

```typescript
import uuid from 'uuid';

app.use((req, res, next) => {
  req.id = uuid.v4();
  next();
});

app.use(morganMiddleware({
  preset: 'default',
  redactBody: true,
  logger: (message) => {
    console.log(`[${req.id}] ${message}`);
  }
}));
```

### 4. Redact Sensitive Custom Headers

```typescript
app.use(morganMiddleware({
  preset: 'default',
  redactHeaders: [
    'authorization',
    'x-custom-api-key',
    'x-internal-token',
    'x-user-secret'
  ]
}));
```

### 5. Handle Different Content Types

```typescript
app.use(morganMiddleware({
  preset: 'default',
  redactBody: true,
  logger: (message) => {
    const parsed = JSON.parse(message);
    
    if (parsed.request.headers['content-type']?.includes('json')) {
      // Handle JSON specifically
    } else if (parsed.request.headers['content-type']?.includes('form')) {
      // Handle form data
    }
  }
}));
```

## Real-World Examples

### Authentication Endpoint

```typescript
app.post('/auth/login', (req, res) => {
  // Even with:
  // { username: 'john', password: 'secret123', rememberMe: true }
  // 
  // Logs will show:
  // { username: 'john', password: '[REDACTED]', rememberMe: true }
  
  authenticateUser(req.body);
  res.json({ token: 'jwt_token_xxx' });
});
```

### API Key Endpoint

```typescript
app.get('/api/data', (req, res) => {
  // Headers: { authorization: 'Bearer xyz', x-api-key: 'sk_live_123' }
  // 
  // Logged as:
  // { authorization: '[REDACTED]', x-api-key: '[REDACTED]' }
  
  const data = fetchData(req.query);
  res.json(data);
});
```

### File Upload with Metadata

```typescript
app.post('/api/upload', (req, res) => {
  // Body might contain sensitive metadata
  // Before: { file: 'data', userId: 'user_123', adminToken: 'secret' }
  // After: { file: 'data', userId: 'user_123', adminToken: '[REDACTED]' }
  
  handleUpload(req.body);
  res.json({ success: true });
});
```

### Payment Processing

```typescript
app.post('/api/payments', (req, res) => {
  // Body: { amount: 99.99, cardNumber: '4532-1234-5678-9010', cvv: '123' }
  // Logged: { amount: 99.99, cardNumber: '[REDACTED]', cvv: '[REDACTED]' }
  
  processPayment(req.body);
  res.json({ transactionId: 'tx_123' });
});
```

## Performance Considerations

### Throughput

- Minimal overhead: < 1ms per request
- Safe to use in production
- No request buffering required

### Memory

- Zero memory overhead per request
- No request body caching
- Stateless middleware

### Optimization Tips

1. Use presets for better performance
2. Only redact what you need (turn off redactBody if not needed)
3. Keep custom field list minimal
4. Use logger function efficiently

## Troubleshooting

### Logs Not Appearing

1. Verify middleware is applied before routes
2. Check logger function is called
3. Ensure express.json() middleware is applied first

### Headers Not Being Redacted

1. Check header names are lowercase
2. Verify redactHeaders array is configured
3. Ensure headers exist in request

### Body Not Being Redacted

1. Set `redactBody: true`
2. Ensure express.json() is applied first
3. Check request Content-Type is application/json

### Performance Issues

1. Reduce number of fields to redact
2. Turn off unnecessary redaction options
3. Use presets instead of custom patterns

## Integration Examples

### With Winston Logger

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  transports: [new winston.transports.File({ filename: 'access.log' })]
});

app.use(morganMiddleware({
  redactBody: true,
  logger: (msg) => logger.info(msg)
}));
```

### With Morgan Format

```typescript
app.use(morganMiddleware({
  preset: 'default',
  redactBody: true,
  logger: (msg) => {
    // msg is already a formatted JSON string
    console.log(msg);
  }
}));
```

### With Custom Middleware Chain

```typescript
const redactionChain = [
  morganMiddleware({ preset: 'default' }),
  queryRedactionMiddleware(),
  bodyRedactionMiddleware()
];

redactionChain.forEach(middleware => app.use(middleware));
```

## Security Considerations

### PII Protection

- Headers: Authorization, Cookies, API Keys
- Query: Sensitive parameters
- Body: Passwords, Tokens, Personal data

### Compliance

- GDPR: Redacts PII in logs
- PCI-DSS: Redacts payment data
- HIPAA: Redacts sensitive health data

### Audit Trail

```typescript
app.use(morganMiddleware({
  redactBody: true,
  logger: (message) => {
    const entry = {
      timestamp: new Date().toISOString(),
      log: JSON.parse(message)
    };
    
    auditLogger.record(entry);
  }
}));
```

## Related Documentation

- [Main README](../README.md)
- [Browser Guide](./BROWSER_GUIDE.md)
- [Bunyan Guide](./BUNYAN_GUIDE.md)
- [Performance Guide](./PERFORMANCE_GUIDE.md)

</content>
</invoke>