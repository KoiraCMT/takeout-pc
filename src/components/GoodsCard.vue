<script lang="ts" setup>
import { formatPrice } from '~/apis/goods'
import { useMerchantStore } from '~/store/merchant'
import { useCartStore } from '~/store/cart'
import type { CartItem } from '~/apis/cart'
import { specificationLabel } from '~/utils/helper'
import Meal from '~/components/Meal.vue'

const props = withDefaults(defineProps<{
  goods: CartItem
  type?: 'list' | 'cart'
}>(), {
  type: 'list',
})
const cartStore = useCartStore()
const merchantStore = useMerchantStore()
const price = formatPrice(props.goods.price)

const cartItem = computed<CartItem | null>(() => {
  const ka: string[] = [props.goods.id.toString()]
  Object.keys(props.goods.specification_option_ids ?? {}).forEach((k) => {
    const kn = Number(k)
    ka.push(props.goods.specification_option_ids[kn].join('-'))
  })
  const key = ka.join('-')
  for (const k in cartStore.cart.goods) {
    if (k === key)
      return cartStore.cart.goods[k]
    else if (`${key}-` === k)
      return cartStore.cart.goods[k]
  }
  return null
})
const num = ref(cartItem.value?.count ?? 0)
watch(() => cartItem.value?.count, (val) => {
  if (val === num.value || (!val || val - num.value > 1))
    num.value = val ?? 0
})

const specificationCount = computed(() => {
  let count = 0
  for (const k in cartStore.cart.goods) {
    if (k.split('-')[0] === props.goods.id.toString())
      count += cartStore.cart.goods[k].count
  }
  return count ?? null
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
const modalVisible = ref(false)
</script>

<template>
  <div v-if="type === 'list'" class="goods-item" px-3 py-5 flex flex-col>
    <va-image v-if="merchantStore.merchant?.show_img && goods.thumb" :src="goods.thumb" class="goods-thumb" contain>
      <template #error>
        <div i-carbon-no-image w-9 h-9 color-red />
      </template>
    </va-image>
    <div mt-1 flex items-center justify-center>
      <div flex items-center>
        <template v-if="goods.icon">
          <template v-for="it in goods.icon">
            <template v-if="it.indexOf('.') > -1">
              <img
                v-for="idx in parseInt(it.split('.')[1])"
                :key="idx"
                :src="`/icons/${it.split('.')[0]}.svg`"
                width="20"
              >
            </template>
            <img v-else :key="it" :src="`/icons/${it}.svg`" width="20" alt="">
          </template>
        </template>
        <span>{{ goods.name }}</span>
      </div>
      <div class="wh-20" ml-1>
        <div v-if="goods.is_discount" i-carbon-tag-group text-orange />
      </div>
    </div>
    <p v-if="merchantStore.merchant?.show_chinese && goods.chinese" mt-1>
      {{ goods.chinese }}
    </p>
    <small v-if="goods.description" mt-1>
      {{ goods.description }}
    </small>

    <div mt-auto flex justify-between items-center>
      <span>{{ merchantStore.symbol + price }}</span>
      <template v-if="merchantStore.opening">
        <div v-if="merchantStore.opening && goods.specification_id === 0">
          <Counter v-if="!loading" v-model="num" />
          <Loader v-else size="20px" />
        </div>
        <div v-else pt-1>
          <va-badge
            :text="specificationCount"
          >
            <div i-carbon-shopping-bag style="font-size: 19px;color: var(--primary)" @click="modalVisible = true" />
          </va-badge>
          <Specification v-if="goods.specification.type === 0" v-model:show="modalVisible" :goods="goods" />
          <Meal v-if="goods.specification.type === 1" v-model:show="modalVisible" :goods="goods" />
        </div>
      </template>
    </div>
  </div>
  <div v-else flex px-3>
    <va-image v-if="merchantStore.merchant?.show_img && goods.thumb" :src="goods.thumb" class="goods-thumb" mr-2 contain>
      <template #error>
        <div i-carbon-no-image w-9 h-9 color-red />
      </template>
    </va-image>
    <div flex flex-col justify-between flex-1>
      <div>
        <div flex items-center>
          <template v-if="goods.icon">
            <template v-for="it in goods.icon">
              <template v-if="it.indexOf('.') > -1">
                <img
                  v-for="idx in parseInt(it.split('.')[1])"
                  :key="idx"
                  :src="`/icons/${it.split('.')[0]}.svg`"
                  width="20"
                >
              </template>
              <img v-else :key="it" :src="`/icons/${it}.svg`" width="20" alt="">
            </template>
          </template>
          <span>{{ goods.name }}</span>
          <span v-if="merchantStore.merchant?.show_chinese && goods.chinese">({{ goods.chinese }})</span>
        </div>
        <p>{{ specificationLabel(goods) }}</p>
        <div v-if="goods.is_discount" i-carbon-tag-group text-orange />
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
.wh-20 {
  width: 20px;
  height: 20px;
}
</style>
