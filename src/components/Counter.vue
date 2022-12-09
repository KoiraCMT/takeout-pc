<script lang="ts" setup>
const props = defineProps<{
  modelValue: number
}>()
const emit = defineEmits(['update:modelValue'])

const num = useVModel(props, 'modelValue', emit)
</script>

<template>
  <div flex items-center>
    <template v-if="num > 0">
      <button class="my-btn gray" @click="--num">
        <div i-carbon-subtract />
      </button>
      <div mx-1 bg-gray-1 border-rounded-1 class="num-label">
        {{ num }}
      </div>
    </template>
    <button class="my-btn" @click="num++">
      <div i-carbon-add />
    </button>
  </div>
</template>

<style scoped>
.my-btn {
  background-color: var(--primary);
  min-width: 22px;
  min-height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-radius: 5px;
}
.my-btn.gray {
  background-color: #ccc;
}
.my-btn.gray:hover {
  box-shadow: 0 3px 12px 0 rgba(0, 0, 0, 0.2);
}
.my-btn:hover {
  box-shadow: 0 3px 12px 0 rgba(255, 122, 24, 0.4);
}
.num-label {
  width: 30px;
}
</style>
