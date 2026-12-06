/**
 * Safely clone a value without mutating the original
 * Handles circular references, special objects, and deep nesting
 */
export function safeClone(value: unknown, maxDepth: number): unknown {
  const seen = new WeakMap<object, unknown>();

  function clone(val: unknown, depth: number): unknown {
    if (depth > maxDepth) {
      return val;
    }

    if (val === null || val === undefined) {
      return val;
    }

    // Handle primitives
    if (typeof val !== 'object') {
      return val;
    }

    // Check for circular reference
    if (seen.has(val as object)) {
      return seen.get(val as object);
    }

    // Handle special object types
    if (val instanceof Date) {
      return new Date(val);
    }

    if (val instanceof Buffer) {
      return Buffer.from(val);
    }

    if (val instanceof Error) {
      const errorClone = new Error(val.message);
      errorClone.name = val.name;
      errorClone.stack = val.stack;
      seen.set(val as object, errorClone);
      
      // Copy properties
      for (const key of Object.keys(val)) {
        (errorClone as unknown as Record<string, unknown>)[key] = clone((val as unknown as Record<string, unknown>)[key], depth + 1);
      }
      return errorClone;
    }

    if (Array.isArray(val)) {
      const arrClone: unknown[] = [];
      seen.set(val, arrClone);
      
      for (let i = 0; i < val.length; i++) {
        arrClone[i] = clone(val[i], depth + 1);
      }
      return arrClone;
    }

    if (val instanceof Map) {
      const mapClone = new Map();
      seen.set(val, mapClone);
      
      for (const [key, value] of val) {
        mapClone.set(key, clone(value, depth + 1));
      }
      return mapClone;
    }

    if (val instanceof Set) {
      const setClone = new Set();
      seen.set(val, setClone);
      
      for (const item of val) {
        setClone.add(clone(item, depth + 1));
      }
      return setClone;
    }

    // Handle regular objects
    const objClone: Record<string, unknown> = {};
    seen.set(val as object, objClone);

    const obj = val as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      try {
        objClone[key] = clone(obj[key], depth + 1);
      } catch {
        // If property access throws, skip it
        objClone[key] = '[INACCESSIBLE]';
      }
    }

    // Also handle symbol keys and non-enumerable properties if safe
    const symbols = Object.getOwnPropertySymbols(obj);
    for (const symbol of symbols) {
      try {
        const descriptor = Object.getOwnPropertyDescriptor(obj, symbol);
        if (descriptor?.value !== undefined) {
          objClone[symbol as unknown as string] = clone(descriptor.value, depth + 1);
        }
      } catch {
        // Skip if access fails
      }
    }

    return objClone;
  }

  return clone(value, 0);
}
