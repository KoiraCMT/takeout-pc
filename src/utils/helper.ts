import type { CartItem } from '~/apis/cart'
import type { PromotionWithType } from '~/apis/promotion'
import type { SpecificationOption } from '~/apis/goods'
import { useMerchantStore } from '~/store/merchant'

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

export const formatNeedSelectedLabel = (option: SpecificationOption) => {
  const { t } = useI18n()
  if (option.compare === '=')
    return t('equal_select', { count: option.count })

  if (option.compare === '>')
    return t('mt_select', { count: option.count })

  if (option.compare === '<')
    return t('lt_select', { count: option.count })
}

export const formatPrice = (price: number, fractionDigits = 2) => {
  return (price / 100).toFixed(fractionDigits)
}

let symbol = ''
export const symbolWithPrice = (price: number, fractionDigits = 2) => {
  if (!symbol)
    symbol = useMerchantStore().merchant?.local.symbol ?? ''
  return `${symbol}${formatPrice(price, fractionDigits)}`
}
