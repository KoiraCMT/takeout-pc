<script lang="ts" setup>
import { useCustomerStore } from '~/store/customer'
const props = defineProps<{
  modelValue: number
  max?: number
}>()
const emit = defineEmits(['update:modelValue'])
const num = useVModel(props, 'modelValue', emit)

const customerStore = useCustomerStore()
const showCustomerForm = ref(false)
const add = () => {
  if (customerStore.customer.id === 0)
    showCustomerForm.value = true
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
  <CustomerFormModal v-model="showCustomerForm" />
</template>

<style scoped>
.my-btn {
  background-color: var(--primary);
  min-width: 22px;
  min-height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-radius: 5px;
}
.my-btn.gray {
  background-color: #ccc;
}
.my-btn.gray:hover {
  box-shadow: 0 3px 12px 0 rgba(0, 0, 0, 0.2);
}
.my-btn:hover {
  box-shadow: 0 3px 12px 0 rgba(255, 122, 24, 0.4);
}
.num-label {
  width: 30px;
  text-align: center;
}
</style>
