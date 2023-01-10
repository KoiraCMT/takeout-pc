<script setup lang="ts">
import { useRequest } from 'vue-request'
import type { CategoryWithGoods } from '~/apis/goods'
import { getGoods } from '~/apis/goods'
import { useIndexScroll } from '~/uses/pages'

useTitle('Index')

const { t } = useI18n()
const { data, loading } = useRequest<CategoryWithGoods[]>(getGoods)
// 过滤规格和套餐商品
const categoriesWithGoods = computed(() => {
  return data.value?.map((it) => {
    it.goods = it.goods.filter(item => item.specification_id === 0)
    return it
  }).filter(item => item.goods.length > 0)
})
const { menuWrapper, initScroll, menuIdx } = useIndexScroll()

watch(() => categoriesWithGoods.value, () => {
  nextTick(() => {
    initScroll(document.querySelectorAll('.menu-item'))
  })
})
// const { height } = useWindowSize()
</script>

<template>
  <div flex flex-col>
    <h1 text-center mt-12 text-8>
      {{ t('menu') }}
    </h1>
    <div ref="menuWrapper" mt-7 class="menu">
      <div inline-block>
        <div v-for="(item, idx) in categoriesWithGoods" :key="item.id" class="menu-item">
          <va-button :color="menuIdx === idx ? 'primary' : '#EDECEB'" :text-color="menuIdx === idx ? 'white' : '' " mr-4 px-10 out round @click="menuIdx = idx">
            {{ item.name }}
          </va-button>
        </div>
      </div>
    </div>

    <!--    <perfect-scrollbar v-if="categoriesWithGoods" vertical mt-5 :style="{ height: `${height - 68 - 96 - 64 - 20 - 278}px` }"> -->
    <div v-if="categoriesWithGoods" flex flex-wrap style="padding-right: 10px" mt-5>
      <GoodsCard v-for="item in categoriesWithGoods[menuIdx].goods" :key="item.id" :goods="item" class="goods-item" mb-5 />
    </div>
    <!--    </perfect-scrollbar> -->
    <Loading :value="loading" />
  </div>
</template>

<style>
.menu {
  overflow: hidden;
  white-space: nowrap;
}
.menu-item {
  display: inline-block;
}
.goods-item {
  margin-right: 20px;
}
.goods-item:nth-of-type(5n) {
  margin-right: 10px;
}
</style>
