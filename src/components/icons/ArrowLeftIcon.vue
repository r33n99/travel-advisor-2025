<template>
  <svg
    :width="width"
    :height="height"
    viewBox="0 0 19.5 19.5"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4.0625 9.75L15.4375 9.75"
      stroke="white"
      stroke-width="1.625"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M9.75 4.0625L4.0625 9.75L9.75 15.4375"
      stroke="white"
      stroke-width="1.625"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<script setup>
  const props = defineProps({
    width: {
      type: [Number, String],
      default: 13
    },
    height: {
      type: [Number, String],
      default: 13
    }
  })
</script>
