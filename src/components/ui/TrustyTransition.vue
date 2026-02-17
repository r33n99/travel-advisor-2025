<template>
  <transition
    :name="name"
    :mode="mode"
    :appear="appear"
    :duration="duration"
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @enter-cancelled="onEnterCancelled"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
    @leave-cancelled="onLeaveCancelled"
    v-bind="$attrs"
  >
    <div class="trusty-transition-wrapper">
      <slot />
    </div>
  </transition>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  name: {
    type: String,
    default: 'fade'
  },
  mode: {
    type: String,
    default: 'out-in'
  },
  appear: {
    type: Boolean,
    default: false
  },
  duration: {
    type: [Number, Object],
    default: undefined
  }
})

const isTransitioning = ref(false)

// Оптимизированные хуки перехода с использованием requestAnimationFrame
const onBeforeEnter = (el) => {
  isTransitioning.value = true
}

const onEnter = (el, done) => {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      done()
    })
  })
}

const onAfterEnter = (el) => {
  isTransitioning.value = false
}

const onEnterCancelled = (el) => {
  isTransitioning.value = false
}

const onBeforeLeave = (el) => {
  isTransitioning.value = true
}

const onLeave = (el, done) => {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      done()
    })
  })
}

const onAfterLeave = (el) => {
  isTransitioning.value = false
}

const onLeaveCancelled = (el) => {
  isTransitioning.value = false
}
</script>

<style>
/* Fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
  will-change: opacity;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Slide */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
  will-change: transform, opacity;
}
.slide-enter-from {
  transform: translateX(20px);
  opacity: 0;
}
.slide-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}

/* Slide Up */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
  will-change: transform, opacity;
}
.slide-up-enter-from {
  transform: translateY(20px);
  opacity: 0;
}
.slide-up-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

/* Zoom */
.zoom-enter-active,
.zoom-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
  will-change: transform, opacity;
}
.zoom-enter-from,
.zoom-leave-to {
  transform: scale(0.95);
  opacity: 0;
}

/* Scale */
.scale-enter-active,
.scale-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
  will-change: transform, opacity;
}
.scale-enter-from {
  transform: scale(1.05);
  opacity: 0;
}
.scale-leave-to {
  transform: scale(0.95);
  opacity: 0;
}

/* Обертка для TrustyTransition */
.trusty-transition-wrapper {
  width: 100%;
  height: 100%;
}
</style> 