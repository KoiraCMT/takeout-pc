<script lang="ts" setup>
import { useMerchantStore } from '~/store/merchant'

const { t } = useI18n()
const merchantStore = useMerchantStore()
merchantStore.loadMerchant()
</script>

<template>
  <header flex justify-between text-black py-8>
    <div text-gray-6>
      {{ merchantStore.merchant?.name }}
    </div>
    <div flex-1 flex justify-center>
      <router-link to="/" mr-20 style="color: var(--primary)">
        {{ t('home') }}
      </router-link>
      <div cursor-pointer>
        {{ t('sales') }}
      </div>
    </div>
    <div i-carbon-shopping-cart cursor-pointer />
  </header>
</template>

<style scoped>
header {
  font-size: 18px;
}
</style>
