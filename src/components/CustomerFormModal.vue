<script setup lang="ts">
import { useRequest } from 'vue-request'
import { useCustomerStore } from '~/store/customer'
import { required } from '~/utils/formRules'
import { getOrCreateCustomer } from '~/apis/customer'
const props = withDefaults(defineProps<{
  modelValue: boolean
}>(), {
  modelValue: false,
})
const emit = defineEmits(['update:modelValue'])
const visible = useVModel(props, 'modelValue', emit)
const customerStore = useCustomerStore()
const { t } = useI18n()
const form = ref()
const { data, loading, run } = useRequest(getOrCreateCustomer, {
  manual: true,
})
watch(() => data.value, (val) => {
  if (val)
    customerStore.customer.id = val.id
})

const handleSubmit = () => {
  if (form.value!.validate()) {
    run({ name: customerStore.customer.name, phone: customerStore.customer.phone })
    visible.value = false
  }
}

const nameRules = required(`${t('pleaseEnter')} ${t('name')}`)
const phoneRules = required(`${t('pleaseEnter')} ${t('phone')}`)
</script>

<template>
  <va-modal v-model="visible">
    <template #content>
      <div py-10 px-2>
        <h2 v-t="'customerFormTitle'" mb-6 class="title" />
        <VaForm ref="form" flex-col flex style="width: 350px">
          <div mb-3 w-full>
            <va-input v-model="customerStore.customer.name" :label="t('name')" class="w-100" :rules="nameRules" />
          </div>
          <div>
            <va-input v-model="customerStore.customer.phone" :label="t('phone')" class="w-100" :rules="phoneRules" />
          </div>
          <va-button mt-10 text-color="white" :loading="loading" @click="handleSubmit">
            {{ t('confirm') }}
          </va-button>
        </VaForm>
      </div>
    </template>
  </va-modal>
</template>

<style scoped>

</style>
