<template>
  <div ref="captchaContainer"></div>
</template>

<script setup>
  import { onMounted, onUnmounted, ref } from 'vue'

  const captchaContainer = ref(null)
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
  const emit = defineEmits(['update:token'])
  let widgetId = null

  // Функция для рендеринга Turnstile
  const renderCaptcha = () => {
    if (!window.turnstile || !captchaContainer.value) return

    widgetId = window.turnstile.render(captchaContainer.value, {
      sitekey: siteKey,
      callback: (token) => emit('update:token', token),
      'expired-callback': () => emit('update:token', null),
      theme: 'light'
    })
  }

  // Загрузка Turnstile с проверкой
  onMounted(() => {
    if (window.turnstile) {
      renderCaptcha()
    } else {
      // Если скрипт ещё не загружен, ждём
      const interval = setInterval(() => {
        if (window.turnstile) {
          clearInterval(interval)
          renderCaptcha()
        }
      }, 100)
    }
  })

  // Удаление виджета при размонтировании
  onUnmounted(() => {
    if (widgetId && window.turnstile) {
      window.turnstile.remove(widgetId)
    }
  })
</script>
