/**
 * Performance optimization tests
 */

import { describe, it, expect } from 'vitest';
import { createLogGuard } from '../../src/index';

describe('Performance Optimization', () => {
  describe('Pattern Matching Performance', () => {
    it('should match email patterns efficiently', () => {
      const guard = createLogGuard();
      const emails = [
        'user@example.com',
        'admin@company.org',
        'test@domain.net'
      ];
      
      const start = performance.now();
      for (let i = 0; i < 10000; i++) {
        emails.forEach(email => guard.redactString(email));
      }
      const end = performance.now();
      
      const duration = end - start;
      expect(duration).toBeLessThan(5000);
    });

    it('should match credit card patterns efficiently', () => {
      const guard = createLogGuard();
      const cards = ['4532-1234-5678-9010', '5425-2334-3010-9903'];
      
      const start = performance.now();
      for (let i = 0; i < 5000; i++) {
        cards.forEach(card => guard.redactString(card));
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(3000);
    });

    it('should match multiple patterns in single string', () => {
      const guard = createLogGuard();
      const text = 'User john@example.com with password secret123 and card 4532-1234-5678-9010';
      
      const start = performance.now();
      for (let i = 0; i < 5000; i++) {
        guard.redactString(text);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(3000);
    });
  });

  describe('Field Detection Performance', () => {
    it('should detect sensitive fields efficiently', () => {
      const guard = createLogGuard();
      const largeObj: any = {};
      
      for (let i = 0; i < 100; i++) {
        largeObj[`field_${i}`] = `value_${i}`;
      }
      largeObj.password = 'secret';
      largeObj.apiKey = 'key123';
      
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        guard.redact(largeObj);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(2000);
    });

    it('should handle deeply nested objects', () => {
      const guard = createLogGuard();
      
      const deepObj = {
        level1: {
          level2: {
            level3: {
              level4: {
                level5: {
                  password: 'secret',
                  token: 'token123'
                }
              }
            }
          }
        }
      };
      
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        guard.redact(deepObj);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(2000);
    });
  });

  describe('Object Cloning Performance', () => {
    it('should clone small objects quickly', () => {
      const guard = createLogGuard();
      const obj = {
        name: 'John',
        email: 'john@example.com',
        password: 'secret'
      };
      
      const start = performance.now();
      for (let i = 0; i < 10000; i++) {
        guard.redact(obj);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(2000);
    });

    it('should handle arrays of objects', () => {
      const guard = createLogGuard();
      const arr = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        password: `pass_${i}`,
        name: `User ${i}`
      }));
      
      const start = performance.now();
      for (let i = 0; i < 100; i++) {
        guard.redact(arr);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(2000);
    });
  });

  describe('String Redaction Performance', () => {
    it('should redact strings with minimal overhead', () => {
      const guard = createLogGuard();
      const strings = Array.from(
        { length: 100 },
        (_, i) => `Test string ${i} with password secret_${i}`
      );
      
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        strings.forEach(s => guard.redactString(s));
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(3000);
    });
  });

  describe('Redaction Consistency', () => {
    it('should produce consistent results', () => {
      const guard = createLogGuard();
      const obj = {
        password: 'secret',
        username: 'john',
        token: 'token123'
      };
      
      const result1 = guard.redact(obj);
      const result2 = guard.redact(obj);
      
      expect(result1.password).toEqual(result2.password);
      expect(result1.token).toEqual(result2.token);
    });

    it('should handle concurrent operations', async () => {
      const guard = createLogGuard();
      const obj = {
        password: 'secret',
        email: 'test@example.com'
      };
      
      const promises = Array.from({ length: 100 }, () =>
        Promise.resolve(guard.redact(obj))
      );
      
      const results = await Promise.all(promises);
      
      results.forEach(result => {
        expect(result.password).toBe('[REDACTED]');
      });
    });
  });

  describe('Batch Processing', () => {
    it('should efficiently process batches of objects', () => {
      const guard = createLogGuard();
      const batch = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        password: `secret_${i}`,
        email: `user${i}@example.com`
      }));
      
      const start = performance.now();
      batch.forEach(obj => guard.redact(obj));
      const duration = performance.now() - start;
      
      expect(duration).toBeLessThan(500);
    });
  });

  describe('Optimization Benchmarks', () => {
    it('benchmark: simple object redaction', () => {
      const guard = createLogGuard();
      const obj = { password: 'secret', name: 'John' };
      
      let count = 0;
      const start = performance.now();
      while (performance.now() - start < 1000) {
        guard.redact(obj);
        count++;
      }
      
      console.log(`Simple redaction: ${count} ops in 1s = ${count} ops/sec`);
      expect(count).toBeGreaterThan(100);
    });

    it('benchmark: string redaction', () => {
      const guard = createLogGuard();
      const str = 'User john@example.com with password secret123';
      
      let count = 0;
      const start = performance.now();
      while (performance.now() - start < 1000) {
        guard.redactString(str);
        count++;
      }
      
      console.log(`String redaction: ${count} ops in 1s = ${count} ops/sec`);
      expect(count).toBeGreaterThan(500);
    });
  });
});
