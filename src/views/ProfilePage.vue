<template>
  <div class="mt-6">
    <div class="flex justify-between items-center">
      <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3">
        Личный кабинет
      </h1>
      <trusty-button variant="secondary" @click="logout" class="text-red-500">
        Выйти
      </trusty-button>
    </div>

    <div v-if="loading" class="my-8">
      <trusty-loader size="md" />
    </div>

    <div v-else-if="user" class="mt-6">
      <div class="bg-white rounded-lg p-4 shadow mb-4">
        <div class="mb-4">
          <span class="text-grey text-sm">Имя:</span>
          <p class="text-main font-semibold break-words">{{ user.name }}</p>
        </div>

        <div class="mb-4" v-if="user.email">
          <span class="text-grey text-sm">Email:</span>
          <p class="text-main font-semibold break-all">{{ user.email }}</p>
          <span v-if="user.email_verified_at" class="text-green-500 text-xs"> Подтвержден </span>
        </div>

        <div class="mb-4" v-if="user.phone">
          <span class="text-grey text-sm">Телефон:</span>
          <p class="text-main font-semibold break-all">{{ user.phone }}</p>
          <span v-if="user.phone_verified_at" class="text-green-500 text-xs"> Подтвержден </span>
        </div>

        <div class="text-sm text-grey">Дата регистрации: {{ formatDate(user.created_at) }}</div>
      </div>
    </div>

    <div v-else class="bg-red-100 p-4 rounded-lg text-red-500 mt-4">
      Не удалось загрузить данные профиля. Пожалуйста, попробуйте позже.
    </div>

    <div class="flex justify-end my-3">
      <img :src="Frog" alt="" />
    </div>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import Frog from '@/assets/images/hello_frog.webp'
  import { useAuthStore } from '@/stores/authStore'
  import { computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'

  const authStore = useAuthStore()
  const router = useRouter()

  const user = computed(() => authStore.user)
  const loading = computed(() => authStore.loading)

  onMounted(async () => {
    if (!authStore.isAuthenticated) {
      router.push('/authorization')
      return
    }

    if (!authStore.user) {
      try {
        await authStore.fetchUser()
      } catch (error) {
        console.error('Ошибка при загрузке профиля:', error)
      }
    }
  })

  const formatDate = (dateString) => {
    if (!dateString) return ''

    const date = new Date(dateString)
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date)
  }

  const logout = async () => {
    await authStore.logout()
  }
</script>
