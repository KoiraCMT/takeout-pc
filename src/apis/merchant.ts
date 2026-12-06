import type { MerchantSupportedMode, MerchantType, OpenState, PaymentMethod, YesOrNo } from '~/apis/CommonEnum'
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
  country_code: number
  postcode_pattern?: string
}

export interface RangeAndMode {
  mode: MerchantSupportedMode
  range: string[]
}

export interface OpeningHourWithDeliveryMode {
  day: number
  data: RangeAndMode[]
}

export function getMerchantInfo(): Promise<Merchant> {
  return http.get('/info')
}

export interface Delivery {
  can_book: YesOrNo
  starting_price: number
  delivery_charge: number
  collection_service_charge: number
  service_charge: number
  delivery_time: string
  prepare_time: string
  collection_charge: number
  has_town_charges: boolean
  service_rate: number
  packing_charge: number
  delivery_surcharge: number
  postcode_charges: {
    postcode_prefix: string
    starting_price: number
  }[]
  town_charges: {
    town: string
    starting_price: number
  }[]
}

export function getDelivery(): Promise<Delivery> {
  return http.get('/delivery')
}

export interface PaymentConfiguration {
  id: number
  merchant_id: number
  online_payment_rate: number
  collection_payment_method: PaymentMethod
  online_minimum_charge: number
  takeout_payment_method: PaymentMethod
  online_payment_methods: string[]
}

export function getPaymentConfiguration(): Promise<PaymentConfiguration> {
  return http.get('payment-configuration')
}
