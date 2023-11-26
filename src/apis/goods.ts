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
  icon: string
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
  icon: string[] | null
}

export interface SpecificationContent {
  id: number
  name: string
  price: number
  chinese: string
  count?: number
}

export interface SpecificationOption {
  id: number
  name: string
  compare: '=' | '>' | '<'
  count: number
  content: SpecificationContent[]
  show_name: boolean
}

export interface CategoryWithGoods extends Category {
  goods: Goods[]
}

export function getGoods(): Promise<CategoryWithGoods[]> {
  return http.get('/goods')
}

export function formatPrice(price?: number): string {
  return ((price ?? 0) / 100).toFixed(2)
}
