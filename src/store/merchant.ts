import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Delivery, Merchant, PaymentConfiguration } from '~/apis/merchant'
import { getDelivery, getMerchantInfo, getPaymentConfiguration } from '~/apis/merchant'
import { MerchantType, OpenState, YesOrNo } from '~/apis/CommonEnum'

export const useMerchantStore = defineStore('merchant', () => {
  const merchant = ref<Merchant | null>(null)
  const delivery = ref<Delivery | null>(null)
  const paymentConfig = ref<PaymentConfiguration | null>(null)
  const symbol = computed(() => merchant.value?.local.symbol ?? '')
  const opening = computed(() => merchant.value?.type === MerchantType.Default
    && (
      merchant.value?.open_state === OpenState.Opening
      || (
        merchant.value?.can_book === YesOrNo.Yes
        && merchant.value?.open_state === OpenState.DurationResting
      )
    ),
  )
  const loadMerchant = async () => {
    if (merchant.value)
      return
    merchant.value = await getMerchantInfo()
  }

  const loadDelivery = async () => {
    if (delivery.value)
      return
    delivery.value = await getDelivery()
  }

  const loadPaymentConfig = async () => {
    if (paymentConfig.value)
      return
    paymentConfig.value = await getPaymentConfiguration()
  }

  return {
    merchant,
    symbol,
    opening,
    delivery,
    paymentConfig,
    loadMerchant,
    loadDelivery,
    loadPaymentConfig,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useMerchantStore, import.meta.hot))
