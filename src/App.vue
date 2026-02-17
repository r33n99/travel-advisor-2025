<template>
  <div
    class="container flex flex-col min-h-screen"
    :class="{ 'px-[1.25rem] pt-[1.75rem] pb-[1.25rem] m-auto': !route.meta.noPadding }"
  >
    <Header v-if="shouldShowHeader" />
    <div class="flex-1">
      <router-view v-slot="{ Component, route }">
        <TrustyTransition name="fade" mode="out-in">
          <component :is="Component" :key="route.fullPath" />
        </TrustyTransition>
      </router-view>
    </div>
    <Footer v-if="shouldShowFooter" />
  </div>
  <trusty-map-modal
    v-if="showMapSelector"
    :coordinates="mapCoords"
    @close="showMapSelector = false"
  />
</template>

<script setup>
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import Header from '@/components/layouts/Header.vue'
  import Footer from '@/components/layouts/Footer.vue'
  import TrustyTransition from '@/components/ui/TrustyTransition.vue'
  import { useAuthStore } from './stores/authStore'
  import TrustyMapModal from '@/components/ui/TrustyMapModal.vue'

  const route = useRoute()
  const authStore = useAuthStore()

  window.$openMapSelector = (coords) => {
    mapCoords.value = coords
    showMapSelector.value = true
  }
  
  const showMapSelector = ref(false)
  const mapCoords = ref([])

  const shouldShowHeader = computed(() => {
    return route.path !== '/welcome' && !route.meta.noHeaderFooter
  })

  const shouldShowFooter = computed(() => {
    return route.path !== '/welcome' && !route.meta.noHeaderFooter
  })

  const updateThemeColor = (path) => {
    let themeColor = '#ffffff'

    if (path === '/home') {
      themeColor = '#057BBF'
    } else if (path === '/welcome') {
      themeColor = '#057BBF'

      setTimeout(() => {
        updateMetaTags('#B3C4D7')
      }, 800)
    }

    updateMetaTags(themeColor)
  }

  const updateMetaTags = (color) => {
    let themeMeta = document.querySelector('meta[name="theme-color"]')
    if (!themeMeta) {
      themeMeta = document.createElement('meta')
      themeMeta.name = 'theme-color'
      document.head.appendChild(themeMeta)
    }
    themeMeta.content = color

    let appleMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
    if (!appleMeta) {
      appleMeta = document.createElement('meta')
      appleMeta.name = 'apple-mobile-web-app-status-bar-style'
      document.head.appendChild(appleMeta)
    }
    appleMeta.content = color
  }

  watch(
    () => route.path,
    (newPath) => {
      if (newPath !== '/welcome') {
      }
      updateThemeColor(newPath)
    },
    { immediate: true }
  )

  watch(
    () => route.fullPath,
    () => {
      window.scrollTo(0, 0)
    }
  )

  onMounted(async () => {
    if (authStore.token) {
      try {
        await authStore.fetchUser()
      } catch (error) {
        console.error('Ошибка при загрузке пользователя:', error)
      }
    }
  })
</script>