/**
 * Configuration for custom redaction patterns
 */
export interface CustomRedactionPattern {
  /** Unique name for this pattern */
  name: string;
  /** Regular expression to match secrets */
  pattern: RegExp;
  /** Replacement string (use $1, $2, etc. for capture groups) or function */
  replacement?: string | ((match: string) => string);
}

/**
 * Information about a detected secret
 */
export interface DetectionInfo {
  /** Type of detection: 'field' or 'pattern' */
  type: 'field' | 'pattern';
  /** Name of the field or pattern that matched */
  name: string;
  /** Location in the object hierarchy */
  path: string[];
  /** Whether this was redacted */
  redacted: boolean;
}

/**
 * Options for configuring LogGuard
 */
export interface LogGuardOptions {
  /** Preset configuration: 'default', 'strict', or 'privacy' */
  preset?: 'default' | 'strict' | 'privacy';

  /** String to use for redaction (default: '[REDACTED]') */
  replacement?: string;

  /** Additional sensitive field names to redact */
  fields?: string[];

  /** Custom regex patterns for secret detection */
  patterns?: CustomRedactionPattern[];

  /** Whether to redact email addresses (privacy preset) */
  redactEmails?: boolean;

  /** Whether to redact phone numbers (privacy preset) */
  redactPhoneNumbers?: boolean;

  /** Case-sensitive field matching (default: false) */
  caseSensitive?: boolean;

  /** Maximum object depth to traverse (default: 100) */
  maxDepth?: number;

  /** Callback when a secret is detected (must not expose secret value) */
  onDetection?: (detection: DetectionInfo) => void;
}

/**
 * Main interface for the LogGuard instance
 */
export interface LogGuard {
  /** Redact sensitive information from an object or value */
  redact(value: unknown, options?: Partial<LogGuardOptions>): unknown;

  /** Redact sensitive patterns from a string */
  redactString(value: string, options?: Partial<LogGuardOptions>): string;

  /** Get the current configuration */
  getConfig(): Omit<Required<LogGuardOptions>, 'onDetection'> & { onDetection: (detection: DetectionInfo) => void };
}
