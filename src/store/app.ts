import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  const cartVisible = ref(false)

  const showCart = () => cartVisible.value = true
  const hiddenCart = () => cartVisible.value = false

  const customerFormVisible = ref(false)
  const showCustomerForm = () => customerFormVisible.value = true
  const hiddenCustomerForm = () => customerFormVisible.value = false

  return {
    cartVisible,
    showCart,
    hiddenCart,
    customerFormVisible,
    showCustomerForm,
    hiddenCustomerForm,
  }
})
