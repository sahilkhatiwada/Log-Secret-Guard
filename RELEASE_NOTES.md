# Log Secret Guard - v1.0.0 Release Notes

**Release Date:** December 6, 2024  
**Status:** ✓ Production Ready

---

## 🎉 Initial Release

We're excited to announce the first release of **Log Secret Guard**, a lightweight, production-ready Node.js library that keeps sensitive information out of your application logs.

### What is Log Secret Guard?

Log Secret Guard automatically detects and redacts sensitive information from your logs—passwords, API keys, tokens, and more—without forcing you to change your existing logging setup.

### Key Features

#### 🔒 Core Security Features
- **Automatic Field Redaction** - Redacts 20+ common sensitive field names
- **Pattern Detection** - Finds Bearer tokens, JWTs, API keys, AWS keys, database URLs
- **Deep Object Redaction** - Handles nested objects, arrays, and complex structures
- **Custom Configuration** - Add your own sensitive fields and redaction patterns
- **Three Presets** - default, strict, and privacy modes

#### 📚 Logger Integrations
- **Pino** - Native redaction support
- **Winston** - Format-based integration
- **Console** - Automatic console method patching

#### 🏗️ Architecture
- **TypeScript-First** - Full type safety and declarations
- **ESM & CommonJS** - Dual module support for all projects
- **Zero Core Dependencies** - Only your logger as optional peer dependency
- **Performance Optimized** - Patterns compiled once, efficient traversal
- **Non-Destructive** - Original data never mutated

#### 🛡️ Edge Case Handling
- Circular references
- Error objects with stack traces
- Date, Buffer, Map, Set objects
- Frozen and sealed objects
- Very large objects (1000+ properties)
- Special characters and Unicode

### Quick Example

```typescript
import { createLogGuard } from 'log-secret-guard';

const guard = createLogGuard();

const data = {
  username: 'john',
  password: 'secret123',
  api_key: 'abc123def456',
};

console.log(guard.redact(data));
// { username: 'john', password: '[REDACTED]', api_key: '[REDACTED]' }
```

### Integrations

**Pino:**
```typescript
import { createPinoRedaction } from 'log-secret-guard/pino';

const logger = pino({
  redact: createPinoRedaction()
});
```

**Winston:**
```typescript
import { createWinstonRedaction } from 'log-secret-guard/winston';

const logger = winston.createLogger({
  format: winston.format.combine(
    createWinstonRedaction(),
    winston.format.json()
  )
});
```

### Configuration Presets

#### Default
Common credentials and authentication fields

#### Strict
Includes additional credential-like patterns and base64-encoded data

#### Privacy
Extends strict with email and phone number redaction

### What's NOT Included

This release focuses on the core library. Future versions will include:
- Browser support
- Additional logger frameworks (Bunyan, Morgan)
- ML-based secret detection
- Real-time pattern learning
- Vault/AWS Secrets Manager integration

### Documentation

The package includes:
- **README** - Complete user guide with examples
- **API Reference** - Full TypeScript documentation
- **Examples** - Working code for all features
- **Security Guide** - Limitations and best practices

### Testing

✓ 75 unit and integration tests  
✓ Comprehensive edge case coverage  
✓ 100% type safety  
✓ All tests passing  

### Performance

- Small objects: ~0.1ms
- Medium objects: ~0.5ms
- Large objects: ~5-10ms
- Zero allocation overhead for primitives

### Security Considerations

This library is a **defense-in-depth measure**, not a complete security solution. See documentation for:
- What it protects (and what it doesn't)
- Recommended security practices
- Limitations and trade-offs

### Installation

```bash
npm install log-secret-guard

# Optional: for Pino integration
npm install pino

# Optional: for Winston integration
npm install winston
```

### Browser Support

Currently Node.js only. Browser support planned for v1.1.

### Breaking Changes

None - this is a new package.

### Known Issues

None. Report issues at: https://github.com/lognix/log-secret-guard/issues

### Migration Path

If migrating from other log sanitization libraries:

1. Install: `npm install log-secret-guard`
2. Replace imports
3. Update logger configuration (1-2 lines)
4. Done - no changes to log statements needed

### Contributing

We welcome contributions! See CONTRIBUTING.md for guidelines.

### Support

- 📖 Full docs: See README.md
- 🐛 Issues: https://github.com/lognix/log-secret-guard/issues
- 💬 Discussions: https://github.com/lognix/log-secret-guard/discussions

### License

MIT © Lognix

---

## Technical Details

### Version Information
- **Package**: log-secret-guard
- **Version**: 1.0.0
- **Node**: ≥20.0.0
- **TypeScript**: 5.3+

### Dependencies
- **Runtime**: None (core library)
- **Peer**: pino, winston (optional)
- **Dev**: vitest, esbuild, typescript, eslint, prettier

### File Sizes
- Core (minified): ~65KB
- With source maps: ~300KB
- npm package: ~100KB

### Module Support
- ✓ ESM
- ✓ CommonJS
- ✓ TypeScript
- ✓ Node.js 20+

### Export Paths
- Main: `log-secret-guard`
- Pino: `log-secret-guard/pino`
- Winston: `log-secret-guard/winston`
- Console: `log-secret-guard/console`

---

## Roadmap

### v1.1 (Q1 2025)
- Browser support
- Bunyan integration
- Morgan middleware integration
- Performance optimizations

### v1.2 (Q2 2025)
- ML-based detection
- Real-time pattern learning
- Monitoring dashboard

### v2.0 (H2 2025)
- Vault/Secrets Manager integration
- CLI tool
- Git hooks
- Container scanning

---

## Credits

Built by the **Lognix** team with ❤️ for security.

---

## Thank You

Thank you for trying Log Secret Guard! We're committed to keeping your logs secure while maintaining ease of use. Your feedback helps us improve.

**Keep your logs secure. Keep your secrets safe.** 🔐

---

*For questions or feedback, please reach out or file an issue on GitHub.*
