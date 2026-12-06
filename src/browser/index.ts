/**
 * log-secret-guard - Browser Support
 * 
 * Provides browser-compatible secret redaction for client-side logging.
 * Supports UMD and ESM builds for modern browsers.
 */

import { createLogGuard as createNodeGuard } from '../index';
import type { LogGuardOptions } from '../types';

/**
 * Browser-specific log guard configuration
 */
export interface BrowserLogGuardOptions extends LogGuardOptions {
  /**
   * Enable console integration
   */
  enableConsoleRedaction?: boolean;
  
  /**
   * Clean localStorage keys
   */
  cleanLocalStorage?: boolean;
  
  /**
   * Clean sessionStorage keys
   */
  cleanSessionStorage?: boolean;
  
  /**
   * Enable React DevTools integration
   */
  reactDevTools?: boolean;
  
  /**
   * WebSocket message redaction
   */
  redactWebSockets?: boolean;
}

/**
 * Create a browser-compatible log guard
 * 
 * @example
 * ```typescript
 * const guard = createBrowserGuard({
 *   preset: 'default',
 *   enableConsoleRedaction: true,
 *   cleanLocalStorage: true
 * });
 * 
 * // All console logs are automatically redacted
 * console.log({ password: 'secret' });
 * // Output: { password: '[REDACTED]' }
 * ```
 */
export function createBrowserGuard(options: BrowserLogGuardOptions = {}) {
  // Create base guard
  const guard = createNodeGuard(options);
  
  // Store original console methods
  const originalLog = console.log;
  const originalError = console.error;
  const originalWarn = console.warn;
  const originalInfo = console.info;
  const originalDebug = console.debug;
  
  // Store original storage
  const originalLocalStorage = typeof localStorage !== 'undefined' ? localStorage : null;
  const originalSessionStorage = typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  
  if (options.enableConsoleRedaction) {
    // Wrap console methods
    console.log = function(...args: any[]) {
      const redacted = args.map(arg => {
        if (typeof arg === 'object') {
          return guard.redact(arg);
        } else if (typeof arg === 'string') {
          return guard.redactString(arg);
        }
        return arg;
      });
      originalLog.apply(console, redacted);
    };
    
    console.error = function(...args: any[]) {
      const redacted = args.map(arg => {
        if (typeof arg === 'object') {
          return guard.redact(arg);
        } else if (typeof arg === 'string') {
          return guard.redactString(arg);
        }
        return arg;
      });
      originalError.apply(console, redacted);
    };
    
    console.warn = function(...args: any[]) {
      const redacted = args.map(arg => {
        if (typeof arg === 'object') {
          return guard.redact(arg);
        } else if (typeof arg === 'string') {
          return guard.redactString(arg);
        }
        return arg;
      });
      originalWarn.apply(console, redacted);
    };
    
    console.info = function(...args: any[]) {
      const redacted = args.map(arg => {
        if (typeof arg === 'object') {
          return guard.redact(arg);
        } else if (typeof arg === 'string') {
          return guard.redactString(arg);
        }
        return arg;
      });
      originalInfo.apply(console, redacted);
    };
    
    console.debug = function(...args: any[]) {
      const redacted = args.map(arg => {
        if (typeof arg === 'object') {
          return guard.redact(arg);
        } else if (typeof arg === 'string') {
          return guard.redactString(arg);
        }
        return arg;
      });
      originalDebug.apply(console, redacted);
    };
  }
  
  // Storage cleaning
  const cleanStorageKey = (key: string): void => {
    // Check if key contains sensitive information
    const sensitiveKeywords = ['password', 'token', 'secret', 'apikey', 'api_key', 'auth'];
    const isSensitive = sensitiveKeywords.some(keyword => 
      key.toLowerCase().includes(keyword)
    );
    
    if (isSensitive && originalLocalStorage) {
      originalLocalStorage.removeItem(key);
    }
  };
  
  if (options.cleanLocalStorage && originalLocalStorage) {
    // Clean sensitive keys from localStorage
    for (let i = 0; i < originalLocalStorage.length; i++) {
      const key = originalLocalStorage.key(i);
      if (key) cleanStorageKey(key);
    }
  }
  
  if (options.cleanSessionStorage && originalSessionStorage) {
    // Clean sensitive keys from sessionStorage
    for (let i = 0; i < originalSessionStorage.length; i++) {
      const key = originalSessionStorage.key(i);
      if (key) cleanStorageKey(key);
    }
  }
  
  return guard;
}

export default createBrowserGuard;
