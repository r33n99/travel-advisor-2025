<template>
  <div class="parallax-container" ref="container">
    <div 
      class="parallax-content"
      :style="{ transform: `translateY(${offset}px)` }"
    >
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  speed: {
    type: Number,
    default: 0.3
  }
})

const container = ref(null)
const offset = ref(0)

const handleScroll = () => {
  if (!container.value) return
  
  const rect = container.value.getBoundingClientRect()
  const windowHeight = window.innerHeight
  
  if (rect.top < windowHeight && rect.bottom > 0) {
    const scrollPos = rect.top - windowHeight
    offset.value = scrollPos * props.speed
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  handleScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.parallax-container {
  position: relative;
  overflow: hidden;
}

.parallax-content {
  will-change: transform;
}
</style> 