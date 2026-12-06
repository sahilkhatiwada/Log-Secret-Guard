import { describe, it, expect } from 'vitest';
import { createLogGuard } from '../../src/index';

describe('Configuration Presets', () => {
  describe('Default Preset', () => {
    it('should redact common credentials', () => {
      const guard = createLogGuard({ preset: 'default' });
      const data = {
        password: 'secret',
        api_key: 'key123',
        access_token: 'token123',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        password: '[REDACTED]',
        api_key: '[REDACTED]',
        access_token: '[REDACTED]',
      });
    });

    it('should not redact emails by default', () => {
      const guard = createLogGuard({ preset: 'default' });
      const data = { email: 'user@example.com' };
      const result = guard.redact(data);
      expect(result).toEqual({ email: 'user@example.com' });
    });

    it('should not redact phone numbers by default', () => {
      const guard = createLogGuard({ preset: 'default' });
      const data = { phone: '555-123-4567' };
      const result = guard.redact(data);
      expect(result).toEqual({ phone: '555-123-4567' });
    });
  });

  describe('Strict Preset', () => {
    it('should redact additional credential-like fields', () => {
      const guard = createLogGuard({ preset: 'strict' });
      const data = {
        credentials: 'secret',
        payload: 'data',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        credentials: '[REDACTED]',
        payload: '[REDACTED]',
      });
    });

    it('should include default patterns plus additional patterns', () => {
      const guard = createLogGuard({ preset: 'strict' });
      const data = { password: 'secret', api_key: 'key123' };
      const result = guard.redact(data);
      expect(result).toEqual({
        password: '[REDACTED]',
        api_key: '[REDACTED]',
      });
    });
  });

  describe('Privacy Preset', () => {
    it('should redact emails', () => {
      const guard = createLogGuard({ preset: 'privacy' });
      const data = { email: 'user@example.com' };
      const result = guard.redact(data);
      expect(result).toEqual({ email: '[EMAIL_REDACTED]' });
    });

    it('should redact phone numbers', () => {
      const guard = createLogGuard({ preset: 'privacy' });
      const data = { phone: '(555) 123-4567' };
      const result = guard.redact(data);
      expect(result).toEqual({ phone: '[PHONE_REDACTED]' });
    });

    it('should include strict field redaction', () => {
      const guard = createLogGuard({ preset: 'privacy' });
      const data = {
        password: 'secret',
        credentials: 'creds',
      };

      const result = guard.redact(data);
      expect(result).toEqual({
        password: '[REDACTED]',
        credentials: '[REDACTED]',
      });
    });
  });

  describe('Custom Overrides', () => {
    it('should override preset redactEmails', () => {
      const guard = createLogGuard({
        preset: 'default',
        redactEmails: true,
      });

      const data = { email: 'user@example.com' };
      const result = guard.redact(data);
      expect(result).toEqual({ email: '[EMAIL_REDACTED]' });
    });

    it('should override preset redactPhoneNumbers', () => {
      const guard = createLogGuard({
        preset: 'default',
        redactPhoneNumbers: true,
      });

      const data = { phone: '555-123-4567' };
      const result = guard.redact(data);
      expect(result).toEqual({ phone: '[PHONE_REDACTED]' });
    });

    it('should disable email redaction in privacy preset', () => {
      const guard = createLogGuard({
        preset: 'privacy',
        redactEmails: false,
      });

      const data = { email: 'user@example.com' };
      const result = guard.redact(data);
      expect(result).toEqual({ email: 'user@example.com' });
    });
  });
});
