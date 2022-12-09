import type { MerchantType, OpenState, YesOrNo } from '~/apis/CommonEnum'
import http from '~/utils/http'

export interface Merchant {
  id: number
  announcement: string
  remind: string
  name: string
  local: Local
  phone: string
  address: string
  logo: string
  banner: string
  need_postcode: YesOrNo
  // is_open: YesOrNo
  show_img: YesOrNo
  show_chinese: YesOrNo
  opening_hour_with_delivery_mode: OpeningHourWithDeliveryMode[]
  today_open_hour: OpeningHourWithDeliveryMode | null
  range_and_mode: RangeAndMode
  open_state: OpenState
  can_book: YesOrNo
  type: MerchantType
  index_images: string[]
}

export interface Local {
  currency: string
  symbol: string
  time_zone: string
  lang: string
  length_unit: string
}

export interface RangeAndMode {
  mode: string
  range: string[]
}

export interface OpeningHourWithDeliveryMode {
  day: number
  data: RangeAndMode[]
}

export function getMerchantInfo(): Promise<Merchant> {
  return http.get('/info')
}

