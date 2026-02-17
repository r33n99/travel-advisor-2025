<template>
  <span
    :style="{
      borderRadius: `${rounded}px`,
      border: `${border}px solid`,
      fontSize: `${textSize}px`,
      zIndex: 1
    }"
    class="flex gap-1 items-center w-fit"
  >
    <slot></slot>
  </span>
</template>

<script setup>
  import { defineProps } from 'vue'

  const props = defineProps({
    bg: {
      type: String,
      default: 'none'
    },
    border: {
      type: Number,
      default: 0
    },
    rounded: {
      type: Number,
      default: 0
    },
    textSize: {
      type: Number,
      default: 10
    }
  })
</script>
