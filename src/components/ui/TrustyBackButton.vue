<template>
  <div @click="goBack" class="flex items-center gap-x-3 cursor-pointer">
    <div class="bg-secondary rounded-full p-[5px] hover:opacity-75">
      <arrow-left-icon />
    </div>
    <span class="text-main text-12 leading-[100%] tracking-[0]">Назад</span>
  </div>
</template>
<script setup>
  import { useRouter, useRoute } from 'vue-router'
  import ArrowLeftIcon from '@/components/icons/ArrowLeftIcon.vue'

  const router = useRouter()
  const route = useRoute()

  const goBack = () => {
    if (route.path === '/profile') {
      router.push('/home')
    } else {
      router.back()
    }
  }
</script>
