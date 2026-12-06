import { createLogGuard } from '../core/create-guard.js';
import { LogGuardOptions } from '../types/index.js';

/**
 * Create a Pino redaction configuration
 *
 * Usage:
 * ```
 * import pino from 'pino';
 * import { createPinoRedaction } from 'log-secret-guard/pino';
 *
 * const logger = pino({
 *   redact: createPinoRedaction()
 * });
 * ```
 */
export function createPinoRedaction(options: LogGuardOptions = {}) {
  const guard = createLogGuard(options);

  return {
    // Redact paths - this is used by Pino's native redaction
    paths: [] as string[],
    // Custom redaction function
    censor: (value: unknown) => {
      return guard.redact(value);
    },
  };
}

/**
 * Alternative Pino integration using a serializer
 * Some projects may prefer this approach
 *
 * Usage:
 * ```
 * import pino from 'pino';
 * import { createPinoSerializer } from 'log-secret-guard/pino';
 *
 * const logger = pino({
 *   serializers: {
 *     err: createPinoSerializer()
 *   }
 * });
 * ```
 */
export function createPinoSerializer(options: LogGuardOptions = {}) {
  const guard = createLogGuard(options);

  return (value: unknown) => {
    return guard.redact(value);
  };
}
