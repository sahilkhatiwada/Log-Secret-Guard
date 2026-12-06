import { createLogGuard } from '../src/index';
import { CustomRedactionPattern } from '../src/types';

// Custom patterns example
const stripePattern: CustomRedactionPattern = {
  name: 'stripe-key',
  pattern: /sk_[A-Za-z0-9]{20,}/g,
  replacement: '[STRIPE_KEY]',
};

const awsSecretPattern: CustomRedactionPattern = {
  name: 'aws-secret',
  pattern: /aws_secret[\s:=]+([A-Za-z0-9+/]{20,})/gi,
  replacement: 'aws_secret=[AWS_SECRET]',
};

const customFields = ['internalId', 'machineKey', 'serviceToken'];

const guard = createLogGuard({
  preset: 'default',
  patterns: [stripePattern, awsSecretPattern],
  fields: customFields,
});

// Test with custom patterns
const paymentData = {
  customerId: 'cus_12345',
  apiKey: 'sk_test_abc123def456',
  amount: 9999,
  currency: 'USD',
};

console.log('Payment data (custom patterns):');
console.log(guard.redact(paymentData));

// Test with custom fields
const configData = {
  environment: 'production',
  internalId: 'secret-internal-id-12345',
  machineKey: 'key-98765-secret',
  serviceToken: 'token-abc-secret-xyz',
  logLevel: 'debug',
};

console.log('\nConfig data (custom fields):');
console.log(guard.redact(configData));

// Test with string patterns
const logs = [
  'Payment processed with key sk_test_abc123def456',
  'AWS configuration: aws_secret=test123456789012345',
  'Internal service using internalId: secret-internal-id-12345',
];

console.log('\nRedacted log strings:');
logs.forEach((log) => {
  console.log(guard.redactString(log));
});
