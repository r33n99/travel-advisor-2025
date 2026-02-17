<template>
  <div
    ref="elementRef"
    :class="[
      classes,
      isVisible ? animationClass : '',
      isVisible ? '' : 'opacity-0'
    ]"
  >
    <slot />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'

const props = defineProps({
  animation: {
    type: String,
    default: 'fade-in'
  },
  threshold: {
    type: Number,
    default: 0.1
  },
  delay: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 500
  },
  once: {
    type: Boolean,
    default: true
  },
  classes: {
    type: String,
    default: ''
  },
  autoStart: {
    type: Boolean,
    default: false
  }
})

const elementRef = ref(null)
const isVisible = ref(props.autoStart)
let observer = null

// Оптимизированное вычисление класса анимации
const animationClass = computed(() => {
  const animations = ['fade-in', 'slide-in-bottom', 'slide-in-left', 'slide-in-right', 'bounce', 'pulse-slow']
  return animations.includes(props.animation) ? `animate-${props.animation}` : props.animation
})

// Автоматически показываем элемент после задержки
const showElement = () => {
  if (props.delay > 0) {
    setTimeout(() => {
      window.requestAnimationFrame(() => {
        isVisible.value = true
      })
    }, props.delay)
  } else {
    window.requestAnimationFrame(() => {
      isVisible.value = true
    })
  }
}

onMounted(() => {
  // Автоматически показываем элемент без использования Intersection Observer
  nextTick(() => {
    showElement()
  })
})

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<style scoped>
/* Оптимизированные стили для анимаций с минимальными перерисовками */
.animate-fade-in {
  animation: fade-in 0.5s ease-out forwards;
  will-change: opacity;
}

.animate-slide-in-bottom {
  animation: slide-in-bottom 0.5s ease-out forwards;
  will-change: transform, opacity;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slide-in-bottom {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style> 