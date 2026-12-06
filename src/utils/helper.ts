import type { CartItem } from '~/apis/cart'
import type { PromotionWithType } from '~/apis/promotion'
import type { SpecificationOption } from '~/apis/goods'
import { useMerchantStore } from '~/store/merchant'

export function formatOptionalChinese(chinese?: string | null) {
  if (chinese == null)
    return ''

  const normalized = `${chinese}`.trim()
  return normalized === 'null' || normalized === 'undefined' ? '' : normalized
}

export function joinNameWithChinese(name: string, chinese?: string | null) {
  const formattedChinese = formatOptionalChinese(chinese)
  return formattedChinese ? `${name} ${formattedChinese}` : name
}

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
  paymentMethod: number,
  t: any,
  goodsTotal: number,
) => {
  const labels: string[][] = []
  console.log(promotions)
  for (const promotionsKey in promotions) {
    const promotion = promotions[promotionsKey]

    if (promotion.type === 5)
      continue

    if (promotion.type === 6 && paymentMethod) {
      const selectedPromotion = promotion.promotion?.payment_method === paymentMethod
        ? promotion.promotion
        : promotion.promotions?.findLast((it) => {
        console.log(it.payment_method === paymentMethod, goodsTotal, it.price)
        return it.payment_method === paymentMethod && goodsTotal >= it.price
      })
      console.log(selectedPromotion)
      if (selectedPromotion) {
        const discountAmountValue = promotion.promotion?.payment_method === paymentMethod
          ? selectedPromotion.discount_amount > 0
              ? selectedPromotion.discount_amount
              : (selectedPromotion.discount ? (goodsTotal * (10 - selectedPromotion.discount)) / 10 : 0)
          : selectedPromotion.discount_amount + (selectedPromotion.discount ? (goodsTotal * (10 - selectedPromotion.discount)) / 10 : 0)
        const discountAmount
        = `-${
         symbolWithPrice(
          discountAmountValue / 100,
        )}`
        labels.push([
          paymentMethod === 1 ? t('online_discount') : t('cash_discount'),
          discountAmount,
        ])
      }
      continue
    }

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

// 按语言格式化金额（小数分隔符、千分位），失败时回退到 toFixed
export const formatAmount = (price: number, fractionDigits = 2, lang = 'en') => {
  try {
    return new Intl.NumberFormat(lang, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(price)
  }
  catch {
    return price.toFixed(fractionDigits)
  }
}

export const symbolWithPrice = (price: number, fractionDigits = 2) => {
  const merchantStore = useMerchantStore()
  if (merchantStore.merchant === null)
    return formatPrice(price, fractionDigits)
  const { lang, symbol } = merchantStore.merchant.local
  const amount = formatAmount(price, fractionDigits, lang)
  return lang.startsWith('fr')
    ? `${amount} ${symbol}`
    : `${symbol} ${amount}`
}

// Stripe Elements 只支持 fr / fr-FR 等有限的语言码，fr-BE 需要映射
export const toStripeLocale = (lang?: string) => {
  if (!lang)
    return 'en'
  return lang === 'fr-BE' ? 'fr-FR' : lang
}
