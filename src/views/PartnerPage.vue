<template>
  <div v-if="loading" class="flex justify-center py-6">
    <span>Загрузка...</span>
  </div>
  <div v-else>
    <div v-if="!loading && participants.participant === null" class="py-6 text-center">
      <span>Участник не найден</span>
    </div>
    <div
      v-else
      :class="cardColor(participants.participant?.highlight_level)"
      class="mt-12 rounded-[32px] flex flex-col mb-4 h-full w-full text-white"
    >
      <div :class="participants.participant?.highlight_level === 'level_0' ? '' : 'p-6'">
        <h2
          class="text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3"
          :class="
            participants.participant?.highlight_level === 'level_0' ? 'text-main' : 'text-white'
          "
        >
          {{ participants.participant.name }}
        </h2>
        <trusty-chip
          v-if="
            participants.participant?.roles.some((item) => item.toLowerCase() === 'partner') &&
            participants.participant?.title
          "
          :rounded="12"
          :textSize="10"
          class="bg-white text-main font-bold px-3 py-1"
        >
          {{ participants.participant.title }}
        </trusty-chip>
        <FunIco
          v-if="participants.participant?.logo == null"
          class="bg-white rounded-[18px] py-1 px-6 w-full mt-4"
        />
        <img
          v-else
          :src="participants.participant?.logo"
          alt=""
          class="rounded-[18px] h-[125px] object-contain py-1 px-6 w-full mt-4 border"
          style="background-color: #ffff; border-radius: 30px"
        />
      </div>
    </div>
    <div class="flex flex-wrap gap-1 items-center">
      <trusty-chip
        v-for="(chip, index) in participants.participant?.activity_areas"
        :key="index"
        :rounded="12"
        :border="1"
        :textSize="10"
        :style="{
          borderColor: chip.color || getRandomColor(index),
          color: chip.color || getRandomColor(index)
        }"
        class="font-bold px-3 py-1"
      >
        {{ chip.name }}
      </trusty-chip>
    </div>
    <div class="mt-6">
      <h2 class="text-main text-[1rem] leading-[100%] tracking-[0] mb-4">Описание</h2>
      <span class="text-gray text-[1rem] leading-[100%] tracking-[0]">{{
        participants.participant?.description
      }}</span>
      <div class="flex gap-1 my-4 items-center">
        <trusty-chip
          :rounded="12"
          :border="1"
          :textSize="10"
          class="!border-main text-main font-bold px-3 py-1"
        >
          <Flag />
          {{ participants.participant?.country.name }}
        </trusty-chip>
        <trusty-chip
          :rounded="12"
          :border="1"
          :textSize="10"
          class="!border-main text-main font-bold px-3 py-1"
        >
          {{ participants.participant?.macro_territory.name }}
        </trusty-chip>
      </div>
    </div>
    <div class="flex flex-wrap gap-1 items-center">
      <trusty-chip
        v-for="(chip, index) in participants.participant?.tourism_types"
        :key="index"
        :rounded="12"
        :textSize="10"
        class="text-main bg-[#0068B21A] font-bold px-3 py-1"
        :style="chip.color ? { backgroundColor: chip.color } : {}"
      >
        {{ chip.name }}
      </trusty-chip>
    </div>
    <div class="my-4">
      <a
        v-if="participants.participant?.link && participants.participant?.link !== '#'"
        :href="participants.participant?.link"
        target="_blank"
        class="text-main text-[20px] font-bold leading-[100%] tracking-[0] underline"
        >Cайт партнера</a
      >
    </div>
    <trusty-button
      v-if="participants.participant?.center_point"
      variant="primary"
      class="!h-[3.938rem] !text-[1.25rem] !py-[1.188rem] w-full mb-6"
      @click="showOnMap"
    >
      Показать на карте
    </trusty-button>
    <div v-if="errorMessage" class="text-red-500 text-sm mb-4 text-center">{{ errorMessage }}</div>
    <div v-if="participants.promotions.length != 0" class="mb-12">
      <h2 class="text-main text-[24px] leading-[100%] tracking-[0] font-bold mb-5">
        Скидки от Участника
      </h2>
      <swiper :slides-per-view="1.3" :space-between="20">
        <swiper-slide
          v-for="promotion in participants.promotions"
          :key="promotion.id"
          class="h-full"
          @click="router.push(`/catalog-discounts/${promotion.id}`)"
        >
          <div class="aspect-[4/3] mb-2">
            <img
              :src="promotion.photo || CartBg"
              alt=""
              class="rounded-[32px] w-full h-full object-cover"
            />
          </div>
          <span class="text-main text-[1rem] leading-[100%] tracking-[0]">{{
            promotion.name
          }}</span>
        </swiper-slide>
      </swiper>
    </div>
  </div>
</template>

<script setup>
  import FunIco from '@/components/icons/FunIcon.vue'
  import TrustyChip from '@/components/ui/TrustyChip.vue'
  import Flag from '@/components/icons/RuFlagIcon.vue'
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import { Swiper, SwiperSlide } from 'swiper/vue'
  import CartBg from '@/assets/images/Discount_bg.webp'
  import 'swiper/css'
  import { ParticipantsAPI } from '@/api/partners'
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useMapNavigation } from '@/composables/useMapNavigation'

  const router = useRouter()
  const participants = ref([])
  const loading = ref(true)
  const meta = ref(null)
  const links = ref(null)
  const { openInnerMap, errorMessage } = useMapNavigation()

  const rainbowColors = [
    '#ED6A17', // Оранжевый
    '#1BB4BB', // Бирюзовый
    '#B1CB07', // Лаймовый
    '#FF5722', // Глубокий оранжевый
    '#9C27B0', // Пурпурный
    '#3F51B5', // Индиго
    '#009688' // Бирюзовый
  ]

  const getRandomColor = (index) => {
    return rainbowColors[index % rainbowColors.length]
  }

  function cardColor(level) {
    switch (level) {
      case 'level_0':
        return 'bg-white'
      case 'level_1':
        return 'bg-[#1BB4BB]'
      case 'level_2':
        return 'bg-[#B1CB07]'
      case 'level_3':
        return 'bg-[#ED6A17]'
      default:
        return ''
    }
  }
  const id = useRoute().params.id

  const fetchParticipantsById = async () => {
    try {
      loading.value = true
      const response = await ParticipantsAPI.getParticipantsById(id)
      participants.value = response.data.data
      meta.value = response.data.meta
      links.value = response.data.links
    } catch (error) {
      console.error('Ошибка при получении скидок:', error)
    } finally {
      loading.value = false
    }
  }
  onMounted(async () => {
    await fetchParticipantsById()
  })

  const showOnMap = () => {
    if (participants.value?.participant?.center_point) {
      openInnerMap(participants.value.participant.center_point, 'Координаты участника не найдены')
    } else {
      errorMessage.value = 'Координаты участника не найдены'
      setTimeout(() => {
        errorMessage.value = ''
      }, 3000)
    }
  }
</script>
