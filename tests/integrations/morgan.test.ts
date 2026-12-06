/**
 * Tests for Morgan middleware integration
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  morganMiddleware, 
  queryRedactionMiddleware,
  bodyRedactionMiddleware 
} from '../../src/middleware/morgan';

describe('Morgan Middleware - morganMiddleware', () => {
  let mockLogger: any;
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    mockLogger = vi.fn();
    next = vi.fn();
    
    req = {
      method: 'POST',
      originalUrl: '/api/login',
      headers: {
        'authorization': 'Bearer token123',
        'cookie': 'session=xyz',
        'content-type': 'application/json'
      },
      query: { redirect: '/dashboard' },
      body: { username: 'john', password: 'secret' },
      ip: '192.168.1.1'
    };
    
    res = {
      statusCode: 200,
      getHeaders: vi.fn(() => ({
        'content-type': 'application/json',
        'set-cookie': 'session=new'
      })),
      end: vi.fn(function(...args: any[]) {
        return this;
      }),
      send: vi.fn(function(data: any) {
        return this;
      })
    };
  });

  it('should create Morgan middleware', () => {
    const middleware = morganMiddleware();
    expect(middleware).toBeDefined();
    expect(typeof middleware).toBe('function');
  });

  it('should redact authorization header', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.headers.authorization).toBe('[REDACTED]');
  });

  it('should redact cookie header', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.headers.cookie).toBe('[REDACTED]');
  });

  it('should preserve non-sensitive headers', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.headers['content-type']).toBe('application/json');
  });

  it('should redact request body when enabled', () => {
    const middleware = morganMiddleware({ 
      logger: mockLogger,
      redactBody: true
    });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.body.password).toBe('[REDACTED]');
    expect(parsed.request.body.username).toBe('john');
  });

  it('should log request method and URL', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.method).toBe('POST');
    expect(parsed.request.url).toBe('/api/login');
  });

  it('should log response status code', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    res.statusCode = 201;
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.response.statusCode).toBe(201);
  });

  it('should log client IP', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.ip).toBe('192.168.1.1');
  });

  it('should handle custom redaction fields', () => {
    const middleware = morganMiddleware({ 
      logger: mockLogger,
      redactBody: true,
      fields: ['username', 'password']
    });
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.body.username).toBe('[REDACTED]');
    expect(parsed.request.body.password).toBe('[REDACTED]');
  });

  it('should redact x-api-key header by default', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    req.headers['x-api-key'] = 'sk_live_xyz';
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.headers['x-api-key']).toBe('[REDACTED]');
  });

  it('should call next() middleware function', () => {
    const middleware = morganMiddleware({ logger: mockLogger });
    
    middleware(req, res, next);
    
    expect(next).toHaveBeenCalled();
  });

  it('should handle requests without body', () => {
    const middleware = morganMiddleware({ logger: mockLogger, redactBody: true });
    req.body = null;
    
    middleware(req, res, next);
    res.end();
    
    expect(() => res.end()).not.toThrow();
  });

  it('should handle nested body objects', () => {
    const middleware = morganMiddleware({ 
      logger: mockLogger,
      redactBody: true
    });
    
    req.body = {
      user: {
        credentials: {
          password: 'secret',
          token: 'token123'
        }
      }
    };
    
    middleware(req, res, next);
    res.end();
    
    const logCall = mockLogger.mock.calls[0][0];
    const parsed = JSON.parse(logCall);
    
    expect(parsed.request.body.user.credentials.password).toBe('[REDACTED]');
  });
});

describe('Morgan Middleware - queryRedactionMiddleware', () => {
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    next = vi.fn();
    req = {
      query: {
        search: 'test',
        password: 'secret123',
        apiKey: 'key_123'
      }
    };
    res = {};
  });

  it('should create query redaction middleware', () => {
    const middleware = queryRedactionMiddleware();
    expect(middleware).toBeDefined();
    expect(typeof middleware).toBe('function');
  });

  it('should redact sensitive query parameters', () => {
    const middleware = queryRedactionMiddleware();
    
    middleware(req, res, next);
    
    expect(req.query.password).toBe('[REDACTED]');
  });

  it('should preserve non-sensitive query parameters', () => {
    const middleware = queryRedactionMiddleware();
    
    middleware(req, res, next);
    
    expect(req.query.search).toBe('test');
  });

  it('should handle custom field redaction', () => {
    const middleware = queryRedactionMiddleware({
      fields: ['search', 'customSecret']
    });
    
    middleware(req, res, next);
    
    expect(req.query.search).toBe('[REDACTED]');
  });

  it('should call next() middleware function', () => {
    const middleware = queryRedactionMiddleware();
    
    middleware(req, res, next);
    
    expect(next).toHaveBeenCalled();
  });

  it('should handle empty query object', () => {
    req.query = {};
    const middleware = queryRedactionMiddleware();
    
    middleware(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});

describe('Morgan Middleware - bodyRedactionMiddleware', () => {
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    next = vi.fn();
    req = {
      body: {
        username: 'john',
        password: 'secret123',
        email: 'john@example.com'
      }
    };
    res = {};
  });

  it('should create body redaction middleware', () => {
    const middleware = bodyRedactionMiddleware();
    expect(middleware).toBeDefined();
    expect(typeof middleware).toBe('function');
  });

  it('should redact sensitive body fields', () => {
    const middleware = bodyRedactionMiddleware();
    
    middleware(req, res, next);
    
    expect(req.body.password).toBe('[REDACTED]');
  });

  it('should preserve non-sensitive body fields', () => {
    const middleware = bodyRedactionMiddleware();
    
    middleware(req, res, next);
    
    expect(req.body.username).toBe('john');
    expect(req.body.email).toBe('john@example.com');
  });

  it('should handle custom field redaction', () => {
    const middleware = bodyRedactionMiddleware({
      fields: ['email', 'internalId']
    });
    
    middleware(req, res, next);
    
    expect(req.body.email).toBe('[REDACTED]');
  });

  it('should call next() middleware function', () => {
    const middleware = bodyRedactionMiddleware();
    
    middleware(req, res, next);
    
    expect(next).toHaveBeenCalled();
  });

  it('should handle nested body objects', () => {
    req.body = {
      user: {
        credentials: {
          password: 'secret',
          token: 'token123'
        }
      }
    };
    
    const middleware = bodyRedactionMiddleware();
    middleware(req, res, next);
    
    expect(req.body.user.credentials.password).toBe('[REDACTED]');
  });

  it('should handle array body fields', () => {
    req.body = {
      users: [
        { password: 'pass1' },
        { password: 'pass2' }
      ]
    };
    
    const middleware = bodyRedactionMiddleware();
    middleware(req, res, next);
    
    expect(req.body.users[0].password).toBe('[REDACTED]');
    expect(req.body.users[1].password).toBe('[REDACTED]');
  });

  it('should handle non-object body', () => {
    req.body = 'string body';
    const middleware = bodyRedactionMiddleware();
    
    middleware(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it('should handle null body', () => {
    req.body = null;
    const middleware = bodyRedactionMiddleware();
    
    middleware(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});
