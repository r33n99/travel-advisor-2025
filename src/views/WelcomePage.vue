<template>
  <div class="welcome-container">
    <div class="welcome-background-wrapper">
      <img
        src="../assets/images/welcome_background.webp"
        alt="bg"
        class="welcome-background-image"
        @load="backgroundLoaded = true"
      />
    </div>
    <div class="absolute top-0 left-0 w-full h-full z-[1] pointer-events-none"></div>

    <!-- Прелоадер -->
    <Transition name="fade-smooth">
      <div
        v-if="isLoading"
        class="fixed inset-0 bg-[#057BBF] bg-opacity-95 z-50 flex items-center justify-center"
      >
        <div class="flex flex-col items-center gap-6">
          <div class="welcome-loader-container">
            <img :src="logo" alt="logo" class="w-[60%] md:w-[80%] mx-auto welcome-logo-animation" />
            <div class="welcome-loader-circle">
              <div class="welcome-loader-dot"></div>
              <div class="welcome-loader-dot"></div>
              <div class="welcome-loader-dot"></div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Мобильная версия -->
    <div class="relative z-10 flex flex-col h-full py-5 md:hidden">
      <div class="pl-5 pr-[3.75rem]">
        <img :src="logo" alt="logo" class="w-[50%]" width="296" height="111" />
      </div>

      <div class="flex-grow flex flex-col justify-center">
        <div class="relative">
          <img :src="heart_line" alt="heart_line" class="w-full h-[80%]" />
          <img :src="frog" alt="frog" class="absolute bottom-[-15px] left-1" />
        </div>
      </div>

      <div class="flex flex-col mt-auto">
        <div class="px-5">
          <span class="text-white font-bold welcome-title-mobile">Привет, турист!</span>
        </div>

        <div class="p-5">
          <span class="text-white font-medium welcome-text-mobile">
            Хочешь путешествовать больше и узнавать о выгодных турах и незабываемых локациях?<br />
            Тогда скорее начинай путешествие!
          </span>
        </div>
        <div class="px-5 w-full">
          <trusty-button
            @click="navigateToHome"
            class="w-full welcome-button-mobile !bg-white !text-main"
            :loading="isLoading"
          >
            Начать путешествие
          </trusty-button>
        </div>
      </div>
    </div>

    <!-- Десктопная версия -->
    <div class="relative z-10 hidden md:flex h-full">
      <div class="container mx-auto flex flex-col h-full py-6 px-8">
        <div class="flex justify-between items-start">
          <img :src="logo" alt="logo" class="w-auto h-auto" width="296" height="111" />
        </div>

        <div class="flex flex-grow items-center justify-center">
          <div class="w-full max-w-6xl mx-auto">
            <div class="flex flex-col justify-center">
              <h1 class="text-white font-bold mb-6 leading-tight welcome-title-desktop">
                Привет, турист!
              </h1>
              <p class="text-white font-medium mb-8 max-w-xl leading-relaxed welcome-text-desktop">
                Хочешь путешествовать больше и узнавать о выгодных турах и незабываемых локациях?
                <br />
                Тогда скорее начинай путешествие!
              </p>
              <div class="w-full max-w-xl">
                <trusty-button
                  @click="navigateToHome"
                  class="w-full welcome-button-desktop !bg-white !text-main"
                  :loading="isLoading"
                >
                  Начать путешествие
                </trusty-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import logo from '@/assets/images/logo.svg'
  import heart_line from '@/assets/images/heart_line.svg?url'
  import frog from '@/assets/images/hello_frog.webp'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import { useRouter } from 'vue-router'
  import { onMounted, onUnmounted, ref, provide } from 'vue'

  const router = useRouter()
  const isLoading = ref(true)
  const backgroundLoaded = ref(false)

  // Создаем ключ контекста для состояния загрузки
  const loaderKey = Symbol('welcomeLoader')

  // Предоставляем доступ к состоянию загрузки через контекст
  provide(loaderKey, {
    isLoading,
    setLoading: (value) => {
      isLoading.value = value
    }
  })

  const navigateToHome = () => {
    isLoading.value = true
    // Используем setTimeout для избежания проблем с блокировкой навигации
    setTimeout(() => {
      // Отмечаем, что пользователь уже посетил сайт
      localStorage.setItem('hasVisitedBefore', 'true')

      router
        .push('/home')
        .catch((err) => {
          console.error('Ошибка навигации:', err)
        })
        .finally(() => {
          isLoading.value = false
        })
    }, 50)
  }

  onMounted(() => {
    // Короткая задержка для инициализации анимаций
    const FAKE_LOAD_TIME = 800

    // Проверяем, загрузился ли фон
    const onPageReady = () => {
      // Отмечаем, что пользователь уже посетил сайт
      localStorage.setItem('hasVisitedBefore', 'true')
      isLoading.value = false
    }

    // Всегда показываем лоадер минимальное время для UX
    setTimeout(() => {
      // Если фон уже загрузился к этому моменту
      if (backgroundLoaded.value) {
        onPageReady()
      } else {
        // Иначе, ждем события load
        const img = document.querySelector('.welcome-background-image')
        if (img) {
          img.addEventListener('load', onPageReady, { once: true })
        } else {
          // Если изображение не найдено, не блокируем пользователя
          onPageReady()
        }
      }
    }, FAKE_LOAD_TIME)
  })
</script>

<style scoped>
  /* Основной контейнер */
  .welcome-container {
    /* position: relative; */
    height: 100vh;
    height: 100dvh;
    width: 100%;
    position: relative;
    overflow: hidden;
  }

  /* Адаптивный контейнер для фонового изображения */
  .welcome-background-wrapper {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    overflow: hidden;
  }

  /* Стили для фонового изображения */
  .welcome-background-image {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    pointer-events: none;

    /* Поддержка для ретина-дисплеев */
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;

    /* Плавная загрузка */
    transition: opacity 0.3s ease;
  }

  /* Адаптация для различных соотношений сторон */
  @media (min-aspect-ratio: 16/9) {
    .welcome-background-image {
      object-position: center 20%;
      width: 100%;
      height: auto;
      min-height: 100%;
    }
  }

  @media (max-aspect-ratio: 9/16) {
    .welcome-background-image {
      object-position: 60% center;
      height: 100%;
      width: auto;
      min-width: 100%;
    }
  }

  /* Для планшетов в портретной ориентации */
  @media (min-width: 768px) and (max-width: 1024px) and (orientation: portrait) {
    .welcome-background-image {
      object-position: 40% center;
    }
  }

  /* Для очень высоких экранов */
  @media (max-aspect-ratio: 3/4) and (min-height: 1000px) {
    .welcome-background-image {
      object-position: center 30%;
    }
  }

  /* Адаптивные стили для мобильной версии */
  .welcome-title-mobile {
    font-size: clamp(1.75rem, 6vh, 2.563rem);
    line-height: 1.2;
  }

  .welcome-text-mobile {
    font-size: clamp(0.875rem, 2.5vh, 1rem);
    line-height: 1.4;
  }

  .welcome-button-mobile {
    font-size: clamp(1rem, 3vh, 1.25rem) !important;
    padding: clamp(0.75rem, 2vh, 1rem) clamp(2rem, 4vw, 4rem) !important;
  }

  /* Адаптивные стили для десктопной версии */
  .welcome-title-desktop {
    font-size: clamp(2.5rem, 5vh, 4rem);
  }

  .welcome-text-desktop {
    font-size: clamp(1rem, 2.5vh, 1.5rem);
  }

  .welcome-button-desktop {
    font-size: clamp(1rem, 2vh, 1.25rem) !important;
    padding: clamp(0.75rem, 1.5vh, 1.25rem) clamp(1rem, 4vw, 5rem) !important;
  }

  /* Дополнительные медиа-запросы для экстремальных высот экрана */
  @media (max-height: 600px) {
    .welcome-title-mobile {
      font-size: 1.5rem;
    }

    .welcome-text-mobile {
      font-size: 0.8rem;
    }

    .welcome-button-mobile {
      font-size: 0.9rem !important;
      padding: 0.5rem 2rem !important;
    }
  }

  @media (min-height: 1000px) {
    .welcome-title-desktop {
      font-size: 4rem;
    }

    .welcome-text-desktop {
      font-size: 1.5rem;
    }
  }

  /* Стили для прелоадера */
  .welcome-loader-container {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .welcome-loader-circle {
    display: flex;
    justify-content: center;
    margin-top: 24px;
  }

  .welcome-loader-dot {
    width: 12px;
    height: 12px;
    margin: 0 6px;
    border-radius: 50%;
    background-color: white;
    opacity: 0.7;
  }

  .welcome-loader-dot:nth-child(1) {
    animation: pulse-dot 1.5s ease-in-out infinite;
  }

  .welcome-loader-dot:nth-child(2) {
    animation: pulse-dot 1.5s ease-in-out 0.3s infinite;
  }

  .welcome-loader-dot:nth-child(3) {
    animation: pulse-dot 1.5s ease-in-out 0.6s infinite;
  }

  .welcome-logo-animation {
    animation: float 3s infinite ease-in-out;
    filter: drop-shadow(0 0 8px rgba(255, 255, 255, 0.5));
  }

  /* Анимации */
  @keyframes pulse-dot {
    0%,
    100% {
      transform: scale(0.8);
      opacity: 0.5;
    }

    50% {
      transform: scale(1.2);
      opacity: 1;
    }
  }

  @keyframes float {
    0% {
      transform: translateY(0) scale(0.98);
    }

    50% {
      transform: translateY(-10px) scale(1);
    }

    100% {
      transform: translateY(0) scale(0.98);
    }
  }

  /* Анимация появления/исчезновения */
  .fade-smooth-enter-active {
    transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .fade-smooth-leave-active {
    transition: opacity 1s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .fade-smooth-enter-from,
  .fade-smooth-leave-to {
    opacity: 0;
  }

  /* Safari fix для iOS */
  @supports (-webkit-touch-callout: none) {
    .welcome-container {
      height: -webkit-fill-available;
    }
  }
</style>
