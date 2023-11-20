import type { OrderState, OrderType, PaymentMethod, PaymentStatus } from '~/apis/CommonEnum'
import http from '~/utils/http'
import type { Customer } from '~/apis/customer'
import type { PromotionWithType } from '~/apis/promotion'
import type { CartItem } from '~/apis/cart'
import type { ResponsePage } from '~/apis/Response'

export interface StoreOrder {
  type: OrderType
  payment_method: PaymentMethod
  online_payment_method: string
  note: string
  delivery_at: string
  gift_index: number | null
  is_book: number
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
  online_payment_charge: number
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
export interface OrderItem {
  id: number
  merchant_name: string
  merchant_logo: string
  total: number
  state: OrderState
  order_detail: {
    id: number
    order_id: number
    goods: CartItem[]
  }

  created_at: string
}

export enum ShowOrderState {
  Closed = -1,
  Submitted = 0,
  Waiting,
  Received,
  Refund,
  Completed,
}

export function getOrders(id: number, params: { state: number; page: number }): Promise<ResponsePage<OrderItem[]>> {
  return http.get(`/orders/${id}`, { params })
}

export interface PaymentInfo {
  remain_seconds: number
  total: number
}

export function findOrderPayment(id: number): Promise<PaymentInfo> {
  return http.get(`/order/${id}/payment`)
}
