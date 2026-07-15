import { describe, expect, it } from 'vitest'
import { promotionLabels } from '~/utils/helper'

describe('promotionLabels', () => {
  it('uses stored payment promotion discount amount for order details', () => {
    const labels = promotionLabels(
      {
        6: {
          type: 6 as any,
          promotion: {
            payment_method: 2,
            price: 0,
            discount_amount: 500,
            discount: 5,
          } as any,
          promotions: [
            {
              payment_method: 2,
              price: 0,
              discount_amount: 0,
              discount: 5,
            },
          ] as any,
        },
      },
      (price: number) => `${price.toFixed(2)}`,
      2,
      (key: string) => key,
      999,
    )

    expect(labels).toEqual([['cash_discount', '-5.00']])
  })

  it('falls back to computing discount when legacy order detail stores zero discount amount', () => {
    const labels = promotionLabels(
      {
        6: {
          type: 6 as any,
          promotion: {
            payment_method: 2,
            price: 100,
            discount_amount: 0,
            discount: 5,
          } as any,
        },
      },
      (price: number) => `${price.toFixed(2)}`,
      2,
      (key: string) => key,
      999,
    )

    expect(labels).toEqual([['cash_discount', '-5.00']])
  })
})
