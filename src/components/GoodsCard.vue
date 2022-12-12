<script lang="ts" setup>
import { formatPrice } from '~/apis/goods'
import { useMerchantStore } from '~/store/merchant'
import { MerchantType, OpenState, YesOrNo } from '~/apis/CommonEnum.js'
import { useCartStore } from '~/store/cart'
import type { CartItem } from '~/apis/cart'
import { specificationLabel } from '~/utils/helper'

const props = withDefaults(defineProps<{
  goods: CartItem
  type?: 'list' | 'cart'
}>(), {
  type: 'list',
})
const cartStore = useCartStore()
const merchantStore = useMerchantStore()
const price = formatPrice(props.goods.price)
const canOperation = computed(() => merchantStore.merchant?.type === MerchantType.Default
  && (
    merchantStore.merchant?.open_state === OpenState.Opening
    || (
      merchantStore.merchant?.can_book === YesOrNo.Yes
      && merchantStore.merchant?.open_state === OpenState.DurationResting
    )
  ),
)
const cartItem = computed<CartItem | null>(() => {
  for (const k in cartStore.cart.goods) {
    if (k.split('-')[0] === props.goods.id.toString())
      return cartStore.cart.goods[k]
  }
  return null
})
const num = ref(cartItem.value?.count ?? 0)
watch(() => cartItem.value?.count, (val) => {
  num.value = val ?? 0
})
const loading = ref(false)
watch(() => num.value, (newVal, oldVal) => {
  const goodsForm = {
    id: props.goods.id,
    category_id: props.goods.category_id,
    specification_id: props.goods.specification_id,
    specification_option_ids: cartItem.value ? cartItem.value.specification_option_ids : {},
  }
  if (newVal > oldVal && newVal - oldVal === 1) {
    loading.value = true
    cartStore.add(goodsForm)
      .finally(() => loading.value = false)
  }
  else if (newVal < oldVal) {
    loading.value = true
    cartStore.minus(goodsForm)
      .finally(() => loading.value = false)
  }
})
</script>

<template>
  <div v-if="type === 'list'" class="goods-item" px-3 py-5 flex flex-col>
    <va-image v-if="merchantStore.merchant?.show_img" :src="goods.thumb" class="goods-thumb" contain>
      <template #error>
        <div i-carbon-no-image w-9 h-9 color-red />
      </template>
    </va-image>
    <p mt-1>
      {{ goods.name }}
    </p>
    <p v-if="merchantStore.merchant?.show_chinese && goods.chinese" mt-1>
      {{ goods.chinese }}
    </p>
    <small v-if="goods.description" mt-1>
      {{ goods.description }}
    </small>
    <div mt-auto flex justify-between items-center>
      <span>{{ merchantStore.symbol + price }}</span>
      <div v-if="canOperation">
        <Counter v-if="!loading" v-model="num" />
        <Loader v-else size="20px" />
      </div>
    </div>
  </div>
  <div v-else flex px-3>
    <va-image v-if="merchantStore.merchant?.show_img" :src="goods.thumb" class="goods-thumb" mr-2 contain>
      <template #error>
        <div i-carbon-no-image w-9 h-9 color-red />
      </template>
    </va-image>
    <div flex flex-col justify-between flex-1>
      <div>
        <p>{{ goods.name }} <span v-if="merchantStore.merchant?.show_chinese && goods.chinese">({{ goods.chinese }})</span> </p>
        <p>{{ specificationLabel(goods) }}</p>
      </div>
      <div flex justify-between>
        <span>{{ merchantStore.symbol + price }}</span>
        <div>
          <Counter v-if="!loading" v-model="num" />
          <Loader v-else size="20px" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.goods-item {
  width: 220px;
  text-align: center;
  background-color: white;
  box-sizing: border-box;
  border-radius: 5px;
  box-shadow: 0 4px 5px 0 rgb(0 0 0 / 10%);
  transition: all .2s ease-in;
}
.goods-item:hover {
  transform: translateY(3px);
}

.goods-thumb {
  height: 120px;
  border-radius: 5px;
  width: 196px;
}
</style>
