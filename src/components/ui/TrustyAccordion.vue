<template>
  <div class="flex flex-col w-full">
    <div
      @click="toggleAccordion"
      class="flex flex-row cursor-pointer justify-between items-center gap-[0.75rem]"
    >
      <span>{{ title }}</span>
      <div>
        <arrow-select-icon class="duration-300 stroke-2" :class="{ 'rotate-180': isShow }" />
      </div>
    </div>
    <div v-show="isShow" class="duration-300">
      <slot></slot>
    </div>
  </div>
</template>
<script setup>
  import { ref } from 'vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'

  const isShow = ref(false)

  const toggleAccordion = () => {
    isShow.value = !isShow.value
  }
  defineProps({
    title: {
      type: String,
      default: 'Show details'
    },
    arrow_fill: {
      type: String,
      default: '#002B77'
    }
  })
</script>
