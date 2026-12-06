/**
 * Performance Benchmarks for Pattern Matching
 * 
 * Measures performance improvements across releases
 */

/**
 * Benchmark interface
 */
export interface BenchmarkResult {
  name: string;
  iterations: number;
  timeMs: number;
  opsPerSec: number;
  avgTimeMs: number;
}

/**
 * Run pattern matching benchmark
 */
export function benchmarkPatternMatching(): BenchmarkResult {
  const pattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  const testString = 'user@example.com and admin@company.org with test@domain.net';
  const iterations = 100000;
  
  const start = performance.now();
  
  for (let i = 0; i < iterations; i++) {
    const matches = testString.match(pattern);
  }
  
  const end = performance.now();
  const timeMs = end - start;
  const opsPerSec = (iterations / timeMs) * 1000;
  
  return {
    name: 'Pattern Matching (Email)',
    iterations,
    timeMs,
    opsPerSec,
    avgTimeMs: timeMs / iterations
  };
}

/**
 * Run field detection benchmark
 */
export function benchmarkFieldDetection(): BenchmarkResult {
  const testObj = {
    username: 'john_doe',
    password: 'secure_password_123',
    email: 'john@example.com',
    apiKey: 'sk_live_abc123',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    ssn: '123-45-6789',
    creditCard: '4532-1234-5678-9010'
  };
  
  const sensitiveFields = new Set([
    'password', 'apikey', 'api_key', 'token', 'secret',
    'ssn', 'creditcard', 'credit_card', 'pin'
  ]);
  
  const iterations = 50000;
  const start = performance.now();
  
  for (let i = 0; i < iterations; i++) {
    for (const key of Object.keys(testObj)) {
      sensitiveFields.has(key.toLowerCase());
    }
  }
  
  const end = performance.now();
  const timeMs = end - start;
  const opsPerSec = (iterations / timeMs) * 1000;
  
  return {
    name: 'Field Detection',
    iterations,
    timeMs,
    opsPerSec,
    avgTimeMs: timeMs / iterations
  };
}

/**
 * Run object cloning benchmark
 */
export function benchmarkObjectCloning(): BenchmarkResult {
  const testObj = {
    user: {
      name: 'John',
      email: 'john@example.com',
      address: {
        street: '123 Main St',
        city: 'Springfield'
      }
    },
    metadata: {
      created: new Date(),
      updated: new Date()
    }
  };
  
  const iterations = 50000;
  const start = performance.now();
  
  for (let i = 0; i < iterations; i++) {
    JSON.parse(JSON.stringify(testObj));
  }
  
  const end = performance.now();
  const timeMs = end - start;
  const opsPerSec = (iterations / timeMs) * 1000;
  
  return {
    name: 'Object Cloning (Deep)',
    iterations,
    timeMs,
    opsPerSec,
    avgTimeMs: timeMs / iterations
  };
}

/**
 * Run redaction benchmark
 */
export function benchmarkRedaction(): BenchmarkResult {
  const sensitiveFields = new Set(['password', 'token', 'apikey', 'secret']);
  const testObj = {
    username: 'user123',
    password: 'secure_pass',
    token: 'abc123xyz',
    email: 'user@example.com'
  };
  
  const iterations = 10000;
  const start = performance.now();
  
  for (let i = 0; i < iterations; i++) {
    const redacted = { ...testObj };
    for (const key of Object.keys(redacted)) {
      if (sensitiveFields.has(key.toLowerCase())) {
        redacted[key] = '[REDACTED]';
      }
    }
  }
  
  const end = performance.now();
  const timeMs = end - start;
  const opsPerSec = (iterations / timeMs) * 1000;
  
  return {
    name: 'Full Redaction Cycle',
    iterations,
    timeMs,
    opsPerSec,
    avgTimeMs: timeMs / iterations
  };
}

/**
 * Run all benchmarks
 */
export function runAllBenchmarks() {
  console.log('\n=== Performance Benchmarks ===\n');
  
  const results = [
    benchmarkPatternMatching(),
    benchmarkFieldDetection(),
    benchmarkObjectCloning(),
    benchmarkRedaction()
  ];
  
  console.log('Results:\n');
  results.forEach(result => {
    console.log(`${result.name}`);
    console.log(`  Iterations: ${result.iterations}`);
    console.log(`  Total Time: ${result.timeMs.toFixed(2)}ms`);
    console.log(`  Ops/sec: ${result.opsPerSec.toFixed(0)}`);
    console.log(`  Avg Time: ${result.avgTimeMs.toFixed(4)}ms\n`);
  });
  
  return results;
}

export default runAllBenchmarks;
