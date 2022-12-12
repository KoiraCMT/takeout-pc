import http from '~/utils/http'

export interface Customer {
  id: number
  name: string
  phone: string
  postcode: string
  address: string
  town: string
}

export function getOrCreateCustomer(data: { name: string; phone: string }): Promise<{ id: number }> {
  return http.post('/customer', data)
}
