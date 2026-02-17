<template>
  <div class="rounded-[48px] flex flex-col mb-6 h-full w-full text-white">
    <div class="relative h-[187px] w-full">
      <span
        v-if="isPartner"
        class="absolute top-[13px] left-[13px] text-[0.625rem] font-bold leading-[100%] tracking-[0] bg-white text-main rounded-full py-[0.375rem] px-3"
        >Партнер культурной программы</span
      >
      <img
        :src="cardImage"
        alt="Изображение скидки"
        :class="['h-full rounded-[32px] w-full', isLogoImage ? 'object-contain' : 'object-cover']"
      />
      <img
        v-if="partnerLogo && partnerLogo !== CartBg"
        :src="partnerLogo"
        alt="Логотип партнера"
        class="absolute top-[11px] fill-right left-[15px] w-[47px] h-[47px] rounded-full object-contain overflow-hidden"
      />
      <div @click.stop="toggleFavorite" class="absolute top-0 right-0 p-4">
        <Heart :fill="isFavorite ? 'red' : 'white'" class="fill-right w-5" />
      </div>
    </div>
    <span class="text-main py-4 text-[1rem] leading-[100%] tracking-[0]">{{ promotionName }}</span>
    <div class="flex gap-1 mb-4 items-center">
      <trusty-chip
        :rounded="12"
        :border="1"
        :textSize="10"
        class="!border-main text-main font-bold px-3 py-1"
      >
        <Flag />
        {{ promotionRegion }}
      </trusty-chip>
    </div>
    <span class="text-main text-[1rem] font-bold mb-1 leading-[100%] tracking-[0]">{{
      discountText
    }}</span>
    <span class="text-grey text-[1rem] leading-[100%] mb-4 tracking-[0]">{{ periodText }}</span>
    <div class="flex flex-wrap gap-1 items-center">
      <trusty-chip
        v-for="(type, index) in promotionTypes"
        :key="index"
        :rounded="12"
        :border="1"
        :textSize="10"
        :class="getTypeClass(index)"
      >
        {{ type.name }}
      </trusty-chip>
    </div>
  </div>
</template>

<script setup>
  import { computed, ref, watch } from 'vue'
  import CartBg from '@/assets/images/Discount_bg.webp'
  import LogoImg from '@/assets/images/logo.webp'
  import Heart from '@/components/icons/HeartIcon.vue'
  import TrustyChip from '../ui/TrustyChip.vue'
  import Flag from '../icons/RuFlagIcon.vue'
  import { storeToRefs } from 'pinia'
  import { useAuthStore } from '@/stores/authStore.js'

  const emit = defineEmits('addFavorite', 'removeFavorite')
  const props = defineProps({
    bg: {
      type: String,
      default: 'bg-[#002B77]'
    },
    link: {
      type: String,
      default: '#'
    },
    isFavorite: {
      type: Boolean,
      default: false
    },
    isPartner: {
      type: Boolean,
      default: false
    },
    data: {
      type: Object,
      default: () => ({})
    }
  })
  const authStore = useAuthStore()
  const { isAuthenticated } = storeToRefs(authStore)
  const localIsFavorite = ref(Boolean(props.data.is_favorite))

  watch(
    () => props.data.is_favorite,
    (val) => {
      localIsFavorite.value = Boolean(val)
    }
  )

  // Массив классов для типов туризма
  const typeClasses = [
    '!border-[#ED6A17] text-[#ED6A17]',
    '!border-[#C00C21] text-[#C00C21]',
    '!border-[#9891C6] text-[#9891C6]',
    '!border-[#006838] text-[#006838]',
    '!border-[#5AB8E9] text-[#5AB8E9]'
  ]

  const toggleFavorite = () => {
    if (props.isFavorite) {
      emit('removeFavorite', props.data.id)
    } else {
      emit('addFavorite', props.data.id)
    }
  }

  // Получение класса для типа туризма в зависимости от индекса
  const getTypeClass = (index) => {
    const classIndex = index % typeClasses.length
    return `${typeClasses[classIndex]} font-bold px-3 py-1`
  }

  // Изображение карточки
  const cardImage = computed(() => {
    if (props.data.photo === null) {
      return LogoImg
    }
    return props.data.photo || CartBg
  })

  // Проверка, используется ли логотип вместо фото
  const isLogoImage = computed(() => {
    return props.data.photo === null
  })

  // Логотип партнера
  const partnerLogo = computed(() => {
    return props.data.partner_logo || null
  })

  // Название акции
  const promotionName = computed(() => {
    return props.data.name || 'FUN&SUN SMART Охотник Отель в Адлере'
  })

  // Регион акции
  const promotionRegion = computed(() => {
    return props.data.region || 'РФ'
  })

  // Текст скидки
  const discountText = computed(() => {
    if (props.data.discount_amount) {
      return `Скидка ${props.data.discount_amount}%`
    }
    return 'Скидка 20%'
  })

  // Период действия акции
  const periodText = computed(() => {
    if (props.data.period) {
      const { from, to } = props.data.period
      const fromDate = new Date(from).toLocaleDateString('ru-RU')
      const toDate = new Date(to).toLocaleDateString('ru-RU')
      return `${fromDate}–${toDate}`
    }
    return '22.02.2026–22.07.2026'
  })

  // Типы туризма
  const promotionTypes = computed(() => {
    return (
      props.data.tourism_types || [
        'Активный туризм',
        'Культурно-познавательный туризм',
        'Молодежный, научно-популярный туризм'
      ]
    )
  })
</script>
