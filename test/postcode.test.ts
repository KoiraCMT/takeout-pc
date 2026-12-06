import { describe, expect, it } from 'vitest'
import { usePostcode } from '~/uses/usePostcode'
import { toStripeLocale } from '~/utils/helper'

// 后端 config/local.php 下发的正则片段（不含分隔符）
const BELGIUM_POSTCODE_PATTERN = '^\\d{4}$'

describe('usePostcode', () => {
  const { isValidPostcodeByPattern, formatPostcodeByPattern, isValidUKPostcode } = usePostcode()

  it('accepts 4-digit belgium postcodes', () => {
    for (const postcode of ['1000', '1040', '9999'])
      expect(isValidPostcodeByPattern(postcode, BELGIUM_POSTCODE_PATTERN)).toBe(true)
  })

  it('rejects invalid belgium postcodes', () => {
    for (const postcode of ['', '123', '12345', '12a4', '1 000'])
      expect(isValidPostcodeByPattern(postcode, BELGIUM_POSTCODE_PATTERN)).toBe(false)
  })

  it('does not restrict countries without a postcode pattern', () => {
    expect(isValidPostcodeByPattern('AB 123', undefined)).toBe(true)
  })

  it('normalizes belgium postcode input to digits', () => {
    expect(formatPostcodeByPattern('1 000')).toBe('1000')
    expect(formatPostcodeByPattern('10a4')).toBe('10A4')
  })

  it('keeps UK postcode validation untouched', () => {
    expect(isValidUKPostcode('SW1A 1AA')).toBe(true)
    expect(isValidUKPostcode('123')).toBe(false)
  })
})

describe('toStripeLocale', () => {
  it('maps fr-BE to a locale supported by stripe elements', () => {
    expect(toStripeLocale('fr-BE')).toBe('fr-FR')
    expect(toStripeLocale('fr-FR')).toBe('fr-FR')
    expect(toStripeLocale('es-ES')).toBe('es-ES')
    expect(toStripeLocale(undefined)).toBe('en')
  })
})
