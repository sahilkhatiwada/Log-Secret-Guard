import { describe, it, expect } from 'vitest';
import { createLogGuard, redactString } from '../../src/index';

describe('Core Functionality', () => {
  describe('createLogGuard', () => {
    it('should create a guard instance', () => {
      const guard = createLogGuard();
      expect(guard).toBeDefined();
      expect(typeof guard.redact).toBe('function');
      expect(typeof guard.redactString).toBe('function');
    });

    it('should use default replacement value', () => {
      const guard = createLogGuard();
      const result = guard.redact({ password: 'secret123' });
      expect(result).toEqual({ password: '[REDACTED]' });
    });

    it('should use custom replacement value', () => {
      const guard = createLogGuard({ replacement: '***' });
      const result = guard.redact({ password: 'secret123' });
      expect(result).toEqual({ password: '***' });
    });

    it('should not mutate the original object', () => {
      const guard = createLogGuard();
      const original = { password: 'secret123', username: 'john' };
      const result = guard.redact(original);

      expect(original.password).toBe('secret123');
      expect(result).toEqual({ password: '[REDACTED]', username: 'john' });
    });
  });

  describe('Field Redaction', () => {
    it('should redact default sensitive fields', () => {
      const guard = createLogGuard();
      const data = {
        username: 'john',
        password: 'secret123',
        api_key: 'abc123',
        access_token: 'xyz789',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        username: 'john',
        password: '[REDACTED]',
        api_key: '[REDACTED]',
        access_token: '[REDACTED]',
      });
    });

    it('should be case-insensitive by default', () => {
      const guard = createLogGuard();
      const data = {
        Password: 'secret123',
        PASSWORD: 'secret456',
        api_Key: 'abc123',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        Password: '[REDACTED]',
        PASSWORD: '[REDACTED]',
        api_Key: '[REDACTED]',
      });
    });

    it('should respect case-sensitive flag', () => {
      const guard = createLogGuard({ caseSensitive: true });
      const data = {
        password: 'secret123',
        Password: 'secret456',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        password: '[REDACTED]',
        Password: 'secret456',
      });
    });

    it('should support custom fields', () => {
      const guard = createLogGuard({ fields: ['employeeId', 'internalToken'] });
      const data = {
        employeeId: '12345',
        internalToken: 'secret',
        name: 'John',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        employeeId: '[REDACTED]',
        internalToken: '[REDACTED]',
        name: 'John',
      });
    });
  });

  describe('Nested Objects', () => {
    it('should redact nested objects', () => {
      const guard = createLogGuard();
      const data = {
        user: {
          name: 'John',
          password: 'secret123',
        },
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        user: {
          name: 'John',
          password: '[REDACTED]',
        },
      });
    });

    it('should redact deeply nested objects', () => {
      const guard = createLogGuard();
      const data = {
        level1: {
          level2: {
            level3: {
              password: 'secret',
            },
          },
        },
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        level1: {
          level2: {
            level3: {
              password: '[REDACTED]',
            },
          },
        },
      });
    });

    it('should handle arrays of objects', () => {
      const guard = createLogGuard();
      const data = {
        users: [
          { name: 'John', password: 'secret1' },
          { name: 'Jane', password: 'secret2' },
        ],
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        users: [
          { name: 'John', password: '[REDACTED]' },
          { name: 'Jane', password: '[REDACTED]' },
        ],
      });
    });
  });

  describe('String Redaction', () => {
    it('should redact bearer tokens', () => {
      const guard = createLogGuard();
      const str = 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.example.signature';
      const result = guard.redactString(str);
      expect(result).toContain('[REDACTED]');
    });

    it('should redact API keys in strings', () => {
      const guard = createLogGuard();
      const str = 'api_key=abc123def456';
      const result = guard.redactString(str);
      expect(result).toContain('[REDACTED]');
    });

    it('should not redact non-secret strings', () => {
      const guard = createLogGuard();
      const str = 'Hello, World!';
      const result = guard.redactString(str);
      expect(result).toBe('Hello, World!');
    });
  });

  describe('Type Handling', () => {
    it('should handle null values', () => {
      const guard = createLogGuard();
      expect(guard.redact(null)).toBe(null);
    });

    it('should handle undefined values', () => {
      const guard = createLogGuard();
      expect(guard.redact(undefined)).toBe(undefined);
    });

    it('should handle primitive types', () => {
      const guard = createLogGuard();
      expect(guard.redact(42)).toBe(42);
      expect(guard.redact('test')).toBe('test');
      expect(guard.redact(true)).toBe(true);
    });

    it('should handle Date objects', () => {
      const guard = createLogGuard();
      const date = new Date('2024-01-01');
      const result = guard.redact(date);
      expect(result instanceof Date).toBe(true);
      expect((result as Date).getTime()).toBe(date.getTime());
    });

    it('should handle Buffer objects', () => {
      const guard = createLogGuard();
      const buffer = Buffer.from('test');
      const result = guard.redact(buffer);
      expect(result instanceof Buffer).toBe(true);
      expect((result as Buffer).toString()).toBe('test');
    });

    it('should handle Error objects', () => {
      const guard = createLogGuard();
      const error = new Error('Something went wrong');
      const result = guard.redact(error);
      expect(result instanceof Error).toBe(true);
      expect((result as Error).message).toBe('Something went wrong');
    });
  });

  describe('Circular References', () => {
    it('should handle circular references without infinite loops', () => {
      const guard = createLogGuard();
      const obj: any = {
        name: 'test',
        password: 'secret',
      };
      obj.self = obj;

      const result = guard.redact(obj);
      expect(result).toBeDefined();
      expect((result as any).password).toBe('[REDACTED]');
      expect((result as any).name).toBe('test');
    });
  });

  describe('Configuration', () => {
    it('should validate invalid maxDepth', () => {
      expect(() => {
        createLogGuard({ maxDepth: -1 });
      }).toThrow();
    });

    it('should validate invalid preset', () => {
      expect(() => {
        createLogGuard({ preset: 'invalid' as any });
      }).toThrow();
    });

    it('should validate invalid caseSensitive', () => {
      expect(() => {
        createLogGuard({ caseSensitive: 'yes' as any });
      }).toThrow();
    });

    it('should respect maxDepth limit', () => {
      const guard = createLogGuard({ maxDepth: 1 });
      const data = {
        level1: {
          level2: {
            password: 'secret',
          },
        },
      };

      const result = guard.redact(data);
      // At depth 2, we stop, so password is not redacted
      expect((result as any).level1.level2.password).toBe('secret');
    });
  });
});
