import type { OrderState, OrderType, PaymentMethod, PaymentStatus } from '~/apis/CommonEnum'
import http from '~/utils/http'
import type { Customer } from '~/apis/customer'
import type { PromotionWithType } from '~/apis/promotion'
import type { CartItem } from '~/apis/cart'

export interface StoreOrder {
  type: OrderType
  payment_method: PaymentMethod
  online_payment_method: string
  note: string
  delivery_at: string
  gift_index: number | null
}

export interface Order {
  id: number
  order_no: bigint
  total: number
  delivery_at: string
  type: OrderType
  state: OrderState
  payment_method: PaymentMethod
  online_payment_method: 'stripe' | 'paypal'
  payment_status: PaymentStatus
  customer: Customer
  order_detail: OrderDetail
  created_at: string
}

export interface OrderDetail {
  delivery_charge: number
  delivery_surcharge: number
  service_charge: number
  packing_charge: number
  goods_total: number
  discount_amount: number
  promotion_content: Record<number, PromotionWithType>
  goods: CartItem[]
  discount_delivery_charge: number
  note: string | null
}

export function storeOrder(customerId: number, data: StoreOrder): Promise<{ id: number }> {
  return http.post(`/order/${customerId}`, data)
}

export function showOrder(id: number | string): Promise<Order> {
  return http.get(`/order/${id}`)
}
