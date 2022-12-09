<script lang="ts" setup>
withDefaults(defineProps<{
  value: boolean
}>(), {
  value: true,
})
</script>

<template>
  <teleport v-if="value" to="body">
    <div class="va-modal">
      <div class="va-modal__overlay" style="background-color: rgba(250, 250, 250, .5);" />
      <div class="va-modal__container">
        <Loader />
      </div>
    </div>
  </teleport>
</template>
