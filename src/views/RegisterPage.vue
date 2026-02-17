<template>
  <div class="mt-12">
    <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3">
      Паспорт путешественника
    </h1>
    <p class="text-grey text-[1rem] font-medium leading-[100%] tracking-[0]">
      Авторизуйтесь, чтобы сохранять понравившиеся активности в избранное и получать персональные
      скидки от наших партнёров.
    </p>
  </div>
  <div class="mt-10">
    <span class="text-main text-[1rem] leading-[100%] tracking-[0]"> Ваше имя </span>
    <trusty-field
      v-model="name"
      class="mt-3"
      placeholder="Имя"
      ref="nameField"
      :hasError="nameHasError"
    />
    <span class="text-main text-[1rem] leading-[100%] tracking-[0] mt-[1.813rem] block">
      Электронная почта
    </span>
    <div class="flex flex-col gap-1 w-full my-3">
      <trusty-field
        v-model="contactValue"
        placeholder="Введите почту"
        type="email"
        ref="contactField"
        @error="contactError = $event"
      />
      <p v-if="contactError" class="text-[#B91736] text-xs mt-1">
        {{ contactErrorMessage }}
      </p>
    </div>

    <div v-if="loading" class="mt-3 flex justify-center">
      <trusty-loader size="sm" />
    </div>

    <div v-if="errorMessage" class="text-[#B91736] text-sm mb-2 p-2 bg-red-50 rounded">
      {{ errorMessage }}
    </div>
    <trusty-checkbox
      v-model="consentGranted"
      variant="outlined"
      label="Согласие на обработку персональных данных"
    />
    <div class="flex justify-end my-3">
      <img :src="Frog" alt="Изображение лягушки" />
    </div>
    <div class="text-center mb-3">
      <button @click="goToLogin" class="text-sm text-main underline cursor-pointer">
        У меня уже есть аккаунт
      </button>
    </div>
    <trusty-button
      :disabled="!isFormValid || loading"
      class="!text-[15px] !py-6 !px-[3.188rem] mb-[0.675rem] mt-5 w-full"
      @click="submitRegistration"
      :loading="loading"
    >
      Зарегистрироваться
    </trusty-button>
  </div>
</template>

<script setup>
  import TrustyField from '@/components/ui/TrustyField.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyCheckbox from '@/components/ui/TrustyCheckbox.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import Frog from '@/assets/images/hello_frog.webp'
  import { ref, computed, onMounted, nextTick } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/authStore'

  const router = useRouter()
  const authStore = useAuthStore()

  const nameField = ref(null)
  const contactField = ref(null)

  onMounted(() => {
    if (authStore.isAuthenticated) {
      router.push('/profile')
    }
  })

  const name = ref('')
  const contactValue = ref('')
  const consentGranted = ref(false)
  const errorMessage = ref('')
  const contactError = ref('')

  const loading = computed(() => authStore.loading)

  const nameHasError = ref(false)
  const consentError = ref(false)

  const contactErrorMessage = computed(() => {
    if (!contactValue.value.trim()) return 'Пожалуйста, введите email'
    return 'Пожалуйста, введите корректный email адрес'
  })

  const isFormValid = computed(() => {
    nameHasError.value = !name.value.trim()
    consentError.value = !consentGranted.value

    if (!name.value.trim() || !consentGranted.value) return false
    return contactError.value === ''
  })

  const goToLogin = () => {
    router.push('/authorization')
  }

  const getRegistrationData = () => {
    return {
      name: name.value,
      email: contactValue.value,
      type: 'email'
    }
  }

  const submitRegistration = async () => {
    if (!isFormValid.value) return
    errorMessage.value = ''

    try {
      const userData = getRegistrationData()

      authStore.setRegisterData({
        ...userData,
        consentGranted: consentGranted.value,
        is_registration: true
      })

      await authStore.register()

      router.push('/verification')
    } catch (error) {
      errorMessage.value = error.message || 'Произошла ошибка при регистрации'
      setTimeout(() => {
        errorMessage.value = ''
      }, 5000)
      if (typeof error === 'string' && error.includes('Отправить код можно через')) {
        router.push('/verification')
      }
    }
  }
</script>
