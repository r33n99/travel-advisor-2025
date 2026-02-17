<template>
  <div class="fixed bottom-4 right-4 z-50">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="[
          'mb-2 p-4 rounded-lg shadow-lg transform transition-all duration-300',
          toast.type === 'success' ? 'bg-green-500 text-white' : '',
          toast.type === 'error' ? 'bg-red-500 text-white' : '',
          toast.type === 'info' ? 'bg-blue text-white' : ''
        ]"
      >
        <div class="flex items-center gap-2">
          <span class="font-bold">{{ toast.message }}</span>
          <button @click="removeToast(toast.id)" class="ml-auto text-white hover:opacity-70">
            <span>×</span>
          </button>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  duration: {
    type: Number,
    default: 3000
  }
})

const toasts = ref([])
let counter = 0

const addToast = (message, type = 'info') => {
  const id = counter++
  toasts.value.push({ id, message, type })
  
  setTimeout(() => {
    removeToast(id)
  }, props.duration)
}

const removeToast = (id) => {
  const index = toasts.value.findIndex(t => t.id === id)
  if (index !== -1) {
    toasts.value.splice(index, 1)
  }
}

defineExpose({ addToast })
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}
</style> 