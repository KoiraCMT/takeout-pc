<script lang="ts" setup>
import { useCustomerStore } from '~/store/customer'
import { useAppStore } from '~/store/app'
const props = defineProps<{
  modelValue: number
  max?: number
}>()
const emit = defineEmits(['update:modelValue'])
const num = useVModel(props, 'modelValue', emit)

const customerStore = useCustomerStore()
const appStore = useAppStore()
const add = () => {
  if (customerStore.customer.id === 0)
    appStore.showCustomerForm()
  else
    num.value++
}
const minus = () => {
  if (num.value > 0)
    num.value--
}
</script>

<template>
  <div flex items-center>
    <template v-if="num > 0">
      <button class="my-btn gray" @click="minus">
        <div i-carbon-subtract />
      </button>
      <div mx-1 bg-gray-1 border-rounded-1 class="num-label">
        {{ num }}
      </div>
    </template>
    <button class="my-btn" @click="add">
      <div i-carbon-add />
    </button>
  </div>
</template>

<style scoped>

</style>
