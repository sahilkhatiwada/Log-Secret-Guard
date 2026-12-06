/**
 * Tests for Bunyan integration
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  createBunyanStream, 
  createBunyanChild, 
  createBunyanRingBuffer 
} from '../../src/integrations/bunyan';

describe('Bunyan Integration - createBunyanStream', () => {
  let stdoutSpy: any;

  beforeEach(() => {
    stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  it('should create a Bunyan stream handler', () => {
    const stream = createBunyanStream();
    expect(stream).toBeDefined();
    expect(stream.write).toBeDefined();
  });

  it('should redact passwords in Bunyan records', () => {
    const stream = createBunyanStream();
    const record = {
      level: 'info',
      msg: 'User login',
      password: 'secret123',
      timestamp: new Date()
    };

    stream.write(record);
    expect(stdoutSpy).toHaveBeenCalled();

    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.password).toBe('[REDACTED]');
    expect(parsed.msg).toBe('User login');
  });

  it('should handle Bunyan record with custom fields', () => {
    const stream = createBunyanStream({
      fields: ['apiKey', 'sessionToken']
    });

    const record = {
      level: 'info',
      apiKey: 'sk_live_abc123',
      sessionToken: 'sess_xyz789',
      userId: 123
    };

    stream.write(record);
    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.apiKey).toBe('[REDACTED]');
    expect(parsed.sessionToken).toBe('[REDACTED]');
    expect(parsed.userId).toBe(123);
  });

  it('should handle nested objects in Bunyan records', () => {
    const stream = createBunyanStream();
    const record = {
      level: 'info',
      user: {
        id: 123,
        credentials: {
          password: 'secret',
          token: 'token123'
        }
      }
    };

    stream.write(record);
    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.user.credentials.password).toBe('[REDACTED]');
    expect(parsed.user.credentials.token).toBe('[REDACTED]');
  });

  it('should handle null records gracefully', () => {
    const stream = createBunyanStream();
    expect(() => stream.write(null)).not.toThrow();
  });

  it('should handle non-object records', () => {
    const stream = createBunyanStream();
    expect(() => stream.write('string')).not.toThrow();
    expect(() => stream.write(123)).not.toThrow();
  });

  it('should handle Bunyan records with errors', () => {
    const stream = createBunyanStream();
    const error = new Error('Test error');
    const record = {
      level: 'error',
      err: {
        message: error.message,
        stack: error.stack,
        password: 'secret'
      }
    };

    stream.write(record);
    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.err.password).toBe('[REDACTED]');
  });

  it('should preserve non-sensitive fields', () => {
    const stream = createBunyanStream();
    const record = {
      level: 'info',
      msg: 'Application started',
      timestamp: 1234567890,
      hostname: 'server1',
      password: 'secret'
    };

    stream.write(record);
    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.msg).toBe('Application started');
    expect(parsed.level).toBe('info');
    expect(parsed.hostname).toBe('server1');
  });

  it('should handle Bunyan records with arrays', () => {
    const stream = createBunyanStream();
    const record = {
      level: 'info',
      users: [
        { id: 1, password: 'pass1' },
        { id: 2, password: 'pass2' }
      ]
    };

    stream.write(record);
    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.users[0].password).toBe('[REDACTED]');
    expect(parsed.users[1].password).toBe('[REDACTED]');
  });

  it('should handle multiple sensitive fields', () => {
    const stream = createBunyanStream();
    const record = {
      password: 'secret1',
      token: 'token1',
      apiKey: 'key1',
      secret: 'secret2',
      auth: 'auth1'
    };

    stream.write(record);
    const output = stdoutSpy.mock.calls[0][0];
    const parsed = JSON.parse(output);
    expect(parsed.password).toBe('[REDACTED]');
    expect(parsed.token).toBe('[REDACTED]');
    expect(parsed.apiKey).toBe('[REDACTED]');
    expect(parsed.secret).toBe('[REDACTED]');
    expect(parsed.auth).toBe('[REDACTED]');
  });
});

describe('Bunyan Integration - createBunyanChild', () => {
  it('should create a child logger with redaction', () => {
    // Mock parent logger
    const parentLogger = {
      child: vi.fn(() => ({
        info: vi.fn(),
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn()
      }))
    };

    const childLogger = createBunyanChild(parentLogger);
    expect(childLogger).toBeDefined();
    expect(childLogger.info).toBeDefined();
  });

  it('should redact info logs', () => {
    const mockInfo = vi.fn();
    const parentLogger = {
      child: () => ({
        info: mockInfo,
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn()
      })
    };

    const childLogger = createBunyanChild(parentLogger);
    const record = { password: 'secret', msg: 'test' };
    
    childLogger.info(record);
    expect(mockInfo).toHaveBeenCalled();
    
    const callArg = mockInfo.mock.calls[0][0];
    expect(callArg.password).toBe('[REDACTED]');
  });

  it('should redact error logs', () => {
    const mockError = vi.fn();
    const parentLogger = {
      child: () => ({
        info: vi.fn(),
        error: mockError,
        warn: vi.fn(),
        debug: vi.fn()
      })
    };

    const childLogger = createBunyanChild(parentLogger);
    const record = { token: 'secret', msg: 'error' };
    
    childLogger.error(record);
    expect(mockError).toHaveBeenCalled();
    
    const callArg = mockError.mock.calls[0][0];
    expect(callArg.token).toBe('[REDACTED]');
  });

  it('should handle non-object log arguments', () => {
    const mockInfo = vi.fn();
    const parentLogger = {
      child: () => ({
        info: mockInfo,
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn()
      })
    };

    const childLogger = createBunyanChild(parentLogger);
    childLogger.info('string message');
    expect(mockInfo).toHaveBeenCalledWith('string message');
  });

  it('should pass through additional arguments', () => {
    const mockInfo = vi.fn();
    const parentLogger = {
      child: () => ({
        info: mockInfo,
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn()
      })
    };

    const childLogger = createBunyanChild(parentLogger);
    childLogger.info({ password: 'secret' }, 'extra', 'args');
    
    expect(mockInfo).toHaveBeenCalledWith(
      expect.objectContaining({ password: '[REDACTED]' }),
      'extra',
      'args'
    );
  });
});

describe('Bunyan Integration - createBunyanRingBuffer', () => {
  it('should create a ring buffer with redaction', () => {
    const buffer = createBunyanRingBuffer(10);
    expect(buffer).toBeDefined();
    expect(buffer.write).toBeDefined();
    expect(buffer.getRecords).toBeDefined();
    expect(buffer.clear).toBeDefined();
  });

  it('should redact records in ring buffer', () => {
    const buffer = createBunyanRingBuffer(10);
    const record = { password: 'secret', msg: 'test' };
    
    buffer.write(record);
    const records = buffer.getRecords();
    
    expect(records.length).toBe(1);
    expect(records[0].password).toBe('[REDACTED]');
    expect(records[0].msg).toBe('test');
  });

  it('should maintain buffer size limit', () => {
    const buffer = createBunyanRingBuffer(3);
    
    buffer.write({ id: 1, msg: 'first' });
    buffer.write({ id: 2, msg: 'second' });
    buffer.write({ id: 3, msg: 'third' });
    buffer.write({ id: 4, msg: 'fourth' });
    
    const records = buffer.getRecords();
    expect(records.length).toBe(3);
  });

  it('should overwrite oldest records in ring buffer', () => {
    const buffer = createBunyanRingBuffer(2);
    
    buffer.write({ id: 1, password: 'pass1' });
    buffer.write({ id: 2, password: 'pass2' });
    buffer.write({ id: 3, password: 'pass3' });
    
    const records = buffer.getRecords();
    expect(records.length).toBe(2);
    // First or second record should be overwritten
    expect(records.some(r => r.id === 2 || r.id === 3)).toBe(true);
  });

  it('should handle custom buffer size', () => {
    const buffer = createBunyanRingBuffer(5);
    
    for (let i = 1; i <= 10; i++) {
      buffer.write({ id: i });
    }
    
    const records = buffer.getRecords();
    expect(records.length).toBe(5);
  });

  it('should clear ring buffer', () => {
    const buffer = createBunyanRingBuffer(10);
    
    buffer.write({ id: 1 });
    buffer.write({ id: 2 });
    
    expect(buffer.getRecords().length).toBe(2);
    
    buffer.clear();
    expect(buffer.getRecords().length).toBe(0);
  });

  it('should handle null records in ring buffer', () => {
    const buffer = createBunyanRingBuffer(10);
    expect(() => buffer.write(null)).not.toThrow();
  });

  it('should handle non-object records in ring buffer', () => {
    const buffer = createBunyanRingBuffer(10);
    expect(() => buffer.write('string')).not.toThrow();
    expect(() => buffer.write(123)).not.toThrow();
  });

  it('should redact nested records in ring buffer', () => {
    const buffer = createBunyanRingBuffer(10);
    const record = {
      user: {
        credentials: {
          password: 'secret',
          token: 'token123'
        }
      }
    };
    
    buffer.write(record);
    const records = buffer.getRecords();
    
    expect(records[0].user.credentials.password).toBe('[REDACTED]');
    expect(records[0].user.credentials.token).toBe('[REDACTED]');
  });

  it('should maintain FIFO order', () => {
    const buffer = createBunyanRingBuffer(3);
    
    buffer.write({ id: 1 });
    buffer.write({ id: 2 });
    buffer.write({ id: 3 });
    
    const records = buffer.getRecords();
    expect(records[0].id).toBe(1);
    expect(records[1].id).toBe(2);
    expect(records[2].id).toBe(3);
  });
});
