<script setup lang="ts">
import { useRequest } from 'vue-request'
import { sum, throttle } from 'lodash'
import { formatNeedSelectedLabel, formatPrice, joinNameWithChinese, symbolWithPrice } from '~/utils/helper'
import type { CartItem } from '~/apis/cart'
import { useMerchantStore } from '~/store/merchant'
import { useCartStore } from '~/store/cart'
import type { SpecificationOption } from '~/apis/goods'
import { getSpecification } from '~/apis/specification'
import { useCustomerStore } from '~/store/customer'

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
const cartStore = useCartStore()

const { data: specifications, loading, run } = useRequest<SpecificationOption[]>(getSpecification, {
  manual: true,
})

const tabs = computed(() => {
  return specifications.value ? specifications.value.map(it => it.name) : []
})
const active = ref(0)

const idCount = ref<Record<number, Record<number, number>>>({})
interface SelectedContent {
  optionId: number
  contentId: number
  name: string
  chinese: string
  price: number
  count: number
}
const selectedContent = ref<SelectedContent[]>([])

const total = computed(() => props.goods.price
  + selectedContent.value.reduce((prev, it) => {
    return prev + it.price * it.count
  }, 0),
)
watch(() => props.show, () => {
  if (props.show) { run(props.goods.specification_id) }
  else {
    active.value = 0
    idCount.value = {}
    selectedContent.value = []
  }
})
const formatSelectedContent = () => {
  selectedContent.value = []
  const val = idCount.value
  for (const optionId in val) {
    const option = specifications.value?.find(it => it.id === parseInt(optionId))
    if (option) {
      for (const contentId in val[optionId]) {
        const content = option.content.find(it => it.id === parseInt(contentId))
        if (val[optionId][contentId]) {
          const res = {
            optionId: parseInt(optionId),
            contentId: parseInt(contentId),
            name: content?.name,
            price: content?.price,
            count: val[optionId][contentId],
            chinese: content?.chinese,
          } as SelectedContent
          selectedContent.value.push(res)
        }
      }
    }
  }
}
const currentOptionIdCount = (id: number) => {
  return idCount.value[id] ? sum(Object.values(idCount.value[id])) : 0
}
const isDisabled = (option: SpecificationOption) => {
  const count = currentOptionIdCount(option.id)
  if (count) {
    if (option.compare === '=' && option.count === count)
      return true
    return option.compare === '<' && option.count - 1 === count
  }
  return false
}

const isEnough = computed(() => {
  if (!specifications.value)
    return false
  let flag = 0
  specifications.value.forEach((item) => {
    const selectedIds = idCount.value[item.id]
    if (selectedIds) {
      const selectedIdsCount = sum(Object.values(selectedIds))
      if (item.compare === '=' && selectedIdsCount === item.count)
        flag++
      else if (item.compare === '<' && selectedIdsCount < item.count)
        flag++
      else if (item.compare === '>' && selectedIdsCount > item.count)
        flag++
    }

    if (selectedIds === undefined && item.compare === '<') {
      flag++
    }
  })
  return flag === specifications.value.length
})

const isSelected = (optionId: number, contentId: number) => {
  return (
    idCount.value[optionId]
    && idCount.value[optionId][contentId]
    && idCount.value[optionId][contentId] > 0
  )
}

const addContentId = (option: SpecificationOption, contentId: number) => {
  if (isDisabled(option))
    return
  const optionId = option.id
  const contentIdCount = idCount.value[optionId]?.[contentId]
  if (contentIdCount) {
    idCount.value[optionId][contentId] = contentIdCount + 1
  }
  else {
    if (idCount.value[optionId]) {
      idCount.value = {
        ...idCount.value,
        [optionId]: { ...idCount.value[optionId], [contentId]: 1 },
      }
    }
    else {
      idCount.value = { ...idCount.value, [optionId]: { [contentId]: 1 } }
    }
  }

  if (isDisabled(option) && specifications.value && active.value < specifications.value.length - 1)
    active.value++

  formatSelectedContent()
}

const removeContentId = (optionId: number, contentId: number) => {
  const contentIdCount = idCount.value[optionId]?.[contentId]
  if (contentIdCount)
    idCount.value[optionId][contentId] = contentIdCount - 1

  formatSelectedContent()
}

const removeContent = (content: SelectedContent) => {
  idCount.value[content.optionId][content.contentId] = 0
  formatSelectedContent()
}
const convertIdCount = (): Record<number, number[]> => {
  const tmp: Record<number, number[]> = {}
  for (const key in idCount.value) {
    for (const k in idCount.value[key]) {
      for (let i = 0; i < idCount.value[key][k]; i++) {
        if (tmp[key])
          tmp[key].push(parseInt(k))
        else
          tmp[key] = [parseInt(k)]
      }
    }
  }
  return tmp
}
const customerStore = useCustomerStore()
const appStore = useAppStore()
const addToCart = throttle(async () => {
  if (customerStore.customer.id === 0) {
    show.value = false
    appStore.showCustomerForm()
    return
  }

  const optionIds = convertIdCount()
  await cartStore.add({
    id: props.goods.id,
    category_id: props.goods.category_id,
    specification_id: props.goods.specification_id,
    specification_option_ids: optionIds,
  })
  show.value = false
})
</script>

<template>
  <va-modal v-model="show" max-width="650px">
    <template #content>
      <div flex justify-between items-center style="width: 600px">
        <div>
          {{ merchantStore.merchant?.show_chinese ? joinNameWithChinese(goods.name, goods.chinese) : goods.name }}
        </div>
        <button i-carbon-close class="close-btn" @click="show = false" />
      </div>
      <div v-if="selectedContent.length > 0" pt-2 flex flex-wrap>
        <div v-for="content in selectedContent" :key="content.contentId" class="selected-content">
          {{ `${joinNameWithChinese(content.name, content.chinese)} x${content.count}` }}
          <div cursor-pointer class="btn" i-carbon-close-outline @click="removeContent(content)" />
        </div>
      </div>
      <va-divider />
      <va-tabs v-model="active" hide-pagination>
        <template #tabs>
          <va-tab v-for="tab in tabs" :key="tab">
            {{ tab }}
          </va-tab>
        </template>
      </va-tabs>
      <div v-if="!loading" mt-3>
        <div text-gray-5 mb-3>
          {{ formatNeedSelectedLabel(specifications[active]) }}
        </div>
        <div
          v-for="item in specifications[active].content" :key="item.id" class="specification-option"
          :class="{
            selected: isSelected(specifications[active].id, item.id),
            disabled: isDisabled(specifications[active]) && !isSelected(specifications[active].id, item.id),
          }"
        >
          {{ joinNameWithChinese(item.name, item.chinese) }}
          <span v-if="item.price > 0" class="font-emphasize">
            +{{ formatPrice(item.price) }}
          </span>
          <div ml-2 flex items-center style="font-size: 1rem">
            <template v-if="isSelected(specifications[active].id, item.id)">
              <button
                i-carbon-subtract-alt class="font-emphasize"
                @click="removeContentId(specifications[active].id, item.id)"
              />
              <span mx-1>{{ idCount[specifications[active].id][item.id] }}</span>
            </template>
            <button
              i-carbon-add-filled
              class="font-emphasize"
              :class="{
                disabled: isDisabled(specifications[active]) && isSelected(specifications[active].id, item.id),
              }"
              :disabled="isDisabled(specifications[active])"
              @click="addContentId(specifications[active], item.id)"
            />
          </div>
        </div>
      </div>
      <Loader v-else />
      <div
        mt-10
        class="meal-btn"
        :class="{
          disabled: !isEnough,
        }"
        @click="addToCart"
      >
        <div class="meal-btn_text">
          <div class="meal-btn_price">
            {{ symbolWithPrice(total / 100) }}
          </div>
          <div>{{ isEnough ? t('add_to_cart') : t('please_choose') }}</div>
        </div>
      </div>
    </template>
  </va-modal>
</template>

<style scoped>
.specification-option {
  border-radius: 20px;
  border: 1px solid #e5e5e5;
  display: inline-flex;
  padding: 5px 10px;
  margin: 0 10px 10px 0;
  font-size: 14px;
  align-items: center;

}
.specification-option.selected {
   border-color: var(--primary);
   background: rgba(255, 122, 24, 0.1);
 }
.specification-option.disabled {
   opacity: 0.4;
   background: transparent;
 }
.font-emphasize.disabled {
  color: #ccc;
}
.selected-content {
  background: #efefef;
  border-radius: 24px;
  padding: 5px 10px;
  margin: 0 10px 10px 0;
  display: inline-flex;
  align-items: center;
}
.selected-content .btn {
  background-color: #999;
}
.selected-content .btn:hover {
  background-color: var(--primary);
}
.meal-btn {
  color: white;
  cursor: pointer;
  border-radius: 24px;
  padding: 10px 30px;
  background-image: var(--van-primary-color);
}
.meal-btn.disabled {
  background-image: var(--disabled-color);
  cursor: not-allowed;
}
.meal-btn_text {
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}
.meal-btn_price {
  font-size: 20px;
  font-weight: bold;
}
</style>
