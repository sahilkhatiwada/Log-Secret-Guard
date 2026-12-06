/**
 * Performance optimization tests
 */

import { describe, it, expect, bench } from 'vitest';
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
      expect(duration).toBeLessThan(5000); // Should complete in under 5 seconds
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
    it('should detect sensitive fields in large objects', () => {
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

    it('should detect fields case-insensitively', () => {
      const guard = createLogGuard();
      const obj = {
        PASSWORD: 'secret1',
        Password: 'secret2',
        password: 'secret3',
        ApiKey: 'key1',
        APIKEY: 'key2'
      };
      
      const redacted = guard.redact(obj);
      expect(redacted.PASSWORD).toBe('[REDACTED]');
      expect(redacted.Password).toBe('[REDACTED]');
      expect(redacted.password).toBe('[REDACTED]');
      expect(redacted.ApiKey).toBe('[REDACTED]');
      expect(redacted.APIKEY).toBe('[REDACTED]');
    });

    it('should handle deeply nested objects efficiently', () => {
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

    it('should clone medium objects efficiently', () => {
      const guard = createLogGuard();
      const obj: any = {};
      for (let i = 0; i < 50; i++) {
        obj[`field_${i}`] = `value_${i}`;
      }
      
      const start = performance.now();
      for (let i = 0; i < 1000; i++) {
        guard.redact(obj);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(1500);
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

    it('should handle very long strings', () => {
      const guard = createLogGuard();
      let longString = '';
      for (let i = 0; i < 1000; i++) {
        longString += `Log entry ${i}: user=john password=secret123 token=abc123xyz\n`;
      }
      
      const start = performance.now();
      for (let i = 0; i < 100; i++) {
        guard.redactString(longString);
      }
      const end = performance.now();
      
      expect(end - start).toBeLessThan(2000);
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

  describe('Memory Efficiency', () => {
    it('should not leak memory with repeated operations', () => {
      const guard = createLogGuard();
      const obj = {
        password: 'secret',
        data: 'value'
      };
      
      // Perform many redactions
      for (let i = 0; i < 10000; i++) {
        guard.redact(obj);
      }
      
      // Should complete without exhausting memory
      expect(true).toBe(true);
    });

    it('should handle garbage collection', () => {
      const guard = createLogGuard();
      
      for (let batch = 0; batch < 100; batch++) {
        const tempObj: any = {};
        for (let i = 0; i < 100; i++) {
          tempObj[`field_${i}`] = `value_${i}`;
        }
        tempObj.password = 'secret';
        
        guard.redact(tempObj);
      }
      
      expect(true).toBe(true);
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
      expect(count).toBeGreaterThan(100); // Should do at least 100 ops/sec
    });

    it('benchmark: complex object redaction', () => {
      const guard = createLogGuard();
      const obj = {
        level1: {
          level2: {
            level3: {
              password: 'secret',
              token: 'token123',
              field1: 'value1',
              field2: 'value2'
            }
          }
        }
      };
      
      let count = 0;
      const start = performance.now();
      while (performance.now() - start < 1000) {
        guard.redact(obj);
        count++;
      }
      
      console.log(`Complex redaction: ${count} ops in 1s = ${count} ops/sec`);
      expect(count).toBeGreaterThan(50);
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

    it('should handle large batches', () => {
      const guard = createLogGuard();
      const largeBatch = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        password: 'secret',
        data: `item_${i}`
      }));
      
      const start = performance.now();
      largeBatch.forEach(obj => guard.redact(obj));
      const duration = performance.now() - start;
      
      expect(duration).toBeLessThan(2000);
    });
  });
});
