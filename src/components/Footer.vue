<script setup lang="ts">
// const { t, availableLocales, locale } = useI18n()
//
// const toggleLocales = () => {
//   // change to some real logic
//   const locales = availableLocales
//   locale.value = locales[(locales.indexOf(locale.value) + 1) % locales.length]
// }
import { DayOfWeek } from '~/apis/CommonEnum'
import { useMerchantStore } from '~/store/merchant'

const merchantStore = useMerchantStore()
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
        <div mb-4>
          <div v-for="item in merchantStore.merchant?.opening_hour_with_delivery_mode" :key="item.day" flex>
            <div w-40>
              {{ DayOfWeek[item.day] }}:
            </div>
            <div>
              <div v-if="item.data === null">
                --
              </div>
              <div v-else>
                {{ item.data.map(it => it.range.join(' ~ ')).join(',') }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <p text-center>
      Copyright 2023 OneStepEat, Inc
    </p>
  </footer>
  <!--  <nav text-xl mt-6> -->
  <!--    <RouterLink class="icon-btn mx-2" to="/" :title="t('button.home')"> -->
  <!--      <div i-carbon-campsite /> -->
  <!--    </RouterLink> -->

<!--  <button class="icon-btn mx-2 !outline-none" :title="t('button.toggle_dark')" @click="toggleDark()"> -->
<!--    <div i="carbon-sun dark:carbon-moon" /> -->
<!--  </button> -->

<!--    <a class="icon-btn mx-2" :title="t('button.toggle_langs')" @click="toggleLocales()"> -->
<!--      <div i-carbon-language /> -->
<!--    </a> -->

<!--    <RouterLink class="icon-btn mx-2" to="/about" :title="t('button.about')"> -->
<!--      <div i-carbon-dicom-overlay /> -->
<!--    </RouterLink> -->

<!--    <a class="icon-btn mx-2" rel="noreferrer" href="https://github.com/antfu/vitesse" target="_blank" title="GitHub"> -->
<!--      <div i-carbon-logo-github /> -->
<!--    </a> -->
<!--  </nav> -->
</template>

<style>
footer {
  background-color: #3B1B07;
  color: white;
  margin-top: -278px;
}
</style>
