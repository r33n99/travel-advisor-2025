<template>
  <div 
    ref="card"
    class="rounded-xl bg-white shadow-md overflow-hidden transform transition-transform duration-300 hover:shadow-xl"
    @mousemove="handleMouseMove"
    @mouseleave="handleMouseLeave"
  >
    <div 
      class="card-content relative transition-transform duration-200 ease-out"
      :style="{ transform: `rotateY(${rotateY}deg) rotateX(${rotateX}deg)` }" 
    >
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  intensity: {
    type: Number,
    default: 10
  },
  smooth: {
    type: Number,
    default: 6
  }
})

const card = ref(null)
const rotateX = ref(0)
const rotateY = ref(0)

const handleMouseMove = (e) => {
  if (!card.value) return

  const rect = card.value.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  
  const mouseX = e.clientX - centerX
  const mouseY = e.clientY - centerY
  
  rotateX.value = mouseY / props.smooth * -1
  rotateY.value = mouseX / props.smooth
}

const handleMouseLeave = () => {
  rotateX.value = 0
  rotateY.value = 0
}
</script> 