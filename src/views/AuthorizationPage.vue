<template>
  <div class="mt-12">
    <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3">
      Вход в аккаунт
    </h1>
    <p class="text-grey text-[1rem] font-medium leading-[100%] tracking-[0]">
      Авторизуйтесь, чтобы продолжить путешествие.
    </p>
  </div>
  <div class="mt-10">
    <trusty-field
      v-model="contactValue"
      class="my-3"
      placeholder="Введите почту"
      type="email"
      ref="contactField"
      :hasError="contactHasError"
    />
    <p v-if="contactHasError" class="text-[#B91736] text-xs mt-1">
      {{ contactErrorMessage }}
    </p>

    <div v-if="loading" class="mt-3 flex justify-center">
      <trusty-loader size="sm" />
    </div>
    <div v-if="errorMessage" class="text-[#B91736] text-sm mb-2 p-2 bg-red-50 rounded">
      {{ errorMessage }}
    </div>

    <div class="flex justify-end my-3">
      <img :src="Frog" alt="Изображение лягушки" />
    </div>
    <div class="text-center mb-3">
      <button @click="goToRegister" class="text-sm text-main underline cursor-pointer">
        У меня еще нет аккаунта
      </button>
    </div>
    <trusty-button
      :disabled="!isFormValid || loading"
      class="!text-[15px] !py-6 !px-[3.188rem] mb-[0.675rem] mt-5 w-full"
      @click="submitLogin"
      :loading="loading"
    >
      Отправить код на почту
    </trusty-button>
  </div>
</template>

<script setup>
  import TrustyField from '@/components/ui/TrustyField.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import Frog from '@/assets/images/hello_frog.webp'
  import { ref, computed, onMounted, nextTick } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/authStore'

  const router = useRouter()
  const authStore = useAuthStore()

  const contactField = ref(null)

  onMounted(() => {
    if (authStore.isAuthenticated) {
      router.push('/profile')
    }
  })

  const contactValue = ref('')
  const errorMessage = ref('')
  const loading = computed(() => authStore.loading)

  const contactHasError = ref(false)

  const contactErrorMessage = computed(() => {
    if (!contactValue.value.trim()) return 'Пожалуйста, введите email'
    return 'Пожалуйста, введите корректный email адрес'
  })

  const isFormValid = computed(() => {
    contactHasError.value = false

    if (!contactValue.value.trim()) return false

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const isValid = emailRegex.test(contactValue.value)
    contactHasError.value = !isValid
    return isValid
  })

  const goToRegister = () => {
    router.push('/register')
  }

  const submitLogin = async () => {
    if (!isFormValid.value) return
    errorMessage.value = ''

    try {
      const userData = {
        email: contactValue.value,
        type: 'email'
      }

      authStore.setRegisterData({
        ...userData,
        is_registration: false
      })

      await authStore.sendCode(userData)

      router.push('/verification')
    } catch (error) {
      errorMessage.value = error.message || 'Произошла ошибка при авторизации'

      if (typeof error === 'string' && error.includes('Отправить код можно через')) {
        router.push('/verification')
      }
    }
  }
</script>
