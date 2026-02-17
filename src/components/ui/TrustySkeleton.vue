<template>
  <div 
    :class="[
      'rounded-md bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:400%_100%] animate-skeleton',
      className
    ]"
    :style="{ width, height }"
  ></div>
</template>

<script setup>
defineProps({
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '16px'
  },
  className: {
    type: String,
    default: ''
  }
})
</script>

<style>
@keyframes skeleton {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.animate-skeleton {
  animation: skeleton 1.5s infinite linear;
}
</style> 