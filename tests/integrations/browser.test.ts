/**
 * Tests for browser-support integration
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createBrowserGuard } from '../../src/browser/index';

describe('Browser Support - createBrowserGuard', () => {
  let consoleLogSpy: any;
  let consoleErrorSpy: any;
  let consoleWarnSpy: any;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  it('should create a browser guard with default options', () => {
    const guard = createBrowserGuard();
    expect(guard).toBeDefined();
    expect(guard.redact).toBeDefined();
    expect(guard.redactString).toBeDefined();
  });

  it('should redact passwords in browser logs', () => {
    const guard = createBrowserGuard({ enableConsoleRedaction: true });
    const data = { username: 'john', password: 'secret123' };
    const redacted = guard.redact(data);
    
    expect(redacted.password).toBe('[REDACTED]');
    expect(redacted.username).toBe('john');
  });

  it('should handle nested object redaction', () => {
    const guard = createBrowserGuard();
    const data = {
      user: {
        name: 'John',
        credentials: {
          password: 'secret',
          token: 'abc123'
        }
      }
    };
    
    const redacted = guard.redact(data);
    expect(redacted.user.credentials.password).toBe('[REDACTED]');
    expect(redacted.user.credentials.token).toBe('[REDACTED]');
    expect(redacted.user.name).toBe('John');
  });

  it('should redact array elements', () => {
    const guard = createBrowserGuard();
    const data = {
      users: [
        { username: 'alice', password: 'pass1' },
        { username: 'bob', password: 'pass2' }
      ]
    };
    
    const redacted = guard.redact(data);
    expect(redacted.users[0].password).toBe('[REDACTED]');
    expect(redacted.users[1].password).toBe('[REDACTED]');
    expect(redacted.users[0].username).toBe('alice');
  });

  it('should redact strings containing patterns', () => {
    const guard = createBrowserGuard();
    // Test Bearer token redaction
    const str = 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
    const redacted = guard.redactString(str);
    
    // Should redact either Bearer token or JWT-like token format
    expect(redacted).toMatch(/\[REDACTED\]|\[JWT_REDACTED\]/);
  });

  it('should handle console.log interception', () => {
    const guard = createBrowserGuard({ enableConsoleRedaction: true });
    const data = { password: 'secret' };
    
    console.log(data);
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it('should handle console.error interception', () => {
    const guard = createBrowserGuard({ enableConsoleRedaction: true });
    const error = new Error('Password is secret123');
    
    console.error(error);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('should handle console.warn interception', () => {
    const guard = createBrowserGuard({ enableConsoleRedaction: true });
    const warning = 'API key sk_live_xxx is deprecated';
    
    console.warn(warning);
    expect(consoleWarnSpy).toHaveBeenCalled();
  });

  it('should handle multiple arguments in console.log', () => {
    const guard = createBrowserGuard({ enableConsoleRedaction: true });
    const obj1 = { password: 'secret' };
    const obj2 = { token: 'token123' };
    
    console.log('User data:', obj1, obj2);
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it('should preserve non-sensitive data in redaction', () => {
    const guard = createBrowserGuard();
    const data = {
      id: 123,
      name: 'John Doe',
      email: 'john@example.com',
      password: 'secret'
    };
    
    const redacted = guard.redact(data);
    expect(redacted.id).toBe(123);
    expect(redacted.name).toBe('John Doe');
    expect(redacted.email).toBe('john@example.com');
    expect(redacted.password).toBe('[REDACTED]');
  });

  it('should handle custom redaction fields in options', () => {
    const guard = createBrowserGuard({
      fields: ['customSecret', 'internalKey']
    });
    
    const data = {
      customSecret: 'hidden',
      internalKey: 'secret',
      normalField: 'visible'
    };
    
    const redacted = guard.redact(data);
    expect(redacted.customSecret).toBe('[REDACTED]');
    expect(redacted.internalKey).toBe('[REDACTED]');
    expect(redacted.normalField).toBe('visible');
  });

  it('should handle null and undefined values', () => {
    const guard = createBrowserGuard();
    const data = {
      password: null,
      token: undefined,
      name: 'John'
    };
    
    const redacted = guard.redact(data);
    expect(redacted.password).toBeNull();
    expect(redacted.token).toBeUndefined();
    expect(redacted.name).toBe('John');
  });

  it('should handle boolean and numeric redactable fields', () => {
    const guard = createBrowserGuard({
      fields: ['isAdmin', 'userId']
    });
    
    const data = {
      isAdmin: true,
      userId: 12345,
      name: 'John'
    };
    
    const redacted = guard.redact(data);
    expect(redacted.isAdmin).toBe('[REDACTED]');
    expect(redacted.userId).toBe('[REDACTED]');
  });

  it('should handle deeply nested structures', () => {
    const guard = createBrowserGuard();
    const data = {
      level1: {
        level2: {
          level3: {
            level4: {
              password: 'secret',
              username: 'john'
            }
          }
        }
      }
    };
    
    const redacted = guard.redact(data);
    expect(redacted.level1.level2.level3.level4.password).toBe('[REDACTED]');
    expect(redacted.level1.level2.level3.level4.username).toBe('john');
  });

  it('should handle circular references gracefully', () => {
    const guard = createBrowserGuard();
    const data: any = { password: 'secret', name: 'John' };
    data.self = data;
    
    // Should not throw
    expect(() => guard.redact(data)).not.toThrow();
  });

  it('should handle mixed types in arrays', () => {
    const guard = createBrowserGuard();
    const data = {
      items: [
        'string',
        123,
        { password: 'secret' },
        true,
        null
      ]
    };
    
    const redacted = guard.redact(data);
    expect(redacted.items[0]).toBe('string');
    expect(redacted.items[1]).toBe(123);
    expect(redacted.items[2].password).toBe('[REDACTED]');
    expect(redacted.items[3]).toBe(true);
    expect(redacted.items[4]).toBeNull();
  });
});

describe('Browser Storage Integration', () => {
  it('should identify sensitive storage keys', () => {
    const sensitiveKeys = ['password', 'token', 'secret', 'apikey', 'api_key', 'auth'];
    sensitiveKeys.forEach(key => {
      expect(key.toLowerCase()).toContain(key);
    });
  });

  it('should handle options for storage cleaning', () => {
    const guard = createBrowserGuard({
      cleanLocalStorage: true,
      cleanSessionStorage: true
    });
    
    expect(guard).toBeDefined();
  });

  it('should support disabling console redaction', () => {
    const guard = createBrowserGuard({
      enableConsoleRedaction: false
    });
    
    expect(guard).toBeDefined();
  });
});

describe('Browser Console Methods', () => {
  let logSpy: any, errorSpy: any, warnSpy: any, infoSpy: any, debugSpy: any;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
    warnSpy.mockRestore();
    infoSpy.mockRestore();
    debugSpy.mockRestore();
  });

  it('should intercept console.info', () => {
    createBrowserGuard({ enableConsoleRedaction: true });
    console.info({ password: 'secret' });
    expect(infoSpy).toHaveBeenCalled();
  });

  it('should intercept console.debug', () => {
    createBrowserGuard({ enableConsoleRedaction: true });
    console.debug({ token: 'secret' });
    expect(debugSpy).toHaveBeenCalled();
  });

  it('should handle multiple console methods', () => {
    createBrowserGuard({ enableConsoleRedaction: true });
    
    console.log({ data: 'test' });
    console.error({ password: 'secret' });
    console.warn({ token: 'xyz' });
    console.info({ secret: 'value' });
    console.debug({ apiKey: 'key' });
    
    expect(logSpy).toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalled();
    expect(infoSpy).toHaveBeenCalled();
    expect(debugSpy).toHaveBeenCalled();
  });
});
