import { CustomRedactionPattern } from '../types/index.js';

/**
 * Redact sensitive patterns from a string
 */
export function redactString(value: string, patterns: CustomRedactionPattern[], replacement: string): string {
  if (typeof value !== 'string') {
    return value;
  }

  let result = value;

  for (const pattern of patterns) {
    try {
      const replacementValue = pattern.replacement ?? replacement;
      if (typeof replacementValue === 'string') {
        result = result.replace(pattern.pattern, replacementValue);
      } else if (typeof replacementValue === 'function') {
        result = result.replace(pattern.pattern, replacementValue);
      }
    } catch {
      // If pattern fails to execute, skip it
      continue;
    }
  }

  return result;
}
