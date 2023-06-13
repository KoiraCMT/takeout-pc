<script setup lang="ts">
import { nextTick } from 'vue'
import BScroll from '@better-scroll/core'
import Pullup from '@better-scroll/pull-up'
import ObserveDOM from '@better-scroll/observe-dom'
import ScrollBar from '@better-scroll/scroll-bar'
import { symbolWithPrice } from '~/utils/helper'
import type { OrderItem } from '~/apis/order'
import { ShowOrderState, getOrders } from '~/apis/order'
import type { Meta } from '~/apis/Response'
import { useMerchantStore } from '~/store/merchant'
BScroll.use(Pullup)
BScroll.use(ObserveDOM)
BScroll.use(ScrollBar)

const { t } = useI18n()
useTitle(t('orders'))
const listRef = ref()
const loading = ref(false)
let listScroll: BScroll
const customerStore = useCustomerStore()
const orders = ref<OrderItem[]>([])
const meta = ref<Meta | null>()
const finished = computed(() => {
  return meta.value && meta.value!.current_page === meta.value!.last_page
})
let page = 1
const onLoad = async () => {
  if (finished.value)
    return
  loading.value = true
  const res = await getOrders(customerStore.customer.id, { state: 0, page })
  orders.value.push(...res.data)
  loading.value = false
  meta.value = res.meta
  if (res.data.length > 0) {
    if (listScroll) {
      listScroll.finishPullUp()
      listScroll.refresh()
    }
    else {
      nextTick(() => {
        initListScroll()
      })
    }
  }
  if (page < meta.value?.last_page)
    page++
}
onLoad()
const listHeight = ref(0)
const calcListHeight = () => {
  const scrollingElement = document.scrollingElement!.scrollHeight
  const header = document.querySelector('header')!.scrollHeight
  const footer = document.querySelector('footer')!.scrollHeight
  listHeight.value
    = scrollingElement
    - header
    - footer
    - 96
}
const merchantStore = useMerchantStore()
watch(() => merchantStore.merchant, () => {
  calcListHeight()
})
onMounted(() => {
  calcListHeight()
})

function initListScroll() {
  listScroll = new BScroll(listRef.value, {
    click: false,
    preventDefault: false,
    pullUpLoad: true,
    observeDOM: true,
    scrollY: true,
    scrollbar: true,
  })
  listScroll.on('pullingUp', onLoad)
}
const formatItem = (order: OrderItem) => {
  const goods = order.order_detail.goods
  if (goods.length === 1) {
    return {
      type: 1,
      thumb: goods[0].thumb,
      name: goods[0].name,
    }
  }
  else {
    const tmp: {
      type: number
      names: string
      thumbs: string[]
    } = { type: 0, names: '', thumbs: [] }
    if (goods[0] && goods[0].thumb) {
      tmp.type = 2
      for (let i = 0; i < goods.length; i++) {
        if (i < 4 && goods[i].id)
          tmp.thumbs.push(goods[i].thumb)
        else
          break
      }
    }
    else {
      tmp.type = 3
      tmp.names = goods.map(it => it.name).join(',')
    }
    return tmp
  }
}
let content: any

const count = (order: OrderItem) => {
  return order.order_detail.goods.reduce((res, it) => {
    return res + it.count
  }, 0)
}
</script>

<template>
  <div flex flex-col>
    <h1 text-center mt-12 text-8>
      {{ t('orders') }}
    </h1>
    <div
      v-if="orders.length > 0"
      ref="listRef"
      overflow-hidden
      :style="{
        height: `${listHeight}px`,
      }"
    >
      <ul px-4>
        <li v-for="item in orders" :key="item.id" bg-white mb-5 px-4 py-4 rd class="order-item">
          <router-link :to="{ path: `/order/${item.id}` }">
            <div flex justify-between>
              <span>{{ item.created_at }}</span>
              <span flex items-center>
                {{ ShowOrderState[item.state] }}
                <div i-carbon-chevron-right />
              </span>
            </div>
          </router-link>
          <va-divider />
          <div flex justify-between>
            <div :content="content = formatItem(item)" flex>
              <template v-if="content.type === 1">
                <img v-if="content.thumb" :src="content.thumb" class="list-thumb">
                <div class="order-cart-item-info">
                  {{ content.name }}
                </div>
              </template>
              <template v-else-if="content.type === 2">
                <img
                  v-for="thumb in content.thumbs"
                  :key="thumb"
                  :src="thumb"
                  class="list-thumb"
                >
              </template>
              <template v-else-if="content.type === 3">
                <div class="f-1 order-cart-item-info">
                  {{ content.names }}
                </div>
              </template>
            </div>
            <div class="amount-count" text-right>
              <div color-black>
                {{ symbolWithPrice(item.total) }}
              </div>
              <small v-t="{ path: 'total_of', args: { count: count(item) } }" />
            </div>
          </div>
        </li>
        <li text-center color-gray>
          <div v-if="loading" flex justify-center>
            <Loader />
          </div>
          <div v-if="finished" v-t="'all_orders'" />
        </li>
      </ul>
    </div>
    <div v-else text-center>
      Empty
    </div>
  </div>
</template>

<style scoped>
.order-item {
  box-shadow: 0 4px 5px 0 rgb(0 0 0 / 10%);
}
.list-thumb {
  width: 50px;
  height: 50px;
  overflow: hidden;
  border-radius: 5px;
  margin-right: 10px;
}

.order-cart-item-info {
  margin: 0 30px 0 0;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.amount-count {
  display: flex;
  flex-direction: column;
  justify-content: space-between;

}
.amount-count div {
  font-size: 13px;
  font-weight: bold;
}
.amount-count small {
  color: #666;
}
</style>
