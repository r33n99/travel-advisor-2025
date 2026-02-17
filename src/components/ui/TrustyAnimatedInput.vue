<template>
  <div class="relative">
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      :type="type"
      placeholder=""
      class="w-full px-6 py-3 text-18 font-bold rounded-[99px] border border-gray-300 
             bg-white outline-none transition-all duration-300
             focus:border-main focus:shadow-input peer"
      :class="{ 'pt-5 pb-1': modelValue }"
    />
    <label 
      class="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-500
             transition-all duration-300 pointer-events-none
             peer-focus:text-12 peer-focus:top-3
             peer-focus:text-main"
      :class="{ 'text-12 top-3': modelValue }"
    >{{ placeholder }}</label>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  placeholder: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.shadow-input {
  box-shadow: 0 2px 8px rgba(0, 43, 119, 0.15);
}
</style> 