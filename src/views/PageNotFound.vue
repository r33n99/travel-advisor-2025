<template>
  <div class="flex flex-col items-center justify-center py-10">
    <div class="text-center">
      <h1 class="text-main text-4xl font-bold mb-4">404</h1>
      <p class="text-grey text-xl mb-8">Страница не найдена</p>
      <img :src="Frog" alt="Лягушка" class="mx-auto my-6 h-40" />
      <p class="text-grey text-lg mb-6">
        Упс! Похоже, страница, которую вы ищете, отправилась в другое путешествие.
      </p>
      <trusty-button @click="router.push('/home')" class="text-lg mx-auto">
        Вернуться на главную
      </trusty-button>
    </div>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import Frog from '@/assets/images/hello_frog.webp'
  import { useRouter } from 'vue-router'

  const router = useRouter()
</script>
