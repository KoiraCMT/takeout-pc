<script setup lang="ts">
import { useRouteParams } from '@vueuse/router'
import { useRequest } from 'vue-request'
import { OrderType } from '~/apis/CommonEnum'
import { showOrder } from '~/apis/order'
import { orderStatusLabel } from '~/uses/useLabel'
import { promotionLabels, specificationLabel } from '~/utils/helper'
import { useMerchantStore } from '~/store/merchant'
import { formatPrice } from '~/apis/goods'
const { t } = useI18n()
const id = useRouteParams('id')
const { data: order, loading } = useRequest(showOrder, {
  defaultParams: [id.value as string],
})
const merchantStore = useMerchantStore()
const promotions = computed(() => promotionLabels(order.value?.order_detail?.promotion_content ?? [], merchantStore.symbol))
</script>

<template>
  <div v-if="!loading" mt-12="">
    <h2 text-6 font-bold="">
      {{ orderStatusLabel(order?.state) }}
    </h2>
    <div flex mt-6="" bg-white px-5="" py-10 class="order">
      <div style="width: 40%">
        <perfect-scrollbar style="max-height: 500px" pr-5 flex-1>
          <div v-for="goods in order?.order_detail?.goods" :key="goods.id" flex mb-3="">
            <va-image v-if="goods.thumb" :src="goods.thumb" class="goods-thumb" mr-2 contain>
              <template #error>
                <div i-carbon-no-image w-9 h-9 color-red />
              </template>
            </va-image>
            <div flex flex-col justify-between flex-1>
              <div>
                <div flex items-center>
                  <template v-if="goods.icon">
                    <template v-for="it in goods.icon">
                      <template v-if="it.indexOf('.') > -1">
                        <img
                          v-for="idx in parseInt(it.split('.')[1])"
                          :key="idx"
                          :src="`/icons/${it.split('.')[0]}.svg`"
                          width="20"
                        >
                      </template>
                      <img v-else :key="it" :src="`/icons/${it}.svg`" width="20" alt="">
                    </template>
                  </template>
                  <span>{{ goods.name }}</span>
                  <span v-if="goods.chinese">({{ goods.chinese }})</span>
                </div>
                <p>{{ specificationLabel(goods) }}</p>
                <div v-if="goods.is_discount" i-carbon-tag-group text-orange />
              </div>
              <div flex justify-between>
                <span>{{ merchantStore.symbol + formatPrice(goods.price) }}</span>
                <div>
                  X{{ goods.count }}
                </div>
              </div>
            </div>
          </div>
        </perfect-scrollbar>
        <div mt-10="">
          <div v-for="(promotion, idx) in promotions" :key="idx" justify-between flex w-60 ml-auto>
            <div>
              {{ promotion[0] }}
            </div>
            <div>
              {{ promotion[1] }}
            </div>
          </div>
          <div
            v-if="order && order?.order_detail && order?.order_detail?.service_charge > 0"
            justify-between flex w-60 ml-auto
          >
            <div v-t="'service_money'" />
            <span>{{ merchantStore.symbol + formatPrice(order?.order_detail?.service_charge) }}</span>
          </div>
          <div
            v-if="order && order?.order_detail && order?.order_detail?.packing_charge > 0"
            justify-between flex w-60 ml-auto
          >
            <div v-t="'packing_charge'" />
            <span>{{ merchantStore.symbol + formatPrice(order?.order_detail?.packing_charge) }}</span>
          </div>
          <div
            v-if="order && order?.order_detail && order?.order_detail?.delivery_surcharge > 0"
            justify-between flex w-60 ml-auto
          >
            <div v-t="'delivery_surcharge'" />
            <span>{{ merchantStore.symbol + formatPrice(order?.order_detail?.delivery_surcharge) }}</span>
          </div>
          <div
            v-if="order && order?.order_detail && order?.order_detail?.online_payment_charge > 0"
            justify-between flex w-60 ml-auto
          >
            <div v-t="'online_payment_fee'" />
            <span>{{ merchantStore.symbol + formatPrice(order?.order_detail?.online_payment_charge) }}</span>
          </div>
          <div v-if="order && order?.order_detail && order?.type === 1" justify-between flex w-60 ml-auto>
            <div v-t="'delivery_charge'" />
            <div v-if="order?.order_detail && order?.order_detail?.discount_delivery_charge === 0">
              {{ merchantStore.symbol + formatPrice(order?.order_detail?.delivery_charge) }}
            </div>
            <div v-else>
              <del>{{ merchantStore.symbol + formatPrice(order?.order_detail?.delivery_charge) }}</del>
              <span>{{ merchantStore.symbol }}0</span>
            </div>
          </div>
          <div text-right>
            <span v-t="'order_total'" />:
            <span text-5 font-bold="">{{ merchantStore.symbol + formatPrice(order?.total) }}</span>
          </div>
        </div>
      </div>
      <va-divider vertical mx-5 />
      <div flex-1>
        <div>
          <h2 v-t="'shipping_info'" text-5 />
          <va-divider />
          <div flex>
            <table w-full>
              <tbody>
                <tr>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t('way_of_dining') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ OrderType[order?.type] }}
                      </span>
                    </div>
                  </td>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t(order?.type === OrderType.Delivery ? 'expected_delivery_time' : 'take_time') }}:
                      </span>
                      <span class="desc-item_content" text-orange>
                        {{ order?.delivery_at }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t('name') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ order?.customer?.name }}
                      </span>
                    </div>
                  </td>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t('phone') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ order?.customer?.phone }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <td colspan="2">
                    <div v-if="order?.type === OrderType.Delivery" class="desc-item_container" w-full="">
                      <span class="desc-item_label">
                        {{ t('address') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ `${order?.customer?.address} ${order?.customer.town} ${order?.customer?.postcode}` }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div mt-10="">
          <h2 v-t="'order_info'" text-5 />
          <va-divider />
          <div flex>
            <table w-full>
              <tbody>
                <tr>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t('order_no') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ order?.order_no }}
                      </span>
                    </div>
                  </td>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t('placed_at') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ order?.created_at }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <td colspan="1">
                    <div class="desc-item_container">
                      <span class="desc-item_label">
                        {{ t('payment') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ order?.payment_method === 1 ? t('online_payment') : t('cash') }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody>
                <tr>
                  <td colspan="2">
                    <div class="desc-item_container" w-full="">
                      <span class="desc-item_label">
                        {{ t('note') }}:
                      </span>
                      <span class="desc-item_content">
                        {{ order?.order_detail?.note }}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
  <Loading :value="loading" />
</template>

<style scoped>
.goods-thumb {
  height: 120px;
  border-radius: 5px;
  width: 196px;
}
.order {
  box-shadow: rgb(0 0 0 / 10%) 0 2px 12px 0;
  border-radius: 15px;
}
.desc-item_container {
  display: flex;
}
.desc-item_label {
  margin-right: 10px;
}
.desc-item_content {
  word-break: break-word;
  overflow-wrap: break-word;
  flex: 1;
}
</style>
