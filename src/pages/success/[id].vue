<script lang="ts" setup>
const route = useRoute()
const id = route.params.id
console.log(id)
const { t } = useI18n()
</script>

<template>
  <div mt-12 style="width: 400px" mx-auto text-center="">
    <img src="/success.png" style="width: 100px" mx-auto>
    <h1 v-t="'submit_success'" text-6="" font-bold my-4 />
    <div class="desc" text-gray-5="" v-html="t('submit_success_desc', { second: 3 })" />
  </div>
</template>

<style scoped>

</style>
