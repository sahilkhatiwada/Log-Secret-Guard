# Log Secret Guard

<div align="center">

[![npm version](https://img.shields.io/npm/v/log-secret-guard?style=flat-square)](https://www.npmjs.com/package/log-secret-guard)
[![npm downloads](https://img.shields.io/npm/dm/log-secret-guard?style=flat-square)](https://www.npmjs.com/package/log-secret-guard)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg?style=flat-square)](https://github.com/lognix/log-secret-guard/blob/main/LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen?style=flat-square)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/typescript-5.3+-blue?style=flat-square)](https://www.typescriptlang.org)

**Keep secrets out of your logs.**

A lightweight, production-ready Node.js library that automatically detects and redacts sensitive information before it appears in application logs.

[Installation](#installation) • [Documentation](#documentation) • [Examples](#examples) • [API Reference](#api-reference)

</div>

---

## 🎯 Why Log Secret Guard?

Sensitive information leaking into logs is a critical security risk. Passwords, API keys, tokens, and other secrets can expose your systems to unauthorized access or compliance violations.

Log Secret Guard makes it easy to prevent this by:

- 🔒 **Automatically redacts** 20+ sensitive field names
- 🎯 **Pattern detection** for Bearer tokens, JWTs, API keys, AWS credentials, database URLs
- 🔧 **Customizable** with your own fields and patterns
- 📦 **Minimal footprint** - zero core dependencies
- ⚡ **High performance** - patterns compiled once, efficient traversal
- 🛡️ **Secure** - handles circular references, prototype pollution, ReDoS prevention
- 📝 **TypeScript-first** - full type safety and declarations
- 🔌 **Logger integrations** - Pino, Winston, Console
- ✅ **Well-tested** - 75 comprehensive tests

---

## ⚡ Quick Start

### Installation

```bash
# Core library
npm install log-secret-guard

# Optional: Pino integration
npm install log-secret-guard pino

# Optional: Winston integration
npm install log-secret-guard winston
```

### Basic Usage

```typescript
import { createLogGuard } from 'log-secret-guard';

const guard = createLogGuard();

// Redact objects
const data = {
  username: 'john',
  password: 'my-secret-password',
  api_key: 'abc123def456',
};

const redacted = guard.redact(data);
console.log(redacted);
// {
//   username: 'john',
//   password: '[REDACTED]',
//   api_key: '[REDACTED]'
// }
```

```typescript
// Redact strings
const authHeader = 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.example.signature';
const safe = guard.redactString(authHeader);
console.log(safe);
// Authorization: Bearer [REDACTED]
```

---

## 🔌 Logger Integrations

### Pino

```typescript
import pino from 'pino';
import { createPinoRedaction } from 'log-secret-guard/pino';

const logger = pino({
  redact: createPinoRedaction({
    preset: 'default'
  }),
});

logger.info({
  user: 'john',
  password: 'secret123',
  action: 'login',
});
// {"level":30,"user":"john","password":"[REDACTED]","action":"login"}
```

### Winston

```typescript
import winston from 'winston';
import { createWinstonRedaction } from 'log-secret-guard/winston';

const logger = winston.createLogger({
  format: winston.format.combine(
    createWinstonRedaction({
      preset: 'strict'
    }),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()],
});

logger.info({
  password: 'secret123',
  username: 'john',
  database_url: 'postgres://user:pass@localhost/db'
});
// {"password":"[REDACTED]","username":"john","database_url":"[REDACTED]"}
```

### Console

```typescript
import { installConsoleGuard } from 'log-secret-guard/console';

const restore = installConsoleGuard({
  preset: 'default'
});

console.log({
  password: 'secret123',
  username: 'john',
});
// { password: '[REDACTED]', username: 'john' }

// Restore original console
restore();
```

---

## ⚙️ Configuration

### Presets

Choose a preset that matches your security needs:

#### `default` (recommended)

Redacts common credentials and authentication fields:
- password, passwd, secret
- api_key, apiKey, access_token, accessToken
- refresh_token, authorization, bearer
- cookie, session, sessionId
- private_key, database_url, connection_string
- And more...

```typescript
const guard = createLogGuard({ preset: 'default' });
```

#### `strict`

Includes all default redactions plus:
- credentials, credential, payload, data
- Broader pattern detection for secret-like formats
- Base64-encoded data that looks like secrets

```typescript
const guard = createLogGuard({ preset: 'strict' });
```

#### `privacy`

Extends strict with PII masking:
- All strict redactions
- Email addresses
- Phone numbers

```typescript
const guard = createLogGuard({ preset: 'privacy' });
```

### Custom Configuration

```typescript
const guard = createLogGuard({
  preset: 'default',
  replacement: '***',                           // Custom redaction string
  caseSensitive: false,                         // Case-insensitive field matching
  maxDepth: 100,                                // Maximum object nesting depth
  redactEmails: true,                           // Enable email masking
  redactPhoneNumbers: true,                     // Enable phone masking
  fields: ['employeeId', 'internalToken'],      // Custom sensitive fields
  patterns: [
    {
      name: 'stripe-key',
      pattern: /sk_live_[A-Za-z0-9]{24,}/g,
      replacement: '[STRIPE_KEY]',
    }
  ],
});
```

---

## 📚 API Reference

### Core Functions

#### `createLogGuard(options?)`

Creates a configured guard instance.

```typescript
const guard = createLogGuard({
  preset: 'default',
  replacement: '[REDACTED]',
});
```

**Parameters:**
- `options?: LogGuardOptions` - Configuration object (optional)

**Returns:** `LogGuard` instance

---

#### `guard.redact(value, options?)`

Redacts sensitive information from an object or value. The original is never mutated.

```typescript
const data = { password: 'secret', name: 'John' };
const safe = guard.redact(data);
// { password: '[REDACTED]', name: 'John' }
```

**Parameters:**
- `value: unknown` - Any value to redact
- `options?: Partial<LogGuardOptions>` - Runtime configuration overrides

**Returns:** `unknown` - Redacted copy (original unchanged)

---

#### `guard.redactString(value, options?)`

Redacts sensitive patterns from a string.

```typescript
const str = 'Token: Bearer eyJhbGc...';
const safe = guard.redactString(str);
// 'Token: Bearer [REDACTED]'
```

**Parameters:**
- `value: string` - String to redact
- `options?: Partial<LogGuardOptions>` - Runtime overrides

**Returns:** `string` - Redacted string

---

#### `guard.getConfig()`

Returns the current configuration.

```typescript
const config = guard.getConfig();
console.log(config.preset);      // 'default'
console.log(config.replacement); // '[REDACTED]'
```

**Returns:** Configuration object

---

### Configuration Options

```typescript
interface LogGuardOptions {
  // Preset: 'default' | 'strict' | 'privacy'
  preset?: 'default' | 'strict' | 'privacy';

  // Replacement string (default: '[REDACTED]')
  replacement?: string;

  // Additional sensitive field names
  fields?: string[];

  // Custom redaction patterns
  patterns?: CustomRedactionPattern[];

  // Enable email redaction (default: false unless privacy preset)
  redactEmails?: boolean;

  // Enable phone number redaction (default: false unless privacy preset)
  redactPhoneNumbers?: boolean;

  // Case-sensitive field matching (default: false)
  caseSensitive?: boolean;

  // Maximum object depth to traverse (default: 100)
  maxDepth?: number;

  // Callback when a secret is detected
  onDetection?: (detection: DetectionInfo) => void;
}
```

---

### Integration Functions

#### Pino

```typescript
// Approach 1: Native redaction
createPinoRedaction(options?: LogGuardOptions)

// Approach 2: Serializer
createPinoSerializer(options?: LogGuardOptions)
```

#### Winston

```typescript
// Approach 1: Format
createWinstonRedaction(options?: LogGuardOptions)

// Approach 2: Formatter
createWinstonFormatter(options?: LogGuardOptions)
```

#### Console

```typescript
// Install console guard
installConsoleGuard(options?: LogGuardOptions): () => void

// Check if installed
isConsoleGuardInstalled(): boolean

// Uninstall
uninstallConsoleGuard(): void
```

---

## 🎯 Sensitive Fields Detected

### Default Fields
password, passwd, secret, api_key, apiKey, access_token, accessToken, refresh_token, refreshToken, bearer, authorization, cookie, set-cookie, session, sessionId, session_id, private_key, privateKey, database_url, databaseUrl, connection_string, connectionString, db_password, dbPassword, client_secret, clientSecret, client_id, jwt, token

### Strict Mode Additions
credentials, credential, payload, data, sensitive, config, configuration

### Patterns Detected
- Bearer tokens: `Bearer eyJ...`
- JWTs: Properly formatted JWT strings
- API keys: `api_key=...` format
- AWS keys: `AKIA` prefix + 16 alphanumerics
- Private keys: `-----BEGIN RSA/DSA/EC/OPENSSH PRIVATE KEY-----`
- Database URLs: Passwords in connection strings

---

## 📖 Examples

### Express.js

```typescript
import express from 'express';
import { createLogGuard } from 'log-secret-guard';

const app = express();
const guard = createLogGuard();

app.use((req, res, next) => {
  const redactedBody = guard.redact(req.body);
  console.log('Request:', redactedBody);
  next();
});
```

### Custom Fields

```typescript
const guard = createLogGuard({
  fields: ['internalId', 'machineKey', 'serviceToken'],
});

const config = {
  serviceToken: 'secret-token-123',
  environment: 'production',
};

console.log(guard.redact(config));
// { serviceToken: '[REDACTED]', environment: 'production' }
```

### Custom Patterns

```typescript
const guard = createLogGuard({
  patterns: [
    {
      name: 'stripe-key',
      pattern: /sk_live_[A-Za-z0-9]{24,}/g,
      replacement: '[STRIPE_KEY]',
    }
  ],
});

const log = 'Payment with key sk_live_abc123def456ghi789';
console.log(guard.redactString(log));
// 'Payment with key [STRIPE_KEY]'
```

### TypeScript

```typescript
import {
  createLogGuard,
  LogGuard,
  LogGuardOptions,
  CustomRedactionPattern,
} from 'log-secret-guard';

const options: LogGuardOptions = {
  preset: 'strict',
  redactEmails: true,
};

const guard: LogGuard = createLogGuard(options);

const data: Record<string, unknown> = {
  password: 'secret',
  email: 'user@example.com',
};

const redacted: unknown = guard.redact(data);
```

---

## ⚡ Performance

Log Secret Guard is optimized for logging pipelines:

- **Patterns compiled once** during initialization
- **Efficient traversal** with WeakMap circular reference tracking
- **Minimal allocations** - no unnecessary cloning of primitives
- **Configurable depth limits** to prevent stack overflow

**Typical Performance:**
- Small objects (< 10 properties): ~0.1ms
- Medium objects (50-100 properties): ~0.5ms
- Large objects (1000+ properties): ~5-10ms

---

## 🛡️ Security

### What It Protects

✓ Common credential field names  
✓ Bearer token patterns  
✓ JWT-like token detection  
✓ AWS access key detection  
✓ Private key block redaction  
✓ Database connection strings  
✓ Email addresses (privacy preset)  
✓ Phone numbers (privacy preset)  

### What It Does NOT Do

✗ Detect all possible secret formats (new patterns emerge constantly)  
✗ Prevent secrets from being logged if the application code doesn't use the guard  
✗ Sanitize historical logs already containing secrets  
✗ Protect against intentional data exfiltration  
✗ Replace proper secret management (use environment variables, vaults, KMS)  

### Best Practices

1. **Don't log secrets** - Avoid passing secrets to log functions in the first place
2. **Use environment variables** - Store all credentials outside your codebase
3. **Rotate secrets regularly** - Especially if any were accidentally logged
4. **Monitor logs** - Use Log Secret Guard as one layer in defense-in-depth
5. **Keep updated** - New pattern detections are added regularly

---

## 🧪 Testing

This package includes:
- **75 comprehensive tests** covering all features
- **Edge case tests** for circular references, large objects, special characters
- **Security tests** for prototype pollution, ReDoS prevention
- **Integration tests** for Pino, Winston, Console
- **100% passing tests** in every test run

```bash
npm test                # Run all tests
npm run type-check      # TypeScript type checking
npm run lint            # ESLint validation
```

---

## 📦 TypeScript Support

Full TypeScript support with strict mode enabled:

```typescript
import type {
  LogGuard,
  LogGuardOptions,
  CustomRedactionPattern,
  DetectionInfo,
} from 'log-secret-guard';
```

All types are exported and documented.

---

## 🤝 Contributing

Contributions are welcome! This project is maintained by the Lognix team.

Areas for contribution:
- Additional logger integrations
- New pattern detections
- Performance optimizations
- Documentation improvements
- Bug reports and fixes

---

## 📜 License

MIT © [Lognix](https://github.com/lognix)

---

## 🗺️ Roadmap

### v1.1 (Planned)
- Browser support
- Bunyan integration
- Morgan middleware integration
- Performance optimizations

### v1.2 (Planned)
- ML-based secret detection
- Real-time pattern learning
- Monitoring dashboard

### v2.0 (Planned)
- HashiCorp Vault integration
- AWS Secrets Manager integration
- CLI tool for log file scanning
- Git pre-commit hooks

---

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/lognix/log-secret-guard/issues)
- **Discussions:** [GitHub Discussions](https://github.com/lognix/log-secret-guard/discussions)
- **Documentation:** [Full docs](https://github.com/lognix/log-secret-guard)

---

## 🙏 Acknowledgments

Built by the Lognix team with ❤️ for security.

**Keep your logs secure. Keep your secrets safe.** 🔐

---

<div align="center">

Made with ❤️ by [Lognix](https://github.com/lognix)

[⬆ Back to top](#log-secret-guard)

</div>
