import http from '~/utils/http'

export interface Stripe {
  client_secret: string
  remain_seconds: number
  public_key: string
  total: number
}

export function stripePayment(id: number | string): Promise<Stripe> {
  return http.post(`/payment/stripe/${id}`)
}

export function stripeComplete(id: number | string, stripe_id: string): Promise<Stripe> {
  return http.put(`/payment/stripe/${id}`, { stripe_id })
}

export function worldpayPayment(
  id: number,
  data: {
    card_number: string
    cvc: string
    expiration_year: number
    expiration_month: number
    name: string
    postal_code: string
  },
) {
  return http.post(`/payment/worldpay/${id}`, data)
}
