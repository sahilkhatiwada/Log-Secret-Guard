import { createLogGuard } from '../core/create-guard.js';
import { LogGuardOptions } from '../types/index.js';

/**
 * Create a Winston format for redacting sensitive information
 *
 * Usage:
 * ```
 * import winston from 'winston';
 * import { createWinstonRedaction } from 'log-secret-guard/winston';
 *
 * const logger = winston.createLogger({
 *   format: winston.format.combine(
 *     createWinstonRedaction(),
 *     winston.format.json()
 *   ),
 *   transports: [
 *     new winston.transports.Console()
 *   ]
 * });
 * ```
 */
export function createWinstonRedaction(options: LogGuardOptions = {}) {
  const guard = createLogGuard(options);

  // Return a Winston format object
  return {
    transform(info: Record<string, unknown>, _opts: unknown) {
      // Redact the entire log object
      const redacted = guard.redact(info);

      // Merge redacted properties back into info
      if (typeof redacted === 'object' && redacted !== null && !Array.isArray(redacted)) {
        for (const [key, value] of Object.entries(redacted as Record<string, unknown>)) {
          info[key] = value;
        }
      }

      return info;
    },
  };
}

/**
 * Create a Winston format using a custom formatter
 * Alternative approach that may better integrate with Winston's pipeline
 *
 * Usage:
 * ```
 * import winston from 'winston';
 * import { createWinstonFormatter } from 'log-secret-guard/winston';
 *
 * const logger = winston.createLogger({
 *   format: winston.format.combine(
 *     createWinstonFormatter(),
 *     winston.format.json()
 *   ),
 *   transports: [
 *     new winston.transports.Console()
 *   ]
 * });
 * ```
 */
export function createWinstonFormatter(options: LogGuardOptions = {}) {
  const guard = createLogGuard(options);

  return {
    transform(info: Record<string, unknown>, _opts: unknown) {
      // Redact message if it's a string
      if (typeof info.message === 'string') {
        info.message = guard.redactString(info.message);
      }

      // Redact metadata
      if (info.meta !== undefined) {
        info.meta = guard.redact(info.meta);
      }

      // Redact the entire info object (excluding reserved fields)
      const reserved = ['level', 'message', 'timestamp', 'label'];
      for (const [key, value] of Object.entries(info)) {
        if (!reserved.includes(key) && typeof value !== 'function') {
          info[key] = guard.redact(value);
        }
      }

      return info;
    },
  };
}
