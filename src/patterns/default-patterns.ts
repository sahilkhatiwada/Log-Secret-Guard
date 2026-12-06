import { CustomRedactionPattern } from '../types/index.js';

/**
 * Default sensitive field names for redaction
 */
export const DEFAULT_SENSITIVE_FIELDS = [
  'password',
  'passwd',
  'secret',
  'api_key',
  'apiKey',
  'access_token',
  'accessToken',
  'refresh_token',
  'refreshToken',
  'bearer',
  'authorization',
  'auth',
  'cookie',
  'set-cookie',
  'session',
  'sessionId',
  'session_id',
  'private_key',
  'privateKey',
  'database_url',
  'databaseUrl',
  'connection_string',
  'connectionString',
  'db_password',
  'dbPassword',
  'client_secret',
  'clientSecret',
  'client_id',
  'jwt',
  'token',
];

/**
 * Default patterns for detecting common secret formats
 */
export const DEFAULT_PATTERNS: CustomRedactionPattern[] = [
  {
    name: 'bearer-token',
    pattern: /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
    replacement: 'Bearer [REDACTED]',
  },
  {
    name: 'jwt-like',
    pattern: /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
    replacement: '[JWT_REDACTED]',
  },
  {
    name: 'api-key-format',
    pattern: /(?:api[_-]?key|apikey)[\s:=]+([A-Za-z0-9\-._~+/]+=*)/gi,
    replacement: 'api_key=[REDACTED]',
  },
  {
    name: 'aws-access-key',
    pattern: /AKIA[0-9A-Z]{16}/g,
    replacement: '[AWS_KEY_REDACTED]',
  },
  {
    name: 'private-key-block',
    pattern: /-----BEGIN\s(?:RSA|DSA|EC|OPENSSH)\s(?:PRIVATE|PUBLIC)\sKEY-----[\s\S]*?-----END\s(?:RSA|DSA|EC|OPENSSH)\s(?:PRIVATE|PUBLIC)\sKEY-----/g,
    replacement: '[PRIVATE_KEY_REDACTED]',
  },
  {
    name: 'connection-string-with-password',
    pattern: /(?:mongodb|postgres|mysql|mssql):\/\/[^:]+:([^@]+)@/gi,
    replacement: (match: string) => match.replace(/:[^@]+@/, ':[REDACTED]@'),
  },
];

/**
 * Additional patterns for strict mode
 */
export const STRICT_PATTERNS: CustomRedactionPattern[] = [
  ...DEFAULT_PATTERNS,
  {
    name: 'generic-secret',
    pattern: /(?:secret|credential|token|key)[\s:=]+([^\s,};"\]]+)/gi,
    replacement: (match: string) => `${match.split(/[\s:=]/)[0]}=[REDACTED]`,
  },
  {
    name: 'base64-encoded-potential',
    pattern: /(?:payload|data|credentials)[\s:=]+([A-Za-z0-9+/]{20,}={0,2})/g,
    replacement: '[BASE64_REDACTED]',
  },
];

/**
 * Additional sensitive fields for strict mode
 */
export const STRICT_SENSITIVE_FIELDS = [
  ...DEFAULT_SENSITIVE_FIELDS,
  'credentials',
  'credential',
  'payload',
  'data',
  'sensitive',
  'config',
  'configuration',
];

/**
 * Pattern for email addresses
 */
export const EMAIL_PATTERN: CustomRedactionPattern = {
  name: 'email',
  pattern: /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*/g,
  replacement: '[EMAIL_REDACTED]',
};

/**
 * Pattern for phone numbers
 */
export const PHONE_PATTERN: CustomRedactionPattern = {
  name: 'phone',
  pattern: /(?:\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/g,
  replacement: '[PHONE_REDACTED]',
};
