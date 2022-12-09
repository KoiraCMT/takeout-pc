<script lang="ts" setup>
withDefaults(defineProps<{
  color?: string
  size?: string
}>(), {
  color: '#ff7a18',
  size: '40px',
})
</script>

<template>
  <div class="vs-loading__load__animation">
    <div class="vs-loading__load__percent" />
    <div class="vs-loading__load__animation__1" />
    <div class="vs-loading__load__animation__2" />
    <div hidden />
  </div>
</template>

<style scoped>
.vs-loading__load__animation {
  border-radius: 50%;
  width: v-bind(size);
  height: v-bind(size);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.vs-loading__load__percent {
  position: relative;
  font-size: .65rem;
  font-weight: 700;
  margin-top: 1px;
  z-index: 200;
}
.vs-loading__load__animation__1 {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  border: 3px solid transparent;
  border-bottom-color: v-bind(color);
  -webkit-animation: rotate .8s ease infinite;
  animation: rotate .8s ease infinite;
  top: 0;
}

.vs-loading__load__animation__2 {
  top: 0;
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  border: 3px solid transparent;
  border-bottom: 3px dashed v-bind(color);
  -webkit-animation: rotate .8s linear infinite;
  animation: rotate .8s linear infinite;
  opacity: .2;
}

@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(1turn);
  }
}
</style>
