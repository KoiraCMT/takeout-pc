<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { effect } from 'vue-demi'

const merchant = useMerchantStore()
const { locale } = useI18n()
effect(() => {
  locale.value = merchant.merchant?.local?.lang || 'en'
})
</script>

<template>
  <RouterView />
</template>
