import type { PromotionType } from '~/apis/CommonEnum'

export interface Promotion {
  gifts: Gift[]
  price: number
  discount: number
  discount_amount: number
  postcode_prefixes: string[]
  distance: number
  payment_method: number
}

export interface Gift {
  name: string
  amount: number
}

export interface PromotionWithType {
  promotion: Promotion
  promotions?: Promotion[]
  type: PromotionType
}

export interface PromotionWithContent {
  id: number
  type: PromotionType
  content: Promotion[]
}
