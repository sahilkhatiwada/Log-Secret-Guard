# Bunyan Integration Guide - v1.1.0

## Overview

The Bunyan integration in log-secret-guard v1.1.0 provides automatic log redaction for Bunyan logger streams, enabling secure logging of sensitive data in production environments.

## Features

- **Stream Integration**: Drop-in redaction stream for Bunyan loggers
- **Child Logger Support**: Redaction for child loggers with custom fields
- **Ring Buffer Handler**: Circular buffer with automatic redaction
- **Full Object Redaction**: Deep redaction of nested log records
- **Performance Optimized**: Minimal overhead on logging operations

## Installation

```bash
npm install log-secret-guard@1.1.0 bunyan
```

## Usage

### Basic Stream Integration

```typescript
import bunyan from 'bunyan';
import { createBunyanStream } from 'log-secret-guard/bunyan';

const logger = bunyan.createLogger({
  name: 'myapp',
  streams: [{
    stream: createBunyanStream({
      preset: 'default'
    })
  }]
});

// Logs are automatically redacted
logger.info({ password: 'secret123' });
// Output: { level: 30, msg: 'undefined', password: '[REDACTED]', hostname: ... }
```

### Child Logger with Redaction

```typescript
import { createBunyanChild } from 'log-secret-guard/bunyan';

const parentLogger = bunyan.createLogger({ name: 'app' });

const childLogger = createBunyanChild(parentLogger, {
  fields: ['userId', 'sessionId'],
  preset: 'sensitive'
});

childLogger.info({ userId: 123, token: 'secret' });
// Output: { userId: '[REDACTED]', token: '[REDACTED]' }
```

### Ring Buffer with Redaction

```typescript
import { createBunyanRingBuffer } from 'log-secret-guard/bunyan';

const ringBuffer = createBunyanRingBuffer(100, {
  preset: 'default'
});

// Add logs to the ring buffer
ringBuffer.write({ password: 'secret', msg: 'login attempt' });

// Retrieve redacted logs
const logs = ringBuffer.getRecords();
console.log(logs[0]); // { password: '[REDACTED]', msg: 'login attempt' }

// Clear the buffer
ringBuffer.clear();
```

### Multiple Streams

```typescript
const logger = bunyan.createLogger({
  name: 'myapp',
  streams: [
    {
      type: 'stream',
      stream: createBunyanStream({
        preset: 'default'
      })
    },
    {
      type: 'raw',
      stream: createBunyanRingBuffer(100)
    }
  ]
});

logger.info({ status: 'active', password: 'secret' });
// Both streams automatically redact sensitive data
```

### Custom Field Redaction

```typescript
const logger = bunyan.createLogger({
  name: 'api',
  streams: [{
    stream: createBunyanStream({
      fields: ['apiKey', 'bearerToken', 'internalId', 'nonce']
    })
  }]
});

logger.error({
  apiKey: 'sk_live_xyz123',
  bearerToken: 'token_abc',
  internalId: 'internal_xyz',
  error: 'Connection failed'
});
// Output: All sensitive fields redacted, error message preserved
```

### Pattern-Based Redaction

```typescript
const logger = bunyan.createLogger({
  name: 'payments',
  streams: [{
    stream: createBunyanStream({
      patterns: [
        {
          name: 'credit-card',
          pattern: /\d{4}-\d{4}-\d{4}-\d{4}/g,
          replacement: '[CARD]'
        },
        {
          name: 'ssn',
          pattern: /\d{3}-\d{2}-\d{4}/g,
          replacement: '[SSN]'
        }
      ]
    })
  }]
});
```

## Configuration Options

```typescript
interface BunyanIntegrationOptions extends LogGuardOptions {
  // Core options (from LogGuardOptions)
  preset?: 'default' | 'sensitive' | 'strict';
  fields?: string[];
  patterns?: Pattern[];
  
  // Stream-specific options
  bufferSize?: number;
  flushInterval?: number;
}
```

## Best Practices

### 1. Use Presets for Different Environments

```typescript
// Development
const devLogger = bunyan.createLogger({
  streams: [{
    stream: createBunyanStream({ preset: 'default' })
  }]
});

// Production
const prodLogger = bunyan.createLogger({
  streams: [{
    stream: createBunyanStream({ preset: 'strict' })
  }]
});
```

### 2. Combine with Log Levels

```typescript
const logger = bunyan.createLogger({
  name: 'app',
  level: bunyan.INFO,
  streams: [{
    stream: createBunyanStream({ preset: 'sensitive' }),
    level: bunyan.DEBUG
  }]
});

// Higher sensitivity for INFO+ logs
```

### 3. Use Child Loggers for Context

```typescript
const requestLogger = logger.child({
  requestId: uuid(),
  userId: req.user.id
});

requestLogger.info({ action: 'login', password: 'secret' });
// All logs include context, sensitive fields redacted
```

### 4. Monitor Ring Buffer Size

```typescript
const ringBuffer = createBunyanRingBuffer(50); // Keep last 50 logs

setInterval(() => {
  const records = ringBuffer.getRecords();
  console.log(`Current buffer: ${records.length} logs`);
}, 60000); // Check every minute
```

## Performance Considerations

### Throughput

- **Simple logs**: > 10,000 ops/sec
- **Complex logs**: > 1,000 ops/sec
- **Deep nesting**: > 500 ops/sec

### Memory

- Ring buffer: ~10KB per 100 logs
- Stream: Minimal overhead (< 1KB)
- Child logger: Negligible overhead

### Optimization Tips

1. Use presets for better performance
2. Limit ring buffer size for long-running processes
3. Clear ring buffer periodically in production
4. Avoid deeply nested objects in logs

## Error Handling

```typescript
const logger = bunyan.createLogger({
  name: 'app',
  streams: [{
    stream: createBunyanStream({
      preset: 'default',
      onError: (error) => {
        console.error('Redaction error:', error);
        // Continue with original log if redaction fails
      }
    })
  }]
});
```

## Debugging

Enable debug mode to see redaction details:

```typescript
const logger = bunyan.createLogger({
  name: 'app',
  streams: [{
    stream: createBunyanStream({
      preset: 'default',
      debug: true
    })
  }]
});

// Logs will include redaction trace information
```

## Migration Guide

### From Winston to Bunyan

```typescript
// Before (Winston)
logger.info(metadata);

// After (Bunyan + log-secret-guard)
const bunyanLogger = bunyan.createLogger({
  streams: [{
    stream: createBunyanStream()
  }]
});

bunyanLogger.info(metadata);
// Same redaction, Bunyan's structured logging
```

## Examples

For complete working examples, see:
- `examples/bunyan.ts` - Basic setup
- `examples/bunyan-child.ts` - Child logger patterns
- `examples/bunyan-ringbuffer.ts` - Ring buffer usage
- `examples/bunyan-advanced.ts` - Advanced configurations

## Troubleshooting

### Logs not being redacted

1. Verify preset is set: `preset: 'default'`
2. Check field names are in lowercase in options
3. Ensure stream is used in Bunyan config

### Performance issues

1. Reduce ring buffer size
2. Use presets instead of custom patterns
3. Avoid logging very large objects

### Memory leaks

1. Clear ring buffer periodically
2. Limit child logger creation
3. Use garbage collection hints

## Related Documentation

- [Main README](../README.md)
- [Browser Guide](./BROWSER_GUIDE.md)
- [Morgan Guide](./MORGAN_GUIDE.md)
- [Performance Guide](./PERFORMANCE_GUIDE.md)

</content>
</invoke>