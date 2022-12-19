import type { CartItem } from '~/apis/cart'
import type { PromotionWithType } from '~/apis/promotion'
import { formatPrice } from '~/apis/goods'

export const specificationLabel = (cart: CartItem) => {
  if (cart.specifications) {
    return cart.specifications
      .map(it => it.name + (it.count && it.count > 1 ? `x${it.count}` : ''))
      .join(',')
  }
  return null
}

export const promotionLabels = (
  promotions: Record<number, PromotionWithType>,
  symbol: string,
) => {
  const { t } = useI18n()
  const labels: string[][] = []
  for (const promotionsKey in promotions) {
    const promotion = promotions[promotionsKey]
    if (promotion.type === 5)
      continue
    const total = symbol + formatPrice(promotion.promotion.price)
    switch (promotion.type) {
      case 2: {
        const discount = `-${symbol}${formatPrice(promotion.promotion.discount_amount)}`
        labels.push([t('over_off', { total, discount }), discount])
        break
      }
      case 3: {
        const discountAmount = `-${symbol}${formatPrice(promotion.promotion.discount_amount)}`
        labels.push([
          t('over_off', { total, discount: `${(10 - promotion.promotion.discount) * 10}%` }),
          discountAmount,
        ])
        break
      }
    }
  }
  return labels
}
