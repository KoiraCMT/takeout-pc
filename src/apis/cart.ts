import http from '~/utils/http'
import type { OrderType } from '~/apis/CommonEnum'
import type { Goods, SpecificationContent } from '~/apis/goods'
import type { PromotionWithType } from '~/apis/promotion'

export interface Cart {
  goods: Record<string, CartItem>
  type?: OrderType
  total: number
  promotions: Record<number, PromotionWithType>
  discount_amount: number
  length: number
  item_count: number
  gift_index: number | null
  distance_and_charge: {
    cost: number
    length: number
    label: string
  }
}

export interface CartItem extends Goods {
  specifications: SpecificationContent[]
  specification_option_ids: Record<number, number[]>
  count: number
  total: number
}

export interface GoodsForm {
  id: number
  category_id: number
  specification_id: number
  specification_option_ids: Record<number, number[]>
  type?: OrderType
}

export function addGoods(phone: string, goods: GoodsForm): Promise<Cart> {
  return http.post(`/cart/${phone}`, { goods })
}

export function removeGoods(phone: string, goods: GoodsForm): Promise<Cart> {
  return http
    .delete(`/cart/${phone}`, { data: { goods } })
}

export function emptyCart(phone: string): Promise<Cart> {
  return http.delete(`/cart/empty/${phone}`)
}

export function getCart(customerNo: string, type?: OrderType): Promise<Cart> {
  return http.get(`/cart/${customerNo}`, { params: { type } })
}
