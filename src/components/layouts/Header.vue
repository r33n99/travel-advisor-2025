<template>
  <header class="flex justify-between items-center">
    <trusty-back-button />
    <div class="inline-flex items-center space-x-3">
      <trusty-button @click="handleAuthButtonClick" class="text-12">
        {{ isAuthenticated ? 'Личный кабинет' : 'Войти' }}
      </trusty-button>
      <menu-icon class="cursor-pointer stroke-secondary" @click="mainStore.setPopup(true)" />
    </div>
  </header>
  <trusty-popup v-if="popup" />
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import MenuIcon from '@/components/icons/MenuIcon.vue'
  import LogoIcon from '@/components/icons/LogoIcon.vue'
  import TrustyPopup from '@/components/ui/TrustyPopup.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import { storeToRefs } from 'pinia'
  import { computed } from 'vue'
  import TrustyBackButton from '@/components/ui/TrustyBackButton.vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const mainStore = useMainStore()
  const authStore = useAuthStore()
  const { popup } = storeToRefs(mainStore)

  const isAuthenticated = computed(() => authStore.isAuthenticated)

  const handleAuthButtonClick = () => {
    if (isAuthenticated.value) {
      router.push('/profile')
    } else {
      router.push('/authorization')
    }
  }
</script>
<style scoped>
  @keyframes blink {
    0%,
    100% {
      background-color: rgba(0, 104, 178, 0.38);
    }
    50% {
      background-color: #0068b2;
    }
  }

  .blink {
    animation: blink 1s ease-in-out infinite;
  }
</style>
