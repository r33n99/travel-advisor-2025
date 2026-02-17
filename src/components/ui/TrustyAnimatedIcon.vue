<template>
  <div class="inline-flex items-center justify-center">
    <component :is="icon" 
      :class="[
        'transition-all duration-300',
        animation === 'pulse' && 'animate-pulse',
        animation === 'spin' && 'animate-spin',
        animation === 'bounce' && 'animate-bounce',
        animation === 'ping' && 'animate-ping',
        size === 'sm' && 'w-4 h-4',
        size === 'md' && 'w-6 h-6',
        size === 'lg' && 'w-8 h-8',
      ]"
    />
  </div>
</template>

<script setup>
defineProps({
  icon: {
    type: Object,
    required: true
  },
  animation: {
    type: String,
    default: '',
    validator: (val) => ['', 'pulse', 'spin', 'bounce', 'ping'].includes(val)
  },
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  }
})
</script> 