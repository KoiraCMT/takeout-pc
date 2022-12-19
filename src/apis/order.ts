import type { OrderType, PaymentMethod } from '~/apis/CommonEnum'

export interface StoreOrder {
  type: OrderType
  payment_method: PaymentMethod
  online_payment_method: string
  note: string
  delivery_at: string
  gift_index: number | null
}
