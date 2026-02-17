<template>
  <div
    class="absolute h-screen inset-0 z-10 px-[1.25rem] pt-[1.75rem] bg-[#FFFFFF] pb-5 overflow-y-auto"
  >
    <div class="mb-[10px] flex justify-between items-center">
      <logo-icon class="cursor-pointer" @click="router.push('/home')" />
      <div class="inline-flex items-center space-x-3">
        <trusty-button @click="handleAuthButtonClick" class="text-12">
          {{ isAuthenticated ? 'Личный кабинет' : 'Войти' }}
        </trusty-button>
        <menu-icon class="cursor-pointer stroke-secondary" @click="mainStore.setPopup(true)" />
      </div>
    </div>
    <div class="flex items-center gap-3 animate-fade-in">
      <div
        @click="router.back()"
        class="flex items-center justify-center w-[30px] h-[30px] rounded-full bg-[#0068B2] backdrop-blur-md cursor-pointer"
      >
        <arrow-left-icon :width="19.5" :height="19.5" />
      </div>
      <span class="text-[#0068B2] text-12 font-medium">Назад</span>
    </div>
    <div class="mt-[10%]">
      <h2 class="text-[#002B77] text-[24px] font-bold font-['Geometria']">
        Участвуй в квесте и выигрывай призы!
      </h2>
      <p class="text-[#797687] text-[16px] font-bold font-['Geometria'] mt-[5%]">
        Пройди увлекательный квест по выставочной площадке, где каждая остановка — это новое
        знакомство c регионами, их традициями и крутыми предложениями. Исследуй стенды, общайся c
        экспертами и получай шанс выиграть классные призы — от стильных сувениров до незабываемых
        путешествий!
      </p>
      <p class="text-[#002B77] text-[16px] font-bold font-['Geometria'] mt-[3%]">
        Для старта квеста необходимо написать "Начать"
      </p>
    </div>
    <div class="flex flex-col gap-4 mt-[25px]">
      <div
        :class="[
          'w-full bg-white rounded-[32px] p-5 flex justify-between items-center border border-[#0068B2] transition-all duration-300',
          isAgreed
            ? 'cursor-pointer hover:bg-[rgba(0,94,148,0.05)]'
            : 'opacity-70 cursor-not-allowed'
        ]"
        @click="handleVKClick"
      >
        <div class="flex items-center gap-3">
          <span class="text-[#002B77] text-20 font-medium">Пройти в</span>
          <VKIcon />
        </div>
        <div
          :class="[
            'p-2 rounded-full backdrop-blur-[4px] transition-all duration-300',
            isAgreed ? 'bg-[rgba(0,94,148,0.49)]' : 'bg-[rgba(0,94,148,0.2)]'
          ]"
        >
          <arrow-right-icon />
        </div>
      </div>

      <div
        :class="[
          'w-full bg-white rounded-[32px] p-5 flex justify-between items-center border border-[#0068B2] transition-all duration-300',
          isAgreed
            ? 'cursor-pointer hover:bg-[rgba(0,94,148,0.05)]'
            : 'opacity-70 cursor-not-allowed'
        ]"
        @click="handleTelegramClick"
      >
        <div class="flex items-center gap-3">
          <span class="text-[#002B77] text-20 font-medium">Пройти в</span>
          <TelegramIcon />
        </div>
        <div
          :class="[
            'p-2 rounded-full backdrop-blur-[4px] transition-all duration-300',
            isAgreed ? 'bg-[rgba(0,94,148,0.49)]' : 'bg-[rgba(0,94,148,0.2)]'
          ]"
        >
          <arrow-right-icon />
        </div>
      </div>

      <div
        v-if="showWarning"
        class="mt-2 mb-2 py-2 px-3 bg-[rgba(255,0,0,0.1)] border border-[#FF0000] rounded-xl text-center animate-pulse"
      >
        <p class="text-[#FF0000] text-[14px] font-medium">
          Для продолжения необходимо согласиться с правилами участия
        </p>
      </div>

      <div class="mt-2 flex items-start gap-2">
        <div class="relative">
          <input
            type="checkbox"
            id="agreement"
            v-model="isAgreed"
            class="w-5 h-5 mt-1 appearance-none border-2 border-[#0068B2] rounded transition-all duration-300 checked:bg-[#0068B2] relative cursor-pointer"
          />
          <span
            v-if="isAgreed"
            class="absolute left-1/2 top-[45%] w-[10px] h-[6px] border-l-2 border-b-2 border-white transform -translate-x-1/2 -translate-y-1/2 rotate-[-45deg] pointer-events-none"
          ></span>
        </div>
        <label for="agreement" class="text-[#797687] text-[12px] cursor-pointer">
          *Я ознакомлен(а) и согласен(на) с
          <a
            href="https://docs.google.com/document/d/1qsirjtJInSudsTTI9C1gwkFPDFMly_7H/edit?usp=drive_link&ouid=104069647377839386389&rtpof=true&sd=true"
            target="_blank"
            class="underline text-[#0068B2]"
            >правилами</a
          >
          участия в квесте и проведения розыгрыша
        </label>
      </div>
    </div>
  </div>
  <trusty-popup v-if="popup" />
</template>

<script setup>
  import { useRouter } from 'vue-router'
  import { ref, computed, nextTick, watch } from 'vue'
  import ArrowRightIcon from '@/components/icons/ArrowRightIcon.vue'
  import ArrowLeftIcon from '@/components/icons/ArrowLeftIcon.vue'
  import TelegramIcon from '@/components/icons/TelegramIcon.vue'
  import VKIcon from '@/components/icons/VKIcon.vue'
  import LogoIcon from '@/components/icons/LogoIcon.vue'
  import MenuIcon from '@/components/icons/MenuIcon.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyPopup from '@/components/ui/TrustyPopup.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import { storeToRefs } from 'pinia'

  const router = useRouter()
  const isAgreed = ref(false)
  const showWarning = ref(false)
  const agreementRef = ref(null)
  const mainStore = useMainStore()
  const authStore = useAuthStore()
  const { popup } = storeToRefs(mainStore)
  const isAuthenticated = computed(() => authStore.isAuthenticated)

  watch(isAgreed, (newValue) => {
    if (newValue === true) {
      showWarning.value = false
    }
  })

  const scrollToAgreement = () => {
    showWarning.value = true
    nextTick(() => {
      const checkboxElement = document.getElementById('agreement')
      if (checkboxElement) {
        checkboxElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
        checkboxElement.parentElement.classList.add('animate-bounce')
        setTimeout(() => {
          checkboxElement.parentElement.classList.remove('animate-bounce')
        }, 1000)
      }
    })
  }

  const openVKLink = () => {
    window.open('https://vk.me/forum.puteshestvui', '_blank')
  }

  const openTelegramLink = () => {
    window.open('https://t.me/forum_puteshestvui_bot', '_blank')
  }

  const handleVKClick = () => {
    if (isAgreed.value) {
      openVKLink()
      showWarning.value = false
    } else {
      scrollToAgreement()
    }
  }

  const handleTelegramClick = () => {
    if (isAgreed.value) {
      openTelegramLink()
      showWarning.value = false
    } else {
      scrollToAgreement()
    }
  }

  const handleAuthButtonClick = () => {
    if (isAuthenticated.value) {
      router.push('/profile')
    } else {
      router.push('/authorization')
    }
  }
</script>
