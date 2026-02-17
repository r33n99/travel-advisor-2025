<template>
  <span ref="counterEl">{{ displayValue }}</span>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  value: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: 2000
  },
  delay: {
    type: Number,
    default: 0
  },
  formatFn: {
    type: Function,
    default: (val) => Math.round(val)
  }
})

const displayValue = ref(0)
const counterEl = ref(null)

const animateCounter = () => {
  const startValue = 0
  const endValue = props.value
  const startTime = Date.now()
  
  const animate = () => {
    const now = Date.now()
    const elapsed = now - startTime
    
    if (elapsed > props.duration) {
      displayValue.value = props.formatFn(endValue)
      return
    }
    
    const progress = elapsed / props.duration
    const currentValue = startValue + progress * (endValue - startValue)
    displayValue.value = props.formatFn(currentValue)
    
    requestAnimationFrame(animate)
  }
  
  setTimeout(() => {
    animate()
  }, props.delay)
}

onMounted(animateCounter)

watch(() => props.value, animateCounter)
</script> 