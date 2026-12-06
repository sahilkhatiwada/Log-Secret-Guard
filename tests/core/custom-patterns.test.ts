import { describe, it, expect } from 'vitest';
import { createLogGuard } from '../../src/index';
import { CustomRedactionPattern } from '../../src/types';

describe('Custom Patterns', () => {
  it('should support custom patterns', () => {
    const pattern: CustomRedactionPattern = {
      name: 'custom-secret',
      pattern: /custom_[A-Za-z0-9]+/g,
      replacement: '[CUSTOM_REDACTED]',
    };

    const guard = createLogGuard({ patterns: [pattern] });
    const str = 'My secret is custom_abc123';
    const result = guard.redactString(str);
    expect(result).toContain('[CUSTOM_REDACTED]');
  });

  it('should support function replacements', () => {
    const pattern: CustomRedactionPattern = {
      name: 'prefixed-secret',
      pattern: /secret_[A-Za-z0-9]+/g,
      replacement: (match: string) => 'secret_[REDACTED]',
    };

    const guard = createLogGuard({ patterns: [pattern] });
    const str = 'My secret is secret_abc123def456';
    const result = guard.redactString(str);
    expect(result).toContain('secret_[REDACTED]');
  });

  it('should validate catastrophic backtracking', () => {
    const pattern: CustomRedactionPattern = {
      name: 'bad-pattern',
      pattern: /(.*)*secret/g,
      replacement: '[REDACTED]',
    };

    expect(() => {
      createLogGuard({ patterns: [pattern] });
    }).toThrow(/catastrophic backtracking/i);
  });

  it('should detect missing pattern name', () => {
    const pattern = {
      pattern: /test/g,
      replacement: '[REDACTED]',
    };

    expect(() => {
      createLogGuard({ patterns: [pattern as any] });
    }).toThrow(/name/i);
  });

  it('should detect invalid pattern type', () => {
    const pattern = {
      name: 'test',
      pattern: 'not a regex',
      replacement: '[REDACTED]',
    };

    expect(() => {
      createLogGuard({ patterns: [pattern as any] });
    }).toThrow(/RegExp/i);
  });

  it('should combine default patterns with custom patterns', () => {
    const pattern: CustomRedactionPattern = {
      name: 'api-secret',
      pattern: /api_secret_[A-Za-z0-9]+/g,
      replacement: '[API_REDACTED]',
    };

    const guard = createLogGuard({
      preset: 'default',
      patterns: [pattern],
    });

    const data = { password: 'secret123' };
    const str = 'password: secret123 and api_secret_xyz789';

    expect(guard.redact(data)).toEqual({ password: '[REDACTED]' });
    // Note: "password: secret123" won't be redacted by string patterns since they 
    // detect "Bearer token" or "api_key=" format, not plain words
    expect(guard.redactString(str)).toContain('[API_REDACTED]');
  });

  it('should handle pattern execution errors gracefully', () => {
    const guard = createLogGuard();
    // This should not throw even if patterns fail
    const result = guard.redactString('test string');
    expect(result).toBeDefined();
  });
});
