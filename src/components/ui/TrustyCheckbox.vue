<template>
  <label class="flex items-center gap-2 cursor-pointer select-none">
    <div
      class="w-4 h-4 rounded flex items-center justify-center transition"
      :class="[
        'border',
        error ? 'ring-1 ring-red-500' : '',
        variant === 'outlined'
          ? modelValue
            ? 'border-[#002B77] bg-white'
            : 'border-[#002B77] bg-white'
          : modelValue
            ? 'bg-[#002B77] border-[#002B77]'
            : 'border-[#002B77] bg-white'
      ]"
      @click.prevent="toggle"
    >
      <svg
        v-if="modelValue"
        xmlns="http://www.w3.org/2000/svg"
        class="w-3 h-3"
        :class="variant === 'outlined' ? 'text-[#002B77]' : 'text-white'"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fill-rule="evenodd"
          d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z"
          clip-rule="evenodd"
        />
      </svg>
    </div>
    <span class="text-12 text-main" @click.prevent="toggle">{{ label }}</span>
  </label>
</template>

<script setup>
  const modelValue = defineModel({ type: Boolean })
  const props = defineProps({
    label: String,
    error: Boolean,
    variant: {
      type: String,
      default: 'filled'
    }
  })

  const toggle = () => {
    modelValue.value = !modelValue.value
  }
</script>

<style scoped></style>
