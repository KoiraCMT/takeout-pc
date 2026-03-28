<script setup lang="ts">
import { symbolWithPrice } from '../utils/helper'
import { useCartStore } from '~/store/cart'
import { useMerchantStore } from '~/store/merchant'
import PlaceOrder from '~/components/PlaceOrder.vue'
import { useAppStore } from '~/store/app'

const { t } = useI18n()
const cartStore = useCartStore()
const merchantStore = useMerchantStore()
const appStore = useAppStore()
const handleEmpty = () => {
  cartStore.empty()
  appStore.hiddenCart()
}
const emptyVisible = ref(false)
</script>

<template>
  <va-modal v-model="appStore.cartVisible" max-width="1200px" style="z-index: 9;">
    <template #content>
      <va-modal v-model="emptyVisible" :message="t('empty_cart')" :title="t('empty')" :ok-text="t('confirm')" :cancel-text="t('cancel')" @ok="handleEmpty" />
      <div flex style="max-width: 1200px">
        <div pl-5 style="width: 480px" flex flex-col>
          <div flex mb-10 justify-between items-end>
            <h2 v-t="{ path: 'item_in_total', args: { count: cartStore.cart.length } }" text-5>
              {{ t('login') }}
            </h2>
            <small cursor-pointer class="gray-hover" @click="emptyVisible = true">{{ t('empty') }}</small>
          </div>
          <perfect-scrollbar style="max-height: 700px" pr-5 flex-1>
            <GoodsCard v-for="(item, idx) in cartStore.cart.goods" :key="idx" :goods="item" type="cart" mb-5 />
          </perfect-scrollbar>
          <h2 text-right text-5 mt-5>
            {{ `${t('subtotal')}:  ${symbolWithPrice(cartStore.cart.total / 100)}` }}
          </h2>
        </div>
        <va-divider vertical mx-5 />
        <PlaceOrder style="flex: 5" />
      </div>
    </template>
  </va-modal>
</template>

<style scoped>
.gray-hover:hover {
  color: #9ca3af;
}
</style>
