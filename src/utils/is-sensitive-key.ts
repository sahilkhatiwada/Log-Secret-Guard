/**
 * Check if a key name should be considered sensitive
 */
export function isSensitiveKey(key: string, sensitiveFields: string[], caseSensitive: boolean): boolean {
  const keyToCheck = caseSensitive ? key : key.toLowerCase();

  for (const field of sensitiveFields) {
    const fieldToCheck = caseSensitive ? field : field.toLowerCase();
    if (keyToCheck === fieldToCheck) {
      return true;
    }
  }

  return false;
}
