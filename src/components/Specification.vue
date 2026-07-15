<script setup lang="ts">
import { useRequest } from 'vue-request'
import { throttle } from 'lodash'
import { formatNeedSelectedLabel, joinNameWithChinese, symbolWithPrice } from '~/utils/helper'
import type { CartItem } from '~/apis/cart'
import { useMerchantStore } from '~/store/merchant'
import type { SpecificationContent, SpecificationOption } from '~/apis/goods'
import { getSpecification } from '~/apis/specification'
import { useCartStore } from '~/store/cart'
import { useCustomerStore } from '~/store/customer'
import { useAppStore } from '~/store/app'

const props = withDefaults(defineProps<{
  goods: CartItem
  show: boolean
}>(), {
  show: false,
})
const emit = defineEmits(['update:show'])
const show = useVModel(props, 'show', emit)

const { t } = useI18n()
const merchantStore = useMerchantStore()
const customerStore = useCustomerStore()
const cartStore = useCartStore()

const { data: specificationOptions, loading, run } = useRequest<SpecificationOption[]>(getSpecification, {
  manual: true,
})
watch(() => props.show, () => {
  if (props.show)
    run(props.goods.specification_id)
})

const optionIds = ref<Record<number, number[]>>({})
const filterOptionIds = computed(() => {
  const temp = {} as Record<number, number[]>
  optionIds.value && Object.keys(optionIds.value).forEach((key) => {
    const k = Number(key)
    if (optionIds.value[k].length)
      temp[k] = optionIds.value[k]
  })
  return temp
})

watch(specificationOptions, (val) => {
  val?.forEach((it) => {
    optionIds.value[it.id] = []
  })
})

const total = computed(() => {
  let sum = 0
  specificationOptions.value?.forEach((it) => {
    optionIds.value[it.id]?.forEach((item) => {
      const content = it.content.find(i => i.id === item)
      sum += content ? content.price : 0
    })
  })
  return props.goods.price + sum
})

const isEnough = computed<boolean>(() => {
  let sum = 0
  specificationOptions.value?.forEach((item) => {
    const selectedIdsCount = optionIds.value[item.id]?.length
    if (item.compare === '=' && selectedIdsCount === item.count)
      sum++
    else if (item.compare === '<' && selectedIdsCount < item.count)
      sum++
    else if (item.compare === '>' && selectedIdsCount > item.count)
      sum++
  })
  return sum === specificationOptions.value?.length
})

const isDisabled = (option: SpecificationOption) => {
  if (option.compare === '=' && option.count === 1)
    return false
  if (option.compare === '=' && option.count === optionIds.value[option.id]?.length)
    return true
  return option.compare === '<' && option.count - 1 === optionIds.value[option.id]?.length
}

const isSelected = (option: SpecificationOption, item: SpecificationContent) => {
  return optionIds.value[option.id]?.indexOf(item.id) > -1
}

const handleClick = (option: SpecificationOption, item: SpecificationContent) => {
  if (option.compare === '=') {
    if (option.count === 1)
      optionIds.value[option.id] = []
  }
  const itemIds = optionIds.value[option.id]
  const idx = itemIds.indexOf(item.id)

  if (idx > -1) {
    optionIds.value[option.id].splice(idx, 1)
  }
  else {
    if (isDisabled(option))
      return
    optionIds.value[option.id].push(item.id)
    optionIds.value[option.id].sort()
  }
}

const formatCheckItem = (content: SpecificationContent) => {
  return content.price > 0 ? `${content.name} + ${content.price / 100}` : content.name
}

const goodsInCartKey = computed(() => {
  const ids: number[] = [props.goods.id]
  for (const optionIdsKey in optionIds.value)
    optionIds.value[optionIdsKey].forEach(it => ids.push(it))
  return ids.join('-')
})

const isExistInCart = computed(() => {
  for (const goodsKey in cartStore.cart.goods) {
    if (goodsKey === goodsInCartKey.value || goodsKey === `${goodsInCartKey.value}-`)
      return true
  }
  return false
})

const cartItem = computed(() => {
  const k = goodsInCartKey.value
  for (const key in cartStore.cart.goods) {
    if (key === k)
      return cartStore.cart.goods[key]
    else if (`${k}-` === key)
      return cartStore.cart.goods[key]
  }
  return null
})
const optionLoading = ref(false)
const appStore = useAppStore()

const addToCart = throttle(async () => {
  if (customerStore.customer.id === 0) {
    show.value = false
    appStore.showCustomerForm()
    return
  }

  optionLoading.value = true
  await cartStore.add({
    id: props.goods.id,
    category_id: props.goods.category_id,
    specification_id: props.goods.specification_id,
    specification_option_ids: filterOptionIds.value,
  })
  optionLoading.value = false
}, 500)

const removeFromCart = throttle(async () => {
  optionLoading.value = true
  await cartStore.minus({
    id: props.goods.id,
    category_id: props.goods.category_id,
    specification_id: props.goods.specification_id,
    specification_option_ids: filterOptionIds.value,
  })
  optionLoading.value = false
}, 500)
</script>

<template>
  <va-modal v-model="show" max-width="800px">
    <template #content>
      <div v-if="!loading">
        <div flex justify-between items-center>
          <div flex items-center>
            <template v-if="goods.icon">
              <img v-for="it in goods.icon" :key="it" :src="`/icons/${it}.svg`" width="20">
            </template>
            {{ merchantStore.merchant?.show_chinese ? joinNameWithChinese(goods.name, goods.chinese) : goods.name }}
          </div>
          <div i-carbon-close class="close-btn" @click="show = false" />
        </div>
        <va-divider />
        <ul>
          <li v-for="option in specificationOptions" :key="option.id">
            <div mb-3>
              <p v-if="option.show_name" mb-1>
                {{ option.name }}
                <small>{{ formatNeedSelectedLabel(option) }}</small>
              </p>
              <div flex flex-wrap>
                <div
                  v-for="item in option.content"
                  :key="item.id"
                  class="specification-option-item"
                  :class="{
                    disabled: isDisabled(option) && !isSelected(option, item),
                    selected: isSelected(option, item),
                  }"
                  @click="handleClick(option, item)"
                >
                  {{ formatCheckItem(item) }}
                </div>
              </div>
            </div>
          </li>
        </ul>
        <va-divider />
        <div flex justify-between>
          <div>
            <span v-t="'total'" />:
            <span class="font-emphasize" style="font-size: 1.4rem">
              {{ symbolWithPrice(total / 100) }}
            </span>
          </div>
          <div v-if="!optionLoading" flex items-center>
            <template v-if="isExistInCart">
              <button class="my-btn gray" @click="removeFromCart">
                <div i-carbon-subtract />
              </button>
              <span mx-1 bg-gray-1 border-rounded-1 class="num-label">{{ cartItem?.count }}</span>
            </template>
            <button
              class="my-btn" :disabled="!isEnough"
              :class="{ disabled: !isEnough }"
              @click="addToCart"
            >
              <div i-carbon-add />
            </button>
          </div>
          <Loader v-else size="20px" />
        </div>
      </div>
      <div v-else flex justify-center>
        <Loader />
      </div>
    </template>
  </va-modal>
</template>

<style scoped>
.specification-option-item {
  margin: 0 10px 10px 0;
  font-size: 14px;
  padding: 8px 20px;
  border: 1px #e5e5e5 solid;
  border-radius: 99rem;
}
.specification-option-item:last-of-type {
  margin-left: 0;
}
.specification-option-item.selected {
  color: var(--primary);
  border: 1px var(--primary) solid;
}
.specification-option-item.disabled {
  color: #999;
  background: white;
}

.close-btn {
  cursor: pointer;
  font-size: 20px;
  color: #999;
}
.close-btn:hover {
  color: var(--primary);
}
</style>
