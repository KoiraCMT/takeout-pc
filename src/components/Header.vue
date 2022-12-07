<script lang="ts" setup>

</script>

<template>
  <header flex justify-between text-black py-8>
    <div text-gray-6>
      TASTE OF CHINA CHINESE TAKEAWAY
    </div>
    <div flex-1 flex justify-center>
      <router-link to="/" mr-20 style="color: var(--primary)">
        Home
      </router-link>
      <div>
        Sales
      </div>
    </div>
    <div i-carbon-shopping-cart cursor-pointer />
  </header>
</template>

<style scoped>
header {
  font-size: 18px;
}
</style>
