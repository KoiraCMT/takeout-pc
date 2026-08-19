<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { DayOfWeek, MerchantSupportedMode } from '~/apis/CommonEnum'
import { useMerchantStore } from '~/store/merchant'

const merchantStore = useMerchantStore()
const active = ref(0)
const { t } = useI18n()

const showCollection = computed(() => {
  return merchantStore.merchant?.opening_hour_with_delivery_mode.some((it) => {
    return it.data?.some((item) => {
      return item.mode === MerchantSupportedMode.All || item.mode === MerchantSupportedMode.Collection
    })
  })
})
const showDelivery = computed(() => {
  return merchantStore.merchant?.opening_hour_with_delivery_mode.some((it) => {
    return it.data?.some((item) => {
      return item.mode === MerchantSupportedMode.All || item.mode === MerchantSupportedMode.Delivery
    })
  })
})

const deliveryOpeningTimes = ref<string[][][]>([])
const collectionOpeningTimes = ref<string[][][]>([])
watchEffect(() => {
  const merchant = merchantStore.merchant
  if (merchant?.opening_hour_with_delivery_mode) {
    for (let i = 0; i < merchant.opening_hour_with_delivery_mode.length; i++) {
      const currentDay = merchant.opening_hour_with_delivery_mode[i]
      const day = currentDay.day
      deliveryOpeningTimes.value[day] = []
      collectionOpeningTimes.value[day] = []
      if (currentDay.data) {
        for (let j = 0; j < currentDay.data.length; j++) {
          const currentData = currentDay.data[j]
          if (currentData.mode === MerchantSupportedMode.All || currentData.mode === MerchantSupportedMode.Delivery) {
            const list = deliveryOpeningTimes.value[day]
            const pre = list[list.length - 1]
            if (pre && pre[1] === currentData.range[0])
              pre[1] = currentData.range[1]
            else
              list.push(currentData.range.map(it => it.toString()))
          }
          if (currentData.mode === MerchantSupportedMode.All || currentData.mode === MerchantSupportedMode.Collection) {
            const list = collectionOpeningTimes.value[day]
            const pre = list[list.length - 1]
            if (pre && pre[1] === currentData.range[0])
              pre[1] = currentData.range[1]
            else
              list.push(currentData.range.map(it => it.toString()))
          }
        }
      }
    }
  }
})

const displayDelivery = computed(() => showDelivery.value && (!showCollection.value || active.value === 0))
</script>

<template>
  <footer py-3>
    <div flex justify-center>
      <div mr-20>
        <h2 v-t="'information'" color-orange text-5 mb-4 />
        <div mb-4>
          <p>{{ merchantStore.merchant?.name }}</p>
          <div flex items-center text-5>
            <div i-carbon-location mr-2 />
            <div>
              {{ merchantStore.merchant?.address }}
            </div>
          </div>
          <div flex items-center text-5>
            <div i-carbon-phone mr-2 />
            {{ merchantStore.merchant?.phone }}
          </div>
        </div>
      </div>
      <div>
        <h2 v-t="'opening_hours'" color-orange text-5 mb-4 />
        <va-tabs v-model="active">
          <template #tabs>
            <va-tab v-if="showDelivery">
              {{ t('delivery') }}
            </va-tab>
            <va-tab v-if="showCollection">
              {{ t('collection') }}
            </va-tab>
          </template>
        </va-tabs>
        <div mb-4>
          <div v-for="item in merchantStore.merchant?.opening_hour_with_delivery_mode" :key="item.day" flex>
            <div w-40>
              {{ t(DayOfWeek[item.day]) }}:
            </div>
            <div>
              <template v-if="displayDelivery">
                <div v-if="deliveryOpeningTimes[item.day]?.length === 0">
                  --
                </div>
                <div v-for="(it, index) in deliveryOpeningTimes[item.day]" v-else :key="index">
                  {{ it.join(' ~ ') }}
                </div>
              </template>
              <template v-else>
                <div v-if="collectionOpeningTimes[item.day]?.length === 0">
                  --
                </div>
                <div v-for="(it, index) in collectionOpeningTimes[item.day]" v-else :key="index">
                  {{ it.join(' ~ ') }}
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
    <p text-center>
      Copyright 2023 OneStepEat, Inc
    </p>
  </footer>
</template>

<style>
footer {
  background-color: #3B1B07;
  color: white;
  margin-top: -278px;
  width: 100%;
}
</style>
