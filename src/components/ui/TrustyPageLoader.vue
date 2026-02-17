<template>
  <Transition name="fade">
    <div v-if="isLoading" class="fixed inset-0 bg-white bg-opacity-80 z-50 flex items-center justify-center">
      <div class="flex flex-col items-center gap-4">
        <div class="h-16 w-16 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
        <p class="text-main text-18 font-bold">{{ message || 'Загрузка...' }}</p>
      </div>
    </div>
  </Transition>
</template>

<script setup>
defineProps({
  isLoading: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    default: ''
  }
})
</script> 