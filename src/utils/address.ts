export function isNumericOnlyAddress(value: string): boolean {
  const normalized = value.replace(/[\s\-.]/g, '')
  return normalized.length > 0 && /^\d+$/.test(normalized)
}
