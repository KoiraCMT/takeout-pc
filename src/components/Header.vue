<script lang="ts" setup>
import { useMerchantStore } from '~/store/merchant'
import { useCustomerStore } from '~/store/customer'
import { useCartStore } from '~/store/cart'
import { useAppStore } from '~/store/app'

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
watch(() => merchantStore.merchant, (val) => {
  cartStore.setType(val)
})
const appStore = useAppStore()
const handleShowCheckout = () => {
  if (cartStore.cart.length && merchantStore.opening)
    appStore.showCart()
}
const route = useRoute()
watch(() => route.name, (val) => {
  if (val === 'success-id')
    cartStore.all()
})
</script>

<template>
  <header flex justify-between text-black pt-8>
    <div text-gray-6>
      {{ merchantStore.merchant?.name }}
    </div>
    <div flex-1 flex justify-center items-center>
      <router-link to="/" mr-20 :style="{ color: route.name === 'index' ? 'var(--primary)' : '' }" hover-color-orange>
        {{ t('home') }}
      </router-link>
      <router-link to="/orders" mr-20 :style="{ color: route.name === 'orders' ? 'var(--primary)' : '' }" hover-color-orange>
        {{ t('orders') }}
      </router-link>
      <router-link
        v-if="merchantStore.merchant?.announcement"
        :style="{ color: route.name === 'notes' ? 'var(--primary)' : '' }"
        to="/notes"
        hover-color-orange
      >
        {{ t('notes') }}
      </router-link>
      <!--      <va-popover v-else color="primary" text-color="white"> -->
      <!--        <div cursor-pointer> -->
      <!--          {{ t('sales') }} -->
      <!--        </div> -->
      <!--        <template #body> -->
      <!--          <p v-for="(item, idx) in noticeBarText" :key="idx" text-center> -->
      <!--            {{ item }} -->
      <!--          </p> -->
      <!--        </template> -->
      <!--      </va-popover> -->
    </div>
    <div flex items-center>
      <router-link
        v-if="merchantStore.merchant?.announcement"
        :style="{ color: route.name === 'search' ? 'var(--primary)' : '' }"
        to="/search"
        hover-color-orange
      >
        <div mr-4 i-carbon-search cursor-pointer />
      </router-link>
      <va-badge :text="merchantStore.opening && cartStore.cart.length ? cartStore.cart.length : ''">
        <div i-carbon-shopping-cart cursor-pointer @click="handleShowCheckout" />
      </va-badge>
      <va-button round ml-6 px-4 text-color="white" @click="appStore.showCustomerForm">
        {{ customerStore.customer.id ? t('account') : t('login') }}
      </va-button>
    </div>
  </header>
  <CustomerFormModal />
  <Checkout />
</template>

<style scoped>
header {
  font-size: 18px;
}
</style>
