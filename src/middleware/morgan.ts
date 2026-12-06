/**
 * log-secret-guard - Morgan Express Middleware
 * 
 * Provides Express middleware for HTTP request/response log redaction.
 */

import { createLogGuard } from '../index';
import type { LogGuardOptions } from '../types';

/**
 * Morgan middleware options
 */
export interface MorganMiddlewareOptions extends LogGuardOptions {
  /**
   * Headers to redact
   */
  redactHeaders?: string[];
  
  /**
   * Redact request body
   */
  redactBody?: boolean;
  
  /**
   * Redact query parameters
   */
  redactQuery?: boolean;
  
  /**
   * Custom logger function
   */
  logger?: (message: string) => void;
}

/**
 * Create Express middleware for HTTP log redaction
 * 
 * @example
 * ```typescript
 * import express from 'express';
 * import { morganMiddleware } from 'log-secret-guard/morgan';
 * 
 * const app = express();
 * 
 * app.use(morganMiddleware({
 *   preset: 'default',
 *   redactHeaders: ['authorization', 'cookie'],
 *   redactBody: true
 * }));
 * ```
 */
export function morganMiddleware(options: MorganMiddlewareOptions = {}) {
  const guard = createLogGuard(options);
  const defaultHeaders = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];
  const headersToRedact = options.redactHeaders || defaultHeaders;
  const logger = options.logger || console.log;
  
  return (req: any, res: any, next: any) => {
    // Store original end function
    const originalEnd = res.end;
    const originalSend = res.send;
    
    // Capture request data
    const requestLog = {
      method: req.method,
      url: req.originalUrl,
      headers: redactHeaders(req.headers, headersToRedact),
      query: options.redactQuery ? guard.redact(req.query) : req.query,
      body: options.redactBody && req.body ? guard.redact(req.body) : req.body,
      ip: req.ip,
      timestamp: new Date().toISOString()
    };
    
    // Track response
    let statusCode = 200;
    let responseBody: any = null;
    
    // Override res.end
    res.end = function(...args: any[]) {
      statusCode = res.statusCode;
      
      const responseLog = {
        statusCode,
        headers: redactHeaders(res.getHeaders?.() || {}, headersToRedact),
        timestamp: new Date().toISOString()
      };
      
      // Log redacted request/response
      const fullLog = {
        request: requestLog,
        response: responseLog
      };
      
      logger(JSON.stringify(fullLog));
      
      return originalEnd.apply(res, args);
    };
    
    // Override res.send
    res.send = function(data: any) {
      responseBody = data;
      return originalSend.apply(res, arguments);
    };
    
    next();
  };
}

/**
 * Redact sensitive headers
 */
function redactHeaders(
  headers: Record<string, any>,
  headersToRedact: string[]
): Record<string, any> {
  const redacted: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(headers)) {
    const lowerKey = key.toLowerCase();
    if (headersToRedact.includes(lowerKey)) {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = value;
    }
  }
  
  return redacted;
}

/**
 * Express middleware for query parameter redaction
 */
export function queryRedactionMiddleware(options: LogGuardOptions = {}) {
  const guard = createLogGuard(options);
  
  return (req: any, res: any, next: any) => {
    // Redact query parameters
    if (req.query && Object.keys(req.query).length > 0) {
      req.query = guard.redact(req.query);
    }
    
    next();
  };
}

/**
 * Express middleware for request body redaction
 */
export function bodyRedactionMiddleware(options: LogGuardOptions = {}) {
  const guard = createLogGuard(options);
  
  return (req: any, res: any, next: any) => {
    // Redact request body
    if (req.body && typeof req.body === 'object') {
      req.body = guard.redact(req.body);
    }
    
    next();
  };
}

export default morganMiddleware;
