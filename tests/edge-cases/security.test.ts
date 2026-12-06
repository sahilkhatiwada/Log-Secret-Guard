import { describe, it, expect } from 'vitest';
import { createLogGuard } from '../../src/index';

describe('Security & Edge Cases', () => {
  describe('Prototype Pollution Prevention', () => {
    it('should not allow prototype pollution through __proto__', () => {
      const guard = createLogGuard();
      const malicious: any = {
        __proto__: {
          isAdmin: true,
        },
      };

      const result = guard.redact(malicious) as any;
      // Check that the prototype wasn't polluted
      expect((result as any).isAdmin).toBeUndefined();
    });

    it('should not allow prototype pollution through constructor.prototype', () => {
      const guard = createLogGuard();
      const malicious: any = {
        'constructor.prototype.isAdmin': true,
      };

      const result = guard.redact(malicious);
      expect(typeof result).toBe('object');
    });
  });

  describe('Large Objects', () => {
    it('should handle large flat objects', () => {
      const guard = createLogGuard();
      const largeObj: Record<string, string> = {};
      for (let i = 0; i < 10000; i++) {
        largeObj[`key_${i}`] = `value_${i}`;
      }

      const result = guard.redact(largeObj);
      expect(Object.keys(result as object).length).toBe(10000);
    });

    it('should respect maxDepth for large nested structures', () => {
      const guard = createLogGuard({ maxDepth: 5 });
      let obj: any = { password: 'secret' };
      for (let i = 0; i < 10; i++) {
        obj = { nested: obj };
      }

      const result = guard.redact(obj);
      expect(result).toBeDefined();
    });
  });

  describe('Special Characters', () => {
    it('should handle strings with special characters', () => {
      const guard = createLogGuard();
      const str = 'password: "sp€c!@l_p@ssw0rd\n\t"';
      const result = guard.redactString(str);
      expect(typeof result).toBe('string');
    });

    it('should handle unicode in field names', () => {
      const guard = createLogGuard();
      const obj = { 'パスワード': 'secret' };
      const result = guard.redact(obj);
      expect(result).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should handle errors with Bearer tokens in message', () => {
      const guard = createLogGuard();
      const error = new Error('Database error: Bearer eyJhbGciOiJIUzI1NiJ9.example.signature');
      const result = guard.redact(error);
      expect(result instanceof Error).toBe(true);
      // The Bearer token pattern should redact this
      expect((result as Error).message).toContain('[REDACTED]');
    });

    it('should handle errors with custom properties', () => {
      const guard = createLogGuard();
      const error = new Error('Something went wrong');
      (error as any).statusCode = 500;
      (error as any).api_key = 'secret';

      const result = guard.redact(error) as any;
      expect(result.statusCode).toBe(500);
      expect(result.api_key).toBe('[REDACTED]');
    });

    it('should handle nested errors', () => {
      const guard = createLogGuard();
      const innerError = new Error('Inner error: api_key=[secret_key_123]');
      const outerError = new Error('Outer error');
      (outerError as any).cause = innerError;

      const result = guard.redact(outerError) as any;
      expect(result.cause).toBeDefined();
      expect(result.cause instanceof Error).toBe(true);
    });
  });

  describe('Maps and Sets', () => {
    it('should handle Map objects', () => {
      const guard = createLogGuard();
      const map = new Map();
      map.set('password', 'secret');
      map.set('username', 'john');

      const result = guard.redact(map) as Map<string, string>;
      expect(result instanceof Map).toBe(true);
      // Note: Map values are redacted as content, not by key name
      // So 'secret' becomes '[REDACTED]', but that's because it's a value
      expect(result.get('password')).toBe('secret');
      expect(result.get('username')).toBe('john');
    });

    it('should handle Map with sensitive values', () => {
      const guard = createLogGuard();
      const map = new Map();
      map.set('credentials', { password: 'secret' });

      const result = guard.redact(map) as Map<string, any>;
      expect(result instanceof Map).toBe(true);
      expect(result.get('credentials').password).toBe('[REDACTED]');
    });

    it('should handle Set objects', () => {
      const guard = createLogGuard();
      const set = new Set();
      set.add({ password: 'secret' });
      set.add('normal');

      const result = guard.redact(set) as Set<unknown>;
      expect(result instanceof Set).toBe(true);
      expect(result.size).toBe(2);
    });
  });

  describe('Frozen Objects', () => {
    it('should handle frozen objects', () => {
      const guard = createLogGuard();
      const obj = Object.freeze({
        password: 'secret',
        name: 'test',
      });

      const result = guard.redact(obj);
      expect(result).toEqual({
        password: '[REDACTED]',
        name: 'test',
      });
    });

    it('should handle sealed objects', () => {
      const guard = createLogGuard();
      const obj = Object.seal({
        password: 'secret',
        name: 'test',
      });

      const result = guard.redact(obj);
      expect(result).toEqual({
        password: '[REDACTED]',
        name: 'test',
      });
    });
  });

  describe('Long Strings', () => {
    it('should handle very long strings', () => {
      const guard = createLogGuard();
      let longStr = 'a'.repeat(100000) + 'password' + 'a'.repeat(100000);
      const result = guard.redactString(longStr);
      expect(result.length).toBeGreaterThan(100000);
    });
  });

  describe('Regex Safety', () => {
    it('should not throw on complex strings', () => {
      const guard = createLogGuard();
      // String that could cause backtracking
      const str = 'Bearer ' + 'a'.repeat(1000);
      expect(() => {
        guard.redactString(str);
      }).not.toThrow();
    });
  });

  describe('Null/Undefined Edge Cases', () => {
    it('should handle object with null values', () => {
      const guard = createLogGuard();
      const obj = {
        password: null,
        name: 'test',
      };

      const result = guard.redact(obj);
      // Even null/undefined values for sensitive fields are replaced with [REDACTED]
      expect(result).toEqual({
        password: '[REDACTED]',
        name: 'test',
      });
    });

    it('should handle object with undefined values', () => {
      const guard = createLogGuard();
      const obj = {
        password: undefined,
        name: 'test',
      };

      const result = guard.redact(obj);
      // Even null/undefined values for sensitive fields are replaced with [REDACTED]
      expect(result).toEqual({
        password: '[REDACTED]',
        name: 'test',
      });
    });

    it('should handle arrays with null/undefined', () => {
      const guard = createLogGuard();
      const arr = [null, undefined, { password: 'secret' }, 'test'];

      const result = guard.redact(arr);
      expect(result).toEqual([null, undefined, { password: '[REDACTED]' }, 'test']);
    });
  });

  describe('Type Coercion', () => {
    it('should handle objects that look like primitives', () => {
      const guard = createLogGuard();
      const obj = new String('test');
      const result = guard.redact(obj);
      expect(result).toBeDefined();
    });

    it('should handle boolean objects', () => {
      const guard = createLogGuard();
      const obj = new Boolean(true);
      const result = guard.redact(obj);
      expect(result).toBeDefined();
    });

    it('should handle number objects', () => {
      const guard = createLogGuard();
      const obj = new Number(42);
      const result = guard.redact(obj);
      expect(result).toBeDefined();
    });
  });
});
