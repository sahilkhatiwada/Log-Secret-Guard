# Browser Support Guide - v1.1.0

## Overview

The browser support in log-secret-guard v1.1.0 enables client-side log redaction for web applications.

## Features

- **UMD + ESM Builds**: Compatible with all modern browsers
- **Console Integration**: Automatically redacts console.log, console.error, etc.
- **Storage Cleaning**: Removes sensitive data from localStorage/sessionStorage
- **WebSocket Support**: Redacts data in WebSocket messages
- **React DevTools**: Integrates with React DevTools for debugging

## Installation

```bash
npm install log-secret-guard@1.1.0
```

## Usage

### Basic Console Redaction

```typescript
import createBrowserGuard from 'log-secret-guard/browser';

const guard = createBrowserGuard({
  preset: 'default',
  enableConsoleRedaction: true
});

// All console logs automatically redacted
console.log({ password: 'secret123' });
// Output: { password: '[REDACTED]' }
```

### Storage Cleaning

```typescript
const guard = createBrowserGuard({
  cleanLocalStorage: true,
  cleanSessionStorage: true
});

// Automatically removes sensitive keys from storage
// Keys with 'password', 'token', 'secret' are removed
```

### Custom Configuration

```typescript
const guard = createBrowserGuard({
  fields: ['apiKey', 'bearerToken', 'sessionId'],
  patterns: [{
    name: 'custom-secret',
    pattern: /secret_[a-z0-9]+/gi,
    replacement: '[SECRET]'
  }]
});
```

## Browser Compatibility

- Chrome/Edge 60+
- Firefox 55+
- Safari 11+
- IE 11 (via polyfills)

## Performance

- Minimal overhead (< 1ms per redaction)
- Efficient regex caching
- No memory leaks with WeakMaps

## Security

- All sensitive data redacted before transmission
- LocalStorage/SessionStorage cleaned on load
- Console history filtered

## Examples

See `examples/browser.ts` for complete examples.
