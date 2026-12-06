/**
 * log-secret-guard - Bunyan Logger Integration
 * 
 * Provides Bunyan stream integration for automatic log redaction.
 */

import { createLogGuard } from '../index';
import type { LogGuardOptions } from '../types';

/**
 * Bunyan stream redaction handler
 */
export interface BunyanStreamHandler {
  write(record: any): void;
}

/**
 * Create a Bunyan stream for log redaction
 * 
 * @example
 * ```typescript
 * import bunyan from 'bunyan';
 * import { createBunyanStream } from 'log-secret-guard/bunyan';
 * 
 * const logger = bunyan.createLogger({
 *   name: 'myapp',
 *   streams: [{
 *     stream: createBunyanStream({
 *       preset: 'default'
 *     })
 *   }]
 * });
 * 
 * logger.info({ password: 'secret' });
 * // Output: { password: '[REDACTED]' }
 * ```
 */
export function createBunyanStream(options: LogGuardOptions = {}): BunyanStreamHandler {
  const guard = createLogGuard(options);
  
  return {
    write(record: any): void {
      if (!record || typeof record !== 'object') {
        return;
      }
      
      try {
        // Redact the entire record
        const redacted = guard.redact({ ...record });
        
        // Output redacted record as JSON
        process.stdout.write(JSON.stringify(redacted) + '\n');
      } catch (error) {
        // Fallback: output original record if redaction fails
        process.stdout.write(JSON.stringify(record) + '\n');
      }
    }
  };
}

/**
 * Create a Bunyan child logger with redaction
 * 
 * @example
 * ```typescript
 * const childLogger = createBunyanChild(parentLogger, {
 *   fields: ['userId', 'sessionId']
 * });
 * ```
 */
export function createBunyanChild(
  parentLogger: any,
  options: LogGuardOptions = {}
) {
  const guard = createLogGuard(options);
  
  const childLogger = parentLogger.child({});
  
  // Wrap child logger methods
  const originalInfo = childLogger.info.bind(childLogger);
  const originalError = childLogger.error.bind(childLogger);
  const originalWarn = childLogger.warn.bind(childLogger);
  const originalDebug = childLogger.debug.bind(childLogger);
  
  childLogger.info = function(obj: any, ...args: any[]) {
    const redacted = typeof obj === 'object' ? guard.redact(obj) : obj;
    originalInfo(redacted, ...args);
  };
  
  childLogger.error = function(obj: any, ...args: any[]) {
    const redacted = typeof obj === 'object' ? guard.redact(obj) : obj;
    originalError(redacted, ...args);
  };
  
  childLogger.warn = function(obj: any, ...args: any[]) {
    const redacted = typeof obj === 'object' ? guard.redact(obj) : obj;
    originalWarn(redacted, ...args);
  };
  
  childLogger.debug = function(obj: any, ...args: any[]) {
    const redacted = typeof obj === 'object' ? guard.redact(obj) : obj;
    originalDebug(redacted, ...args);
  };
  
  return childLogger;
}

/**
 * Bunyan ring buffer handler with redaction
 */
export function createBunyanRingBuffer(
  size: number = 100,
  options: LogGuardOptions = {}
) {
  const guard = createLogGuard(options);
  const buffer: any[] = [];
  let writeIndex = 0;
  
  return {
    write(record: any): void {
      if (!record || typeof record !== 'object') {
        return;
      }
      
      try {
        const redacted = guard.redact({ ...record });
        
        if (buffer.length < size) {
          buffer.push(redacted);
        } else {
          buffer[writeIndex] = redacted;
          writeIndex = (writeIndex + 1) % size;
        }
      } catch (error) {
        // Silently ignore redaction errors
      }
    },
    
    getRecords(): any[] {
      return [...buffer];
    },
    
    clear(): void {
      buffer.length = 0;
      writeIndex = 0;
    }
  };
}

export default createBunyanStream;
