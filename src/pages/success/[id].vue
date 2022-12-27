<script lang="ts" setup>
import { useRouteParams } from '@vueuse/router'

const id = useRouteParams('id')
const router = useRouter()
const { t } = useI18n()
const second = ref(3)
const { pause } = useIntervalFn(() => {
  if (second.value > 0) { second.value-- }
  else
    router.replace(`/order/${id.value}`)
}, 1000)
onBeforeUnmount(() => pause())
</script>

<template>
  <div mt-12 style="width: 400px" mx-auto text-center="">
    <img src="/success.png" style="width: 100px" mx-auto>
    <h1 v-t="'submit_success'" text-6="" font-bold my-4 />
    <div class="desc" text-gray-5="" v-html="t('submit_success_desc', { second })" />
  </div>
</template>

<style scoped>

</style>
