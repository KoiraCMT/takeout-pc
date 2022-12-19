import http from '~/utils/http'

export interface Customer {
  id: number
  name: string
  phone: string
  postcode: string
  address: string
  town: string
}

export interface Address {
  address: string
  postcode?: string
  town?: string
}

export function getOrCreateCustomer(data: { name: string; phone: string }): Promise<{ id: number }> {
  return http.post('/customer', data)
}

export function updateCustomerAddress(id: number, data: Address): Promise<{ id: number }> {
  return http.post(`/customer/${id}`, data)
}

export interface DistanceAndCharge {
  cost: number
  length: number
  label: string
}

export function getDistanceAndCharge(id: number): Promise<DistanceAndCharge> {
  return http.get(`/customer/distance-charge/${id}`)
}

