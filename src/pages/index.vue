<script setup lang="ts">
import { useRequest } from 'vue-request'
import type { CategoryWithGoods } from '~/apis/goods'
import { getGoods } from '~/apis/goods'
import { useIndexScroll } from '~/uses/pages'

useTitle('Index')

const { t } = useI18n()
const { data: categoriesWithGoods, loading } = useRequest<CategoryWithGoods[]>(getGoods)

const { menuWrapper, initScroll, menuIdx } = useIndexScroll()

const extraWidth = computed(() => {
  return categoriesWithGoods.value?.reduce((acc, item) => {
    return acc + (item.icon?.length || 0) * 20
  }, 0) || 0
})

watch(() => categoriesWithGoods.value, () => {
  nextTick(() => {
    initScroll(document.querySelectorAll('.menu-item'))
  })
})
// const { height } = useWindowSize()
const clickMenu = (idx: number) => {
  menuIdx.value = idx
}
</script>

<template>
  <div flex flex-col>
    <h1 text-center mt-12 text-8>
      {{ t('menu') }}
    </h1>
    <div ref="menuWrapper" mt-7 class="menu">
      <div inline-block>
        <div v-for="(item, idx) in categoriesWithGoods" :key="item.id" class="menu-item" @click="clickMenu(idx)">
          <va-button
            :color="menuIdx === idx ? 'primary' : '#EDECEB'"
            :text-color="menuIdx === idx ? 'white' : '' "
            mr-4 px-10 out round
          >
            <template v-if="item.icon">
              <template v-for="it in item.icon">
                <template v-if="it.indexOf('.') > -1">
                  <img
                    v-for="ix in parseInt(it.split('.')[1])"
                    :key="ix"
                    :src="`/icons/${it.split('.')[0]}.svg`"
                    w-20px
                  >
                </template>
                <img v-else :key="it" :src="`/icons/${it}.svg`" w-20px alt="">
              </template>
            </template>
            {{ item.name }}
          </va-button>
        </div>
        <div inline-block :style="{ width: `${extraWidth}px` }" />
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
  position: relative;
  width: 100%;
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
button {
  cursor: pointer;
  -webkit-appearance: none;
}
</style>
