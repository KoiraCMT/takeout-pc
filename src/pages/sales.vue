<script setup lang="ts">
import { useMerchantStore } from '~/store/merchant'

const merchantStore = useMerchantStore()
</script>

<template>
  <div>
    <h1 v-t="'sales'" text-center mt-12 text-8 />
    <div style="white-space: pre-line;font-size: 1.2rem" p-10>
      {{ merchantStore.merchant?.announcement }}
    </div>
  </div>
</template>

<style scoped>

</style>
