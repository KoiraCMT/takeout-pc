import type { YesOrNo } from '~/apis/CommonEnum'
import http from '~/utils/http'

export interface Goods {
  id: number
  specification_id: number
  category_id: number
  name: string
  description: string
  thumb: string
  price: number
  order: number
  is_discount: YesOrNo
  specification: Specification | null
  maximum: number
  minimum: number
  chinese: string
}

export interface Specification {
  id: number
  type: number
}

export interface Category {
  id: number
  name: string
  order: number
  description: string
}

export interface CategoryWithGoods extends Category {
  goods: Goods[]
}

export function getGoods(): Promise<Record<number, CategoryWithGoods>> {
  return http.get('/goods')
}

export function formatPrice(price: number): string {
  return (price / 100).toFixed(2)
}
