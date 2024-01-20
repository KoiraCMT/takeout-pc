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
  symbolWithPrice: (price: number, fractionDigits?: number) => string,
) => {
  const { t } = useI18n()
  const labels: string[][] = []
  for (const promotionsKey in promotions) {
    const promotion = promotions[promotionsKey]
    if (promotion.type === 5)
      continue
    const total = symbolWithPrice(promotion.promotion.price / 100)
    switch (promotion.type) {
      case 2: {
        const discount = `-${symbolWithPrice(promotion.promotion.discount_amount / 100)}`
        labels.push([t('over_off', { total, discount }), discount])
        break
      }
      case 3: {
        const discountAmount = `-${symbolWithPrice(promotion.promotion.discount_amount / 100)}`
        labels.push([
          t('over_off', { total, discount: `${(10 - promotion.promotion.discount) * 10}%` }),
          discountAmount,
        ])
        break
      }
    }
  }
  console.log(labels)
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

export const symbolWithPrice = (price: number, fractionDigits = 2) => {
  const merchantStore = useMerchantStore()
  if (merchantStore.merchant === null)
    return formatPrice(price, fractionDigits)
  return merchantStore.merchant.local.lang === 'fr-FR'
    ? `${price.toFixed(fractionDigits)} ${merchantStore.merchant.local.symbol}`
    : `${merchantStore.merchant.local.symbol} ${price.toFixed(fractionDigits)}`
}
