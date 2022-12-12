import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Customer } from '~/apis/customer'

export const useCustomerStore = defineStore('customer', () => {
  const customer = useStorage('user', {
    id: 0,
    name: '',
    postcode: '',
    address: '',
    phone: '',
    town: '',
  } as Customer)

  return {
    customer,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useCustomerStore, import.meta.hot))
