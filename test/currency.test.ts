import { describe, expect, it } from 'vitest'
import { formatAmount } from '~/utils/helper'

describe('formatAmount', () => {
  it('keeps two fraction digits', () => {
    expect(formatAmount(12.5, 2, 'en')).toBe('12.50')
    expect(formatAmount(12, 2, 'en')).toBe('12.00')
  })

  it('uses locale decimal separator', () => {
    expect(formatAmount(12.5, 2, 'fr-BE')).toBe('12,50')
    expect(formatAmount(12.5, 2, 'fr-FR')).toBe('12,50')
    expect(formatAmount(12.5, 2, 'es-ES')).toBe('12,50')
  })

  it('groups thousands', () => {
    expect(formatAmount(1234.5, 2, 'en')).toBe('1,234.50')
  })

  it('falls back to plain formatting for unsupported locales', () => {
    expect(formatAmount(12.5, 2, 'not-a-locale')).toBe('12.50')
  })
})
