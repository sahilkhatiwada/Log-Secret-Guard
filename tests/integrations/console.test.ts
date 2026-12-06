import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  installConsoleGuard,
  uninstallConsoleGuard,
  isConsoleGuardInstalled,
} from '../../src/integrations/console';

describe('Console Integration', () => {
  afterEach(() => {
    if (isConsoleGuardInstalled()) {
      uninstallConsoleGuard();
    }
  });

  it('should install console guard', () => {
    expect(isConsoleGuardInstalled()).toBe(false);
    const restore = installConsoleGuard();
    expect(isConsoleGuardInstalled()).toBe(true);
    restore();
    expect(isConsoleGuardInstalled()).toBe(false);
  });

  it('should redact console.log output', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const restore = installConsoleGuard();

    console.log({ password: 'secret123', username: 'john' });

    expect(logSpy).toHaveBeenCalledWith({
      password: '[REDACTED]',
      username: 'john',
    });

    restore();
    logSpy.mockRestore();
  });

  it('should redact console.error output', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const restore = installConsoleGuard();

    console.error({ password: 'secret123' });

    expect(errorSpy).toHaveBeenCalledWith({
      password: '[REDACTED]',
    });

    restore();
    errorSpy.mockRestore();
  });

  it('should redact console.warn output', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const restore = installConsoleGuard();

    console.warn({ api_key: 'secret' });

    expect(warnSpy).toHaveBeenCalledWith({
      api_key: '[REDACTED]',
    });

    restore();
    warnSpy.mockRestore();
  });

  it('should restore original console methods', () => {
    const originalLog = console.log;
    const restore = installConsoleGuard();
    expect(console.log).not.toBe(originalLog);
    restore();
    expect(console.log).toBe(originalLog);
  });

  it('should prevent double installation', () => {
    const restore1 = installConsoleGuard();
    expect(() => {
      installConsoleGuard();
    }).toThrow(/already installed/i);
    restore1();
  });

  it('should prevent uninstall when not installed', () => {
    expect(() => {
      uninstallConsoleGuard();
    }).toThrow(/not installed/i);
  });

  it('should handle multiple arguments', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const restore = installConsoleGuard();

    console.log('prefix', { password: 'secret' }, 'suffix');

    expect(logSpy).toHaveBeenCalledWith('prefix', { password: '[REDACTED]' }, 'suffix');

    restore();
    logSpy.mockRestore();
  });

  it('should redact strings in console output', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const restore = installConsoleGuard();

    console.log('Bearer eyJhbGciOiJIUzI1NiJ9.example.signature');

    const callArgs = logSpy.mock.calls[0][0];
    expect(callArgs).toContain('[REDACTED]');

    restore();
    logSpy.mockRestore();
  });

  it('should accept custom options', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const restore = installConsoleGuard({ replacement: '***' });

    console.log({ password: 'secret' });

    expect(logSpy).toHaveBeenCalledWith({
      password: '***',
    });

    restore();
    logSpy.mockRestore();
  });
});
