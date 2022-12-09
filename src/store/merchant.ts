import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Merchant } from '~/apis/merchant'
import { getMerchantInfo } from '~/apis/merchant'

export const useMerchantStore = defineStore('merchant', () => {
  const merchant = ref<Merchant | null>(null)
  const symbol = computed(() => merchant.value?.local.symbol ?? '')
  const loadMerchant = async () => {
    if (merchant.value)
      return
    merchant.value = await getMerchantInfo()
  }
  return {
    merchant,
    loadMerchant,
    symbol,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useMerchantStore, import.meta.hot))
