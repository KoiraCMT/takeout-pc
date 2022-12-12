<script lang="ts" setup>
import { useMerchantStore } from '~/store/merchant'
import { useCustomerStore } from '~/store/customer'
import { useCartStore } from '~/store/cart'

const { t } = useI18n()
const merchantStore = useMerchantStore()
merchantStore.loadMerchant()
const customerStore = useCustomerStore()
const cartStore = useCartStore()
watch(() => customerStore.customer.id, (val) => {
  if (val !== 0)
    cartStore.all()
}, {
  immediate: true,
})
</script>

<template>
  <header flex justify-between text-black py-8>
    <div text-gray-6>
      {{ merchantStore.merchant?.name }}
    </div>
    <div flex-1 flex justify-center>
      <router-link to="/" mr-20 style="color: var(--primary)">
        {{ t('home') }}
      </router-link>
      <div cursor-pointer>
        {{ t('sales') }}
      </div>
    </div>
    <va-badge :text="cartStore.cart.length ?? ''">
      <div i-carbon-shopping-cart cursor-pointer />
    </va-badge>
  </header>
</template>

<style scoped>
header {
  font-size: 18px;
}
</style>
