<script setup lang="ts">
import { useCartStore } from '~/store/cart'
import { useMerchantStore } from '~/store/merchant'
import { formatPrice } from '~/apis/goods'

const props = defineProps<{
  modelValue: boolean
}>()
const emit = defineEmits(['update:modelValue'])
const { t } = useI18n()
const visible = useVModel(props, 'modelValue', emit)
const cartStore = useCartStore()
const merchantStore = useMerchantStore()
</script>

<template>
  <va-modal v-model="visible">
    <template #content>
      <div flex style="max-width: 1200px">
        <div style="max-height: 800px;overflow-y: auto" px-5>
          <div flex mb-10 justify-between items-end>
            <h2 v-t="{ path: 'item_in_total', args: { count: cartStore.cart.length } }" text-5>
              {{ t('login') }}
            </h2>
            <small cursor-pointer class="gray-hover">{{ t('empty') }}</small>
          </div>

          <GoodsCard v-for="(item, idx) in cartStore.cart.goods" :key="idx" :goods="item" type="cart" mb-5 />
          <h2 text-right text-5>
            {{ `${merchantStore.symbol} ${formatPrice(cartStore.cart.total)}` }}
          </h2>
        </div>
        <va-divider vertical />
        <div>123</div>
      </div>
    </template>
  </va-modal>
</template>

<style scoped>
.gray-hover:hover {
  color: #9ca3af;
}
</style>
