<script setup lang="ts">
import { useRequest } from 'vue-request'
import { getGoods } from '~/apis/goods'

const { t } = useI18n()
useTitle('Index')
const { data: categoriesWithGoods, loading } = useRequest(getGoods)
</script>

<template>
  <div flex flex-col>
    <h1 text-center mt-12 text-8>
      {{ t('menu') }}
    </h1>
    <div mt-7>
      <va-button v-for="category in categoriesWithGoods" :key="category.id" color="#EDECEB" mr-4 px-10 out round>
        {{ category.name }}
      </va-button>
    </div>
  </div>
  <Loading :value="loading" />
</template>
