<template>
  <trusty-modal
    @close="modal = false"
    v-if="modal"
    button-text="Войти"
    route="/authorization"
    text="Войдите, чтобы добавить в избранное"
  />
  <div v-if="loading" class="flex justify-center py-12">
    <span>Загрузка...</span>
  </div>
  <div v-else-if="error" class="flex justify-center py-12 text-red-500">
    <span>{{ error }}</span>
  </div>
  <div v-else id="discount-content">
    <div class="mt-12 mb-[31px] flex flex-row items-center justify-between w-full">
      <h1 class="text-main leading-[100%] tracking-[0] text-[1.5rem] font-bold">
        {{ promotion.name }}
      </h1>
      <div
        @click="toggleFavoritePromo"
        :class="isFavorite ? 'bg-red-400' : 'bg-[#0068B214]'"
        class="rounded-[100%] cursor-pointer px-4 py-[18px]"
      >
        <heart-icon :class="isFavorite ? 'fill-white' : '!fill-[#0068B21F]'" />
      </div>
    </div>
    <swiper
      :modules="modules"
      :slides-per-view="1.3"
      :space-between="20"
      :pagination="{ clickable: true }"
    >
      <swiper-slide v-for="(photo, index) in promotionPhotos" :key="index">
        <img :src="photo" :alt="`Фото ${index + 1}`" class="slider-image" />
      </swiper-slide>
    </swiper>
    <div class="mt-6 flex flex-col text-[1rem] leading-[100%] tracking-[0]">
      <span class="text-main pb-4">Описание</span>
      <span class="text-gray pb-5">{{ promotion.description }}</span>
      <div
        class="bg-[#0068B21A] rounded-[18px] flex items-center justify-center py-[18px] w-full mb-6"
      >
        <span class="text-[1rem] font-bold text-main">Скидка {{ promotion.discount_amount }}%</span>
      </div>
      <span class="text-main pb-4">Период действия</span>
      <span class="text-gray pb-6">{{ periodText }}</span>
      <span class="text-main pb-4">Диапазон цен</span>
      <span class="text-gray pb-6">{{ promotion.price_range || 'от 500 до 1000 ₽' }}</span>
      <span class="text-main pb-4">Контакты</span>
      <span class="text-gray pb-6">{{ promotion.contacts }}</span>
      <div v-if="promotion.promo_code" class="flex gap-1 justify-center items-center mb-6">
        <span class="text-main font-bold text-[20px]">Промокод:</span>
        <span class="text-blue font-bold text-[20px]">{{ promotion.promo_code }}</span>
      </div>
      <trusty-button
        v-if="promotion.source && promotion.source.link"
        variant="outlined"
        class="!h-[3.938rem] !text-[1.25rem] !py-[1.188rem] w-full mb-6 !border-[#0068B2] !text-[#0068B2]"
        @click="openBookingLink"
      >
        Забронировать со скидкой
      </trusty-button>
      <trusty-button
        variant="primary"
        class="!h-[3.938rem] !text-[1.25rem] !py-[1.188rem] w-full mb-6"
        @click="toggleFavoritePromo"
      >
        {{ isFavorite ? 'Удалить из избранного' : 'Добавить в избранное' }}
      </trusty-button>
      <trusty-button
        @click="printPage"
        variant="primary"
        class="!h-[3.938rem] !text-[1.25rem] !py-[1.188rem] w-full mb-12"
      >
        Сохранить скриншот
      </trusty-button>
    </div>
  </div>
</template>
<script setup>
  import { ref, computed, onMounted, defineAsyncComponent } from 'vue'
  import { useRoute } from 'vue-router'
  import { PromotionsAPI } from '@/api/promotions'
  import HeartIcon from '@/components/icons/HeartIcon.vue'
  import { Swiper, SwiperSlide } from 'swiper/vue'
  import { Pagination } from 'swiper/modules'
  import CartBg from '@/assets/images/Discount_bg.webp'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import TrustyModal from '@/components/ui/TrustyModal.vue'
  import { useAuthStore } from '@/stores/authStore.js'
  import { storeToRefs } from 'pinia'
  import { useUserStore } from '@/stores/userStore.js'
  
  // Ленивая загрузка тяжелых библиотек
  const jsPDF = defineAsyncComponent(() => 
    import('jspdf').then(module => ({ default: module.jsPDF }))
  )
  const html2canvas = defineAsyncComponent(() => 
    import('html2canvas').then(module => ({ default: module.default }))
  )

  import 'swiper/css'
  import 'swiper/css/pagination'

  const authStore = useAuthStore()
  const userStore = useUserStore()
  const { isAuthenticated } = storeToRefs(authStore)

  const route = useRoute()
  const modules = [Pagination]
  const promotion = ref({})
  const loading = ref(true)
  const error = ref(null)
  const isFavorite = ref(false)
  const modal = ref(false)

  // Получение информации о скидке по ID
  const fetchPromotionDetails = async () => {
    try {
      loading.value = true
      error.value = null
      const id = route.params.id
      const response = await PromotionsAPI.getPromotionById(id)
      promotion.value = response.data.data
      isFavorite.value = promotion.value.is_favorite || false
    } catch (err) {
      console.error('Ошибка при получении информации о скидке:', err)
      error.value = 'Не удалось загрузить информацию о скидке'
    } finally {
      loading.value = false
    }
  }

  // Период действия акции в формате дд.мм.гггг–дд.мм.гггг
  const periodText = computed(() => {
    if (promotion.value && promotion.value.period) {
      const { from, to } = promotion.value.period
      const fromDate = new Date(from).toLocaleDateString('ru-RU')
      const toDate = new Date(to).toLocaleDateString('ru-RU')
      return `${fromDate}–${toDate}`
    }
    return '20.04.2025–29.08.2025'
  })

  // Фотографии акции (если их нет, используем стандартное изображение)
  const promotionPhotos = computed(() => {
    if (promotion.value && promotion.value.photos && promotion.value.photos.length > 0) {
      return promotion.value.photos
    }
    return [CartBg, CartBg] // Стандартные изображения, если нет фото
  })

  const isMultiplePhotos = computed(() => promotionPhotos.value.length > 1)

  const toggleFavoritePromo = async () => {
    if (!isAuthenticated.value) {
      modal.value = true
      return
    }

    isFavorite.value = !isFavorite.value

    try {
      if (isFavorite.value) {
        await userStore.fetchFavoritePromotion(promotion.value.id)
      } else {
        await userStore.fetchUnFavoritePromotion(promotion.value.id)
      }
    } catch (err) {
      console.log('Ошибка при обновлении избранного', err)
    }
  }
  // Открытие ссылки для бронирования
  const openBookingLink = () => {
    if (promotion.value && promotion.value.source && promotion.value.source.link) {
      window.open(promotion.value.source.link, '_blank')
    }
  }

  // Печать страницы (временная заглушка)
  const printPage = async () => {
    try {
      // Динамически импортируем библиотеки только когда они нужны
      const [jsPDFModule, html2canvasModule] = await Promise.all([
        import('jspdf').then(m => m.jsPDF),
        import('html2canvas').then(m => m.default)
      ]);

      // Получаем только контент дисконта, а не всю страницу
      const element = document.getElementById('discount-content')

      if (!element) {
        console.error('Элемент не найден')
        return
      }

      // Временно удаляем все стили с oklch
      const originalStyles = []
      const styleSheets = document.styleSheets

      for (let i = 0; i < styleSheets.length; i++) {
        try {
          const rules = styleSheets[i].cssRules || styleSheets[i].rules
          if (!rules) continue

          for (let j = 0; j < rules.length; j++) {
            const rule = rules[j]
            if (rule.style && rule.style.cssText.includes('oklch')) {
              originalStyles.push({
                sheet: styleSheets[i],
                rule: rule,
                index: j
              })
            }
          }
        } catch (e) {
          // Пропускаем ошибки доступа к стилям с других доменов
          continue
        }
      }

      // Используем html2canvas для захвата страницы
      const canvas = await html2canvasModule(element, {
        scale: 2, // Увеличиваем масштаб для лучшего качества
        useCORS: true, // Разрешаем загрузку изображений с других доменов
        logging: false, // Отключаем логи
        windowWidth: 375, // Стандартная ширина мобильного экрана
        backgroundColor: '#ffffff', // Белый фон
        ignoreElements: (element) => {
          // Игнорируем элементы с проблемными стилями, если нужно
          return false
        }
      })

      // Создаем ссылку для скачивания изображения
      const link = document.createElement('a')
      link.download = `${promotion.value.name || 'скидка'}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      console.error('Ошибка при создании скриншота:', err)
    }
  }

  onMounted(fetchPromotionDetails)
</script>
<style>
  .swiper-pagination {
    position: relative;
    margin-top: 28px;
    height: 10px;
  }

  .slider-image {
    width: 100%;
    height: 187px;
    max-height: 187px;
    border-radius: 32px;
    object-fit: cover;
  }
</style>
