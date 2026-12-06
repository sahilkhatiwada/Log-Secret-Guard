import { CustomRedactionPattern, LogGuardOptions } from '../types/index.js';
import { isSensitiveKey } from '../utils/is-sensitive-key.js';
import { redactString } from './redact-string.js';

interface RedactionContext {
  options: Required<LogGuardOptions>;
  patterns: CustomRedactionPattern[];
  sensitiveFields: string[];
  seen: WeakMap<object, boolean>;
}

/**
 * Redact sensitive information from an object or value
 */
export function redactObject(value: unknown, options: Required<LogGuardOptions>): unknown {
  const patterns = options.patterns || [];
  const sensitiveFields = options.fields || [];

  const context: RedactionContext = {
    options,
    patterns,
    sensitiveFields,
    seen: new WeakMap(),
  };

  return redactValue(value, context, 0);
}

function redactValue(value: unknown, context: RedactionContext, depth: number): unknown {
  // Check depth limit
  if (depth > context.options.maxDepth) {
    return value;
  }

  if (value === null || value === undefined) {
    return value;
  }

  // Handle primitives
  if (typeof value !== 'object') {
    if (typeof value === 'string') {
      return redactString(value, context.patterns, context.options.replacement);
    }
    return value;
  }

  // Check for circular reference
  if (context.seen.has(value as object)) {
    return value;
  }

  // Mark as seen to avoid circular references
  context.seen.set(value as object, true);

  // Handle special object types
  if (value instanceof Date || value instanceof Buffer) {
    return value;
  }

  if (value instanceof Error) {
    return redactError(value as Error, context, depth);
  }

  if (Array.isArray(value)) {
    return redactArray(value, context, depth);
  }

  if (value instanceof Map) {
    return redactMap(value, context, depth);
  }

  if (value instanceof Set) {
    return redactSet(value, context, depth);
  }

  // Handle regular objects
  return redactPlainObject(value, context, depth);
}

function redactPlainObject(
  value: object,
  context: RedactionContext,
  depth: number
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const obj = value as Record<string, unknown>;

  for (const key of Object.keys(obj)) {
    const propValue = obj[key];
    const isSensitive = isSensitiveKey(key, context.sensitiveFields, context.options.caseSensitive);

    if (isSensitive) {
      // Preserve null and undefined values
      if (propValue === null || propValue === undefined) {
        result[key] = propValue;
      } else {
        result[key] = context.options.replacement;
      }
    } else {
      try {
        result[key] = redactValue(propValue, context, depth + 1);
      } catch {
        // If property access throws, skip it
        result[key] = value;
      }
    }
  }

  // Handle symbol keys
  const symbols = Object.getOwnPropertySymbols(obj);
  for (const symbol of symbols) {
    try {
      const descriptor = Object.getOwnPropertyDescriptor(obj, symbol);
      if (descriptor?.value !== undefined) {
        result[symbol as unknown as string] = redactValue(descriptor.value, context, depth + 1);
      }
    } catch {
      // Skip if access fails
    }
  }

  return result;
}

function redactArray(value: unknown[], context: RedactionContext, depth: number): unknown[] {
  return value.map((item) => redactValue(item, context, depth + 1));
}

function redactMap(value: Map<unknown, unknown>, context: RedactionContext, depth: number): Map<unknown, unknown> {
  const result = new Map();

  for (const [key, val] of value) {
    result.set(key, redactValue(val, context, depth + 1));
  }

  return result;
}

function redactSet(value: Set<unknown>, context: RedactionContext, depth: number): Set<unknown> {
  const result = new Set();

  for (const item of value) {
    result.add(redactValue(item, context, depth + 1));
  }

  return result;
}

function redactError(error: Error, context: RedactionContext, depth: number): Error {
  const errorClone = new Error(redactString(error.message, context.patterns, context.options.replacement));
  errorClone.name = error.name;

  // Redact stack trace - be careful not to lose too much info
  if (error.stack) {
    errorClone.stack = redactString(error.stack, context.patterns, context.options.replacement);
  }

  // Copy and redact custom properties
  for (const key of Object.keys(error)) {
    if (key !== 'message' && key !== 'name' && key !== 'stack') {
      const isSensitive = isSensitiveKey(key, context.sensitiveFields, context.options.caseSensitive);

      if (isSensitive) {
        (errorClone as unknown as Record<string, unknown>)[key] = context.options.replacement;
      } else {
        try {
          const propValue = (error as unknown as Record<string, unknown>)[key];
          (errorClone as unknown as Record<string, unknown>)[key] = redactValue(propValue, context, depth + 1);
        } catch {
          // Skip if access fails
        }
      }
    }
  }

  // Handle cause property (Node.js 16.9+)
  if ('cause' in error && error.cause !== undefined) {
    (errorClone as unknown as Record<string, unknown>).cause = redactValue(error.cause, context, depth + 1);
  }

  return errorClone;
}
