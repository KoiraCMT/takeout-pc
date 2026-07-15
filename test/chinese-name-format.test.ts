import { describe, expect, it } from 'vitest'
import { formatOptionalChinese, joinNameWithChinese } from '~/utils/helper'

describe('chinese name formatting', () => {
  it('treats null-like chinese names as empty', () => {
    expect(formatOptionalChinese(null)).toBe('')
    expect(formatOptionalChinese(undefined)).toBe('')
    expect(formatOptionalChinese('null')).toBe('')
    expect(formatOptionalChinese('undefined')).toBe('')
  })

  it('joins english and chinese names only when chinese exists', () => {
    expect(joinNameWithChinese('Coke', null)).toBe('Coke')
    expect(joinNameWithChinese('Coke', '')).toBe('Coke')
    expect(joinNameWithChinese('Coke', '可乐')).toBe('Coke 可乐')
  })
})
