<template>
  <div class="mt-12">
    <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3">
      Код подтверждения
    </h1>
    <p class="text-grey text-[1rem] font-medium leading-[100%] tracking-[0]">
      Мы отправили код подтверждения на
      <span class="font-semibold">{{ contactInfo }}</span>
    </p>
  </div>
  <div class="mt-10">
    <span class="text-main text-[1rem] leading-[100%] tracking-[0]">Введите код</span>
    <trusty-field v-model="verificationCode" class="mt-3" type="text" placeholder="Код из почты" />
    <div v-if="loading" class="mt-3">
      <trusty-loader size="sm" />
    </div>
    <div v-if="errorMessage" class="text-red-500 text-sm my-2">
      {{ errorMessage }}
    </div>
    <div class="mt-4 text-center">
      <p class="text-grey text-sm">Не получили код?</p>
      <p class="text-grey text-sm mt-1">
        Письмо могло попасть в папку "Спам". Проверьте, пожалуйста
      </p>
      <button
        @click="resendCode"
        class="text-main text-sm font-medium mt-2"
        :disabled="resendDisabled || loading"
      >
        {{ resendDisabled ? `Отправить повторно через ${resendTimer}c` : 'Отправить повторно' }}
      </button>
    </div>
    <div class="flex justify-end my-3">
      <img :src="Frog" alt="" />
    </div>
    <trusty-button
      :disabled="!verificationCode.trim() || loading"
      class="!text-[15px] !py-6 !px-[3.188rem] mb-[0.675rem] mt-5 w-full"
      @click="submitVerificationCode"
    >
      Подтвердить
    </trusty-button>
  </div>
</template>

<script setup>
  import TrustyField from '@/components/ui/TrustyField.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import Frog from '@/assets/images/hello_frog.webp'
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/authStore'

  const router = useRouter()
  const authStore = useAuthStore()

  const verificationCode = ref('')
  const errorMessage = ref('')
  const resendDisabled = ref(false)
  const resendTimer = ref(120)
  let timerInterval = null
  const loading = computed(() => authStore.loading)

  const isRegistration = computed(() => !!authStore.registerData.is_registration)

  const contactInfo = computed(() => {
    return authStore.registerData.email
  })

  onMounted(() => {
    if (!authStore.registerData.email) {
      router.push('/authorization')
      return
    }

    startResendTimer()
  })

  onBeforeUnmount(() => {
    if (timerInterval) {
      clearInterval(timerInterval)
    }
  })

  const startResendTimer = () => {
    resendDisabled.value = true
    resendTimer.value = 120

    if (timerInterval) {
      clearInterval(timerInterval)
    }

    timerInterval = setInterval(() => {
      resendTimer.value--
      if (resendTimer.value <= 0) {
        resendDisabled.value = false
        clearInterval(timerInterval)
      }
    }, 1000)
  }

  const goBack = () => {
    if (isRegistration.value) {
      router.push('/register')
    } else {
      router.push('/authorization')
    }
  }

  const resendCode = async () => {
    if (resendDisabled.value) return

    errorMessage.value = ''

    try {
      const data = {
        email: authStore.registerData.email
      }

      await authStore.sendCode(data)
      startResendTimer()
    } catch (error) {
      errorMessage.value = error
      if (error.includes('Отправить код можно через')) {
        const remainingTime = parseInt(error.match(/\d+/)[0])
        if (remainingTime > 0) {
          resendDisabled.value = true
          resendTimer.value = remainingTime

          if (timerInterval) {
            clearInterval(timerInterval)
          }

          timerInterval = setInterval(() => {
            resendTimer.value--
            if (resendTimer.value <= 0) {
              resendDisabled.value = false
              clearInterval(timerInterval)
            }
          }, 1000)
        }
      }
    }
  }

  const submitVerificationCode = async () => {
    errorMessage.value = ''

    if (!verificationCode.value.trim()) {
      errorMessage.value = 'Введите код подтверждения'
      return
    }

    try {
      const loginData = {
        verification_code: verificationCode.value,
        email: authStore.registerData.email
      }

      await authStore.login(loginData)
      router.push('/home')
    } catch (error) {
      errorMessage.value = error
    }
  }
</script>
