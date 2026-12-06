import { LogGuardOptions, CustomRedactionPattern } from '../types/index.js';

/**
 * Validate and normalize LogGuard options
 */
export function validateOptions(options: LogGuardOptions): void {
  if (options.maxDepth !== undefined) {
    if (typeof options.maxDepth !== 'number' || options.maxDepth < 1) {
      throw new Error('maxDepth must be a positive number');
    }
  }

  if (options.replacement !== undefined && typeof options.replacement !== 'string') {
    throw new Error('replacement must be a string');
  }

  if (options.preset !== undefined && !['default', 'strict', 'privacy'].includes(options.preset)) {
    throw new Error("preset must be 'default', 'strict', or 'privacy'");
  }

  if (options.caseSensitive !== undefined && typeof options.caseSensitive !== 'boolean') {
    throw new Error('caseSensitive must be a boolean');
  }

  if (options.redactEmails !== undefined && typeof options.redactEmails !== 'boolean') {
    throw new Error('redactEmails must be a boolean');
  }

  if (options.redactPhoneNumbers !== undefined && typeof options.redactPhoneNumbers !== 'boolean') {
    throw new Error('redactPhoneNumbers must be a boolean');
  }

  if (options.fields !== undefined) {
    if (!Array.isArray(options.fields)) {
      throw new Error('fields must be an array of strings');
    }
    for (const field of options.fields) {
      if (typeof field !== 'string') {
        throw new Error('fields array must contain only strings');
      }
    }
  }

  if (options.patterns !== undefined) {
    if (!Array.isArray(options.patterns)) {
      throw new Error('patterns must be an array');
    }
    for (const pattern of options.patterns) {
      validatePattern(pattern);
    }
  }

  if (options.onDetection !== undefined && typeof options.onDetection !== 'function') {
    throw new Error('onDetection must be a function');
  }
}

/**
 * Validate a custom redaction pattern
 */
export function validatePattern(pattern: CustomRedactionPattern): void {
  if (!pattern.name || typeof pattern.name !== 'string') {
    throw new Error('Pattern must have a non-empty name');
  }

  if (!(pattern.pattern instanceof RegExp)) {
    throw new Error(`Pattern "${pattern.name}" must have a RegExp pattern`);
  }

  // Check for catastrophic backtracking signatures
  const patternStr = pattern.pattern.source;
  if (patternStr.includes('.*.*') || patternStr.includes('.+.+') || patternStr.includes('(.*)*')) {
    throw new Error(
      `Pattern "${pattern.name}" contains potential catastrophic backtracking. ` +
        'Avoid nested quantifiers like (.*)*  or .*.*'
    );
  }

  if (
    pattern.replacement !== undefined &&
    typeof pattern.replacement !== 'string' &&
    typeof pattern.replacement !== 'function'
  ) {
    throw new Error(`Pattern "${pattern.name}" replacement must be a string or function`);
  }
}
