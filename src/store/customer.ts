import { acceptHMRUpdate, defineStore } from 'pinia'
import { useRequest } from 'vue-request'
import type { Customer, DistanceAndCharge } from '~/apis/customer'
import { getDistanceAndCharge, updateCustomerAddress } from '~/apis/customer'

export const useCustomerStore = defineStore('customer', () => {
  const customer = useStorage('user', {
    id: 0,
    name: '',
    postcode: '',
    address: '',
    phone: '',
    town: '',
  } as Customer)

  const updateAddress = () => {
    const { run: go, loading } = useRequest(updateCustomerAddress, {
      manual: true,
    })
    const run = () => {
      return go(customer.value.id, { postcode: customer.value.postcode, address: customer.value.address, town: customer.value.town })
    }
    return {
      run, loading,
    }
  }

  const distanceAndCharge = (): Promise<DistanceAndCharge> => {
    return getDistanceAndCharge(customer.value.id)
  }

  return {
    customer,
    updateAddress,
    getDistanceAndCharge: distanceAndCharge,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useCustomerStore, import.meta.hot))
