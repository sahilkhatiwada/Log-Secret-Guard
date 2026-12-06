import { LogGuard, LogGuardOptions, CustomRedactionPattern } from '../types/index.js';
import { validateOptions, validatePattern } from '../utils/validate-options.js';
import {
  DEFAULT_SENSITIVE_FIELDS,
  DEFAULT_PATTERNS,
  STRICT_PATTERNS,
  STRICT_SENSITIVE_FIELDS,
  EMAIL_PATTERN,
  PHONE_PATTERN,
} from '../patterns/default-patterns.js';
import { redactObject } from './redact-object.js';
import { redactString } from './redact-string.js';

/**
 * Create a configured LogGuard instance
 */
export function createLogGuard(userOptions: LogGuardOptions = {}): LogGuard {
  validateOptions(userOptions);

  const preset = userOptions.preset ?? 'default';
  const replacement = userOptions.replacement ?? '[REDACTED]';
  const caseSensitive = userOptions.caseSensitive ?? false;
  const maxDepth = userOptions.maxDepth ?? 100;
  const redactEmails = userOptions.redactEmails ?? (preset === 'privacy');
  const redactPhoneNumbers = userOptions.redactPhoneNumbers ?? (preset === 'privacy');

  // Build field list based on preset and user options
  let fields: string[];
  switch (preset) {
    case 'strict':
      fields = [...STRICT_SENSITIVE_FIELDS];
      break;
    case 'privacy':
      fields = [...STRICT_SENSITIVE_FIELDS];
      break;
    case 'default':
    default:
      fields = [...DEFAULT_SENSITIVE_FIELDS];
      break;
  }

  // Add user-provided fields
  if (userOptions.fields) {
    fields = [...new Set([...fields, ...userOptions.fields])];
  }

  // Build pattern list based on preset and user options
  let patterns: CustomRedactionPattern[];
  switch (preset) {
    case 'strict':
      patterns = [...STRICT_PATTERNS];
      break;
    case 'privacy':
    case 'default':
    default:
      patterns = [...DEFAULT_PATTERNS];
      break;
  }

  // Add email and phone patterns if enabled
  if (redactEmails) {
    patterns = [...patterns, EMAIL_PATTERN];
  }

  if (redactPhoneNumbers) {
    patterns = [...patterns, PHONE_PATTERN];
  }

  // Add user-provided patterns and validate them
  if (userOptions.patterns) {
    for (const pattern of userOptions.patterns) {
      validatePattern(pattern);
    }
    patterns = [...patterns, ...userOptions.patterns];
  }

  // Compile patterns for efficiency
  const compiledPatterns = patterns.map((p) => ({
    name: p.name,
    pattern: new RegExp(p.pattern.source, p.pattern.flags),
    replacement: p.replacement,
  }));

  // Create the guard instance
  const guard: LogGuard = {
    redact(value: unknown, options?: Partial<LogGuardOptions>): unknown {
      const mergedOptions = mergeOptions(
        {
          preset,
          replacement,
          fields,
          patterns: compiledPatterns,
          caseSensitive,
          maxDepth,
          redactEmails,
          redactPhoneNumbers,
          onDetection: userOptions.onDetection ?? (() => {}),
        },
        options
      );

      return redactObject(value, mergedOptions);
    },

    redactString(value: string, options?: Partial<LogGuardOptions>): string {
      if (typeof value !== 'string') {
        return value;
      }

      const mergedOptions = mergeOptions(
        {
          preset,
          replacement,
          fields,
          patterns: compiledPatterns,
          caseSensitive,
          maxDepth,
          redactEmails,
          redactPhoneNumbers,
          onDetection: userOptions.onDetection ?? (() => {}),
        },
        options
      );

      return redactString(value, mergedOptions.patterns, mergedOptions.replacement);
    },

    getConfig() {
      return {
        preset,
        replacement,
        fields,
        patterns: compiledPatterns,
        caseSensitive,
        maxDepth,
        redactEmails,
        redactPhoneNumbers,
        onDetection: userOptions.onDetection ?? (() => {}),
      };
    },
  };

  return guard;
}

function mergeOptions(
  baseOptions: Required<LogGuardOptions>,
  userOverrides?: Partial<LogGuardOptions>
): Required<LogGuardOptions> {
  if (!userOverrides) {
    return baseOptions;
  }

  const merged: Required<LogGuardOptions> = {
    preset: (userOverrides.preset as 'default' | 'strict' | 'privacy') ?? baseOptions.preset,
    replacement: userOverrides.replacement ?? baseOptions.replacement,
    fields: userOverrides.fields ?? baseOptions.fields,
    patterns: userOverrides.patterns ?? baseOptions.patterns,
    caseSensitive: userOverrides.caseSensitive ?? baseOptions.caseSensitive,
    maxDepth: userOverrides.maxDepth ?? baseOptions.maxDepth,
    redactEmails: userOverrides.redactEmails ?? baseOptions.redactEmails,
    redactPhoneNumbers: userOverrides.redactPhoneNumbers ?? baseOptions.redactPhoneNumbers,
    onDetection: userOverrides.onDetection ?? baseOptions.onDetection,
  };

  return merged;
}
