import { createLogGuard as _createLogGuard } from './core/create-guard.js';

export type { LogGuard, LogGuardOptions, CustomRedactionPattern, DetectionInfo } from './types/index.js';

export { createLogGuard } from './core/create-guard.js';

// Convenience function for quick redaction of a string with default configuration
export function redactString(value: string, replacement?: string): string {
  const guard = _createLogGuard(replacement ? { replacement } : {});
  return guard.redactString(value);
}
