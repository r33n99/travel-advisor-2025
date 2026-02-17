<template>
  <div
    class="absolute h-screen inset-0 z-10 px-[1.25rem] pt-[1.75rem] bg-[#057BBF] pb-5 overflow-y-auto"
  >
    <div class="flex flex-row justify-between items-center animate-fade-in">
      <logo-icon-light class="cursor-pointer" @click="router.push('/home')" />
      <div class="inline-flex items-center space-x-3">
        <trusty-button @click="handleAuthButtonClick" class="text-12 !bg-white !text-main">
          {{ isAuthenticated ? 'Личный кабинет' : 'Войти' }}
        </trusty-button>
      </div>
    </div>
    <div class="flex flex-col gap-y-4 mt-11">
      <TrustyAnimate
        v-for="(item, index) in navItems"
        :key="index"
        animation="animate-fade-in"
        class="w-full"
        :delay="index * 100"
      >
        <button
          @click="item.items?.length ? toggleDropdown(index) : goTo(item.route)"
          class="w-full button-hover rounded-[32px] bg-white p-5 flex flex-row justify-between items-center cursor-pointer"
          :disabled="isNavigating && activeRoute === item.route"
          :class="{ 'btn-active': isNavigating && activeRoute === item.route }"
        >
          <div class="flex flex-col w-full">
            <p class="text-20 text-main flex justify-between items-center">
              {{ item.name }}
              <arrow-select-icon
                class="transition-transform duration-300"
                v-if="item?.items?.length"
                :class="{ 'rotate-180': dropdownData[index] }"
              />
            </p>
            <TrustyTransition name="slide-up">
              <div v-if="dropdownData[index]" class="mt-3">
                <div
                  @click.stop="goTo(subItem.route)"
                  v-for="(subItem, subIndex) in item.items"
                  :key="subIndex"
                  class="flex flex-row items-center justify-between py-3 border-t border-[#0068B217] w-full text-main text-20 transition-colors hover:bg-main-light-1"
                  :class="{ 'btn-active': isNavigating && activeRoute === subItem.route }"
                  :disabled="isNavigating && activeRoute === subItem.route"
                >
                  <div class="flex flex-row items-center gap-x-3">
                    {{ subItem.name }}
                    <component class="w-[26px]" :is="subItem.icon" />
                  </div>
                  <div
                    class="bg-main-light-4 p-2 rounded-full transition-all duration-300 hover:scale-110 relative icon-container"
                  >
                    <transition name="fade" mode="out-in">
                      <arrow-right-icon
                        v-if="!(isNavigating && activeRoute === subItem.route)"
                        key="arrow"
                      />
                      <trusty-loader v-else size="20" color="text-main" key="loader" />
                    </transition>
                  </div>
                </div>
              </div>
            </TrustyTransition>
          </div>
          <div
            v-if="!item?.items?.length"
            class="bg-main-light-4 p-2 rounded-full transition-all duration-300 hover:scale-110 relative icon-container"
          >
            <transition name="fade" mode="out-in">
              <arrow-right-icon v-if="!(isNavigating && activeRoute === item.route)" key="arrow" />
              <trusty-loader v-else size="20" color="text-main" key="loader" />
            </transition>
          </div>
          <div class="flex items-center h-full" v-else></div>
        </button>
      </TrustyAnimate>
    </div>
    <TrustyAnimate animation="slide-in-bottom" :delay="800" class="w-full">
      <p class="text-white text-end mt-6">
        разработано в
        <a
          href="https://getupper.ru/?from=travelbag_rustravelforum_com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="text-white underline">getupper</span>
        </a>
        >
      </p>
    </TrustyAnimate>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyTransition from '@/components/ui/TrustyTransition.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import LogoIconLight from '@/components/icons/LogoIconLight.vue'
  import ArrowRightIcon from '@/components/icons/ArrowRightIcon.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import { storeToRefs } from 'pinia'
  import { computed, ref, onMounted, nextTick } from 'vue'
  import TelegramIcon from '@/components/icons/TelegramIcon.vue'
  import VKIcon from '@/components/icons/VKIcon.vue'
  import { useRouter } from 'vue-router'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'
  import { useAnimation } from '@/composables/useAnimation.js'
  import TrustyAnimate from '@/components/ui/TrustyAnimate.vue'

  const mainStore = useMainStore()
  const authStore = useAuthStore()

  const { popup } = storeToRefs(mainStore)
  const isAuthenticated = computed(() => authStore.isAuthenticated)
  const router = useRouter()
  const navItems = [
    {
      name: 'Карта фестиваля',
      route: '/map'
    },
    {
      name: 'Программа фестиваля',
      route: '/program'
    },
    {
      name: 'Каталог скидок',
      route: '/catalog-discounts'
    },
    {
      name: 'Каталог участников',
      route: '/catalog-participants'
    },
    {
      name: 'Квест фестиваля',
      route: '/quests'
    },
    {
      name: 'Мой маршрут',
      route: '/my-route'
    },
    {
      name: 'FAQ',
      route: '/faq'
    }
  ]
  const dropdownData = ref([])
  const isNavigating = ref(false)
  const activeRoute = ref(null)

  // Используем composable для анимаций с автоматическим запуском
  const { isVisible } = useAnimation({ autoStart: true })

  onMounted(() => {
    // Предварительно инициализируем массив для выпадающих меню
    dropdownData.value = new Array(navItems.length).fill(false)
  })

  const toggleDropdown = (index) => {
    nextTick(() => {
      dropdownData.value[index] = !dropdownData.value[index]
    })
  }

  const goTo = (route) => {
    // Быстрая проверка, чтобы избежать ненужных операций
    if (isNavigating.value || router.currentRoute.value.path === route) return

    // Плавный переход в состояние загрузки
    nextTick(() => {
      isNavigating.value = true
      activeRoute.value = route

      // Если переход на маршрут требует авторизации
      if (!isAuthenticated.value && route === '/my-route') {
        // Добавляем небольшую задержку для анимации
        setTimeout(() => {
          mainStore.setPopup(false)
          router.push('/authorization')
          setTimeout(() => {
            isNavigating.value = false
            activeRoute.value = null
          }, 150)
        }, 50)
        return
      }

      // Добавляем небольшую задержку для анимации
      setTimeout(() => {
        // Установить состояние popup перед переходом
        mainStore.setPopup(false)

        // Выполнить переход
        router.push(route).finally(() => {
          setTimeout(() => {
            isNavigating.value = false
            activeRoute.value = null
          }, 150)
        })
      }, 50)
    })
  }

  const handleAuthButtonClick = () => {
    if (isNavigating.value) return

    nextTick(() => {
      isNavigating.value = true
      const route = isAuthenticated.value ? '/profile' : '/authorization'
      activeRoute.value = route

      // Добавляем небольшую задержку для анимации
      setTimeout(() => {
        router.push(route).finally(() => {
          setTimeout(() => {
            isNavigating.value = false
            activeRoute.value = null
          }, 150)
        })
      }, 50)
    })
  }
</script>

<style>
  .button-hover {
    transition:
      transform 0.2s,
      box-shadow 0.2s,
      background-color 0.3s;
    will-change: transform;
  }

  .button-hover:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 8px rgba(0, 104, 178, 0.2);
  }

  button:disabled {
    opacity: 0.95;
    cursor: default;
  }

  .btn-active {
    background-color: #f5f9fd;
  }

  .icon-container {
    width: 36px;
    height: 36px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  /* Анимация перехода между стрелкой и лоудером */
  .fade-enter-active,
  .fade-leave-active {
    transition:
      opacity 0.3s ease,
      transform 0.3s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
    transform: scale(0.8);
  }

  /* Анимация нажатия */
  button:active:not(:disabled) {
    transform: scale(0.98);
    transition: transform 0.1s;
  }
</style>
