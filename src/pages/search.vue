<script setup lang="ts">
import { useRequest } from 'vue-request'
import { watchThrottled } from '@vueuse/core'
import type { CategoryWithGoods, Goods } from '~/apis/goods'
import { getGoods } from '~/apis/goods'

const name = ref('')
const goods = ref<Goods[]>([])
const { data: categoriesWithGoods } = useRequest<CategoryWithGoods[]>(getGoods)
watchThrottled(name, (val) => {
  goods.value = []
  if (val) {
    for (const categoryWithGoods in categoriesWithGoods.value) {
      categoriesWithGoods.value[categoryWithGoods as any].goods.forEach((item) => {
        if (item.name.toLocaleLowerCase().includes(val.toLocaleLowerCase()))
          goods.value.push(item)
      })
    }
  }
}, {
  throttle: 300,
})
</script>

<template>
  <div flex flex-col>
    <div style="width: 40%;margin: 40px auto 0" flex items-center>
      <div i-carbon-search mr-4 />
      <va-input
        v-model="name"
        style="width: 100%"
      />
    </div>
    <div flex flex-wrap style="padding-right: 10px" mt-5>
      <GoodsCard v-for="item in goods" :key="item.id" :goods="item" class="goods-item" mb-5 />
    </div>
  </div>
</template>
