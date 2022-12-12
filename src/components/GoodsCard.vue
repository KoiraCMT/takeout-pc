<script lang="ts" setup>
import type { Goods } from '~/apis/goods'
import { formatPrice } from '~/apis/goods'
import { useMerchantStore } from '~/store/merchant'
import { MerchantType, OpenState, YesOrNo } from '~/apis/CommonEnum.js'
import { useCartStore } from '~/store/cart'
import type { CartItem } from '~/apis/cart'

const props = defineProps<{
  goods: Goods
}>()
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
watch(() => num.value, (newVal, oldVal) => {
  if (newVal > oldVal)
    cartStore.add({ id: props.goods.id, category_id: props.goods.category_id, specification_id: props.goods.specification_id, specification_option_ids: {} })
  else if (newVal < oldVal)
    cartStore.minus({ id: props.goods.id, category_id: props.goods.category_id, specification_id: props.goods.specification_id, specification_option_ids: {} })
})
</script>

<template>
  <div class="goods-item" px-3 py-5 flex flex-col>
    <va-image v-if="merchantStore.merchant?.show_img" :src="goods.thumb" class="goods-thumb">
      <template #error>
        <div i-carbon-no-image w-9 h-9 color-red />
      </template>
    </va-image>
    <p mt-1>
      {{ goods.name }}
    </p>
    <p v-if="merchantStore.merchant?.show_chinese" mt-1>
      {{ goods.chinese }}
    </p>
    <small v-if="goods.description" mt-1>
      {{ goods.description }}
    </small>
    <div mt-auto flex justify-between items-center>
      <span>{{ merchantStore.symbol + price }}</span>
      <div v-if="canOperation">
        <Counter v-model="num" />
        <!--        <Loader size="20px" /> -->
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
}
</style>
