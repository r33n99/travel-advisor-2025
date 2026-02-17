<template>
  <Transition name="slide-up">
    <div
      v-if="popup"
      class="fixed inset-0 z-10 px-[1.25rem] pt-[1.75rem] bg-[#057BBF] pb-5 overflow-y-auto"
    >
      <div class="flex flex-row justify-between items-center animate-fade-in">
        <logo-icon-light class="cursor-pointer" @click="router.push('/home')" />
        <div class="inline-flex items-center space-x-3">
          <trusty-button @click="handleAuthButtonClick" class="text-12 !bg-white !text-main">
            {{ isAuthenticated ? 'Личный кабинет' : 'Войти' }}
          </trusty-button>
          <close-icon
            class="cursor-pointer transition-transform hover:rotate-90 duration-300"
            @click="mainStore.setPopup(false)"
          />
        </div>
      </div>
      <div class="flex flex-col gap-y-4 mt-11">
        <TrustyAnimate
          v-for="(item, index) in navItems"
          :key="index"
          animation="slide-in-bottom"
          :delay="index * 100"
          class="w-full"
        >
          <button
            @click="item.items?.length ? toggleDropdown(index) : goTo(item.route)"
            class="w-full button-hover rounded-[32px] bg-white p-5 flex flex-row justify-between items-start cursor-pointer"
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
                  >
                    <div class="flex flex-row items-center gap-x-3">
                      {{ subItem.name }}
                      <component class="w-[26px]" :is="subItem.icon" />
                    </div>
                    <div
                      class="bg-main-light-4 p-2 rounded-full transition-transform duration-300 hover:scale-110"
                    >
                      <arrow-right-icon />
                    </div>
                  </div>
                </div>
              </TrustyTransition>
            </div>
            <div
              v-if="!item?.items?.length"
              class="bg-main-light-4 p-2 rounded-full transition-transform duration-300 hover:scale-110"
            >
              <arrow-right-icon />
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
  </Transition>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import LogoIconLight from '@/components/icons/LogoIconLight.vue'
  import CloseIcon from '@/components/icons/CloseIcon.vue'
  import ArrowRightIcon from '@/components/icons/ArrowRightIcon.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import { storeToRefs } from 'pinia'
  import { useRouter } from 'vue-router'
  import { computed, ref } from 'vue'
  import VKIcon from '@/components/icons/VKIcon.vue'
  import TelegramIcon from '@/components/icons/TelegramIcon.vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'
  import TrustyAnimate from '@/components/ui/TrustyAnimate.vue'
  import TrustyTransition from '@/components/ui/TrustyTransition.vue'

  const router = useRouter()

  const mainStore = useMainStore()
  const authStore = useAuthStore()
  const { popup } = storeToRefs(mainStore)

  const isAuthenticated = computed(() => authStore.isAuthenticated)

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

  const goTo = (route) => {
    mainStore.setPopup(false)
    if (!isAuthenticated.value && route === '/my-route') {
      router.push('/authorization')
      return
    }
    router.push(route)
  }

  const toggleDropdown = (index) => {
    dropdownData.value[index] = !dropdownData.value[index]
  }

  const handleAuthButtonClick = () => {
    if (isAuthenticated.value) {
      goTo('/profile')
    } else {
      goTo('/authorization')
    }
  }
</script>

<style scoped>
  .slide-up-enter-active,
  .slide-up-leave-active {
    transition: all 0.3s ease-out;
  }

  .slide-up-enter-from {
    transform: translateY(20px);
    opacity: 0;
  }

  .slide-up-leave-to {
    transform: translateY(-20px);
    opacity: 0;
  }

  .button-hover {
    transition: all 0.3s;
  }

  .button-hover:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 8px rgba(0, 104, 178, 0.2);
    transition: all 0.3s;
  }
</style>
