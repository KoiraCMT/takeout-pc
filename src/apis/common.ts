import http from '~/utils/http'
import type { OrderType } from '~/apis/CommonEnum'

export function getDeliveryTimes(type: OrderType): Promise<string[]> {
  return http.get(`/delivery-times/${type}`)
}
