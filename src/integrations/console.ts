import { createLogGuard } from '../core/create-guard.js';
import { LogGuardOptions } from '../types/index.js';

type ConsoleMethod = 'log' | 'error' | 'warn' | 'info' | 'debug';

let patchedMethods: Map<ConsoleMethod, typeof console.log> | null = null;

/**
 * Install a guard on console methods to automatically redact logs
 *
 * Usage:
 * ```
 * import { installConsoleGuard } from 'log-secret-guard/console';
 *
 * const restore = installConsoleGuard();
 *
 * console.log({ password: 'secret123' });
 * // Output: { password: '[REDACTED]' }
 *
 * restore();
 * ```
 *
 * @returns A function to restore original console methods
 */
export function installConsoleGuard(options: LogGuardOptions = {}): () => void {
  if (patchedMethods !== null) {
    throw new Error('Console guard already installed. Call restore() first.');
  }

  const guard = createLogGuard(options);
  const methods: ConsoleMethod[] = ['log', 'error', 'warn', 'info', 'debug'];
  patchedMethods = new Map();

  for (const method of methods) {
    const originalMethod = console[method];
    patchedMethods.set(method, originalMethod);

    (console as Record<ConsoleMethod, typeof console.log>)[method] = function (...args: unknown[]) {
      const redactedArgs = args.map((arg) => guard.redact(arg));
      originalMethod.apply(console, redactedArgs);
    };
  }

  return () => {
    if (patchedMethods === null) {
      throw new Error('Console guard not installed');
    }

    for (const method of methods) {
      const originalMethod = patchedMethods.get(method);
      if (originalMethod) {
        (console as Record<ConsoleMethod, typeof console.log>)[method] = originalMethod;
      }
    }

    patchedMethods = null;
  };
}

/**
 * Check if console guard is currently installed
 */
export function isConsoleGuardInstalled(): boolean {
  return patchedMethods !== null;
}

/**
 * Remove the console guard if it's installed
 */
export function uninstallConsoleGuard(): void {
  if (patchedMethods === null) {
    throw new Error('Console guard not installed');
  }

  const methods: ConsoleMethod[] = ['log', 'error', 'warn', 'info', 'debug'];
  for (const method of methods) {
    const originalMethod = patchedMethods.get(method);
    if (originalMethod) {
      (console as Record<ConsoleMethod, typeof console.log>)[method] = originalMethod;
    }
  }

  patchedMethods = null;
}
