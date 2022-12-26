import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  const cartVisible = ref(false)

  const showCart = () => cartVisible.value = true
  const hiddenCart = () => cartVisible.value = false

  return {
    cartVisible,
    showCart,
    hiddenCart,
  }
})
