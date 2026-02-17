<template>
  <div class="mt-12 mb-6 flex flex-col">
    <div
      v-if="variant === 'private' && partnerLevel !== 0"
      :class="{
        'bg-[#ED6A17]': partnerLevel === 1,
        'bg-[#1BB4BB]': partnerLevel === 2,
        'bg-[#B1CB07]': partnerLevel === 3
      }"
      class="relative rounded-[32px] p-6 flex flex-col"
    >
      <div>
        <p :class="{ '!text-main': partnerLevel === 0 }" class="font-bold text-24 text-white">
          {{ stand.name }}
        </p>
        <div
          :class="{ '!bg-[#0068B21A] text-main': partnerLevel === 0 }"
          class="bg-white rounded-xl text-main text-10 font-bold px-3 py-[6px] mt-[6px] inline-flex"
        >
          <p>{{ stand.exponent.title }}</p>
        </div>
        <div class="rounded-[18px] bg-white flex justify-center items-center px-6 py-8 w-full mt-4">
          <img :src="stand.exponent.logo" alt="" />
        </div>
      </div>
    </div>

    <h1
      v-if="variant === 'common' || (variant === 'private' && partnerLevel === 0)"
      class="text-24 font-bold text-main mb-4"
    >
      {{ stand.name }}
    </h1>
    <div class="flex flex-col gap-y-4 mt-4">
      <p class="text-main">Описание</p>
      <p>{{ stand.description }}</p>
    </div>
    <trusty-button @click="openExternalMap" v-if="variant === 'private'" class="!p-5 !text-20 mt-6">
      Построить маршрут
    </trusty-button>
    <div v-if="variant === 'common'" class="flex flex-col gap-y-3 mt-6">
      <trusty-button @click="openExternalMap" class="!p-3 !text-16"> Построить маршрут</trusty-button>
      <p class="text-main p-3 text-16 text-center">Расписание активностей</p>
    </div>

    <div>
      <template v-if="variant === 'common'">
        <div class="flex flex-col mt-4">
          <div v-for="date in datesActivities" class="text-center">
            <div class="bg-[#002B771A] opacity-10 border-t border-1"></div>
            <div
              @click="toggleDropdown(date)"
              class="flex flex-row justify-between items-center cursor-pointer"
            >
              <p class="text-20 text-main font-bold my-4">{{ date }}</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="9"
                viewBox="0 0 14 9"
                fill="#002B77"
                class="duration-300 ml-auto stroke-2 w-10 flex justify-center items-center"
                :class="{ 'rotate-180': dropdownData[date], 'rotate-0': !dropdownData[date] }"
              >
                <path
                  d="M8.88352 8.33512C8.09481 9.16665 6.77005 9.16665 5.98135 8.33512L1.48314 3.5927C0.274396 2.31833 1.17778 0.216339 2.93422 0.216339L11.9306 0.21634C13.6871 0.21634 14.5905 2.31833 13.3817 3.5927L8.88352 8.33512Z"
                />
              </svg>
            </div>
            <trusty-button
              v-if="dropdownData[date]"
              v-for="activity in activities[date]"
              @click="router.push('/activity/' + activity.id)"
              variant="outlined"
              class="!p-2 w-full flex flex-col gap-y-[10px] mb-6"
            >
              <p class="!text-20">{{ activity.name }}</p>
              <p class="!text-16 !text-grey">{{ activity?.time?.from }}-{{ activity?.time?.to }}</p>
            </trusty-button>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="flex flex-row gap-x-3 mt-6">
          <trusty-button
            @click="activeTab = 0"
            :variant="activeTab === 0 ? 'primary' : 'secondary'"
            class="!p-3 w-full"
            >Скидки от {{ partnerLevel === 0 ? 'участника' : 'партнера' }}
          </trusty-button>
          <trusty-button
            @click="activeTab = 1"
            :variant="activeTab === 1 ? 'primary' : 'secondary'"
            class="!p-3 w-full"
            >Расписание активностей
          </trusty-button>
        </div>
        <div v-if="activeTab === 0" class="flex flex-col gap-y-4 mt-6">
          <div class="bg-[#002B771A] opacity-10 border-t border-1 mb-2"></div>
          <trusty-button
            v-for="promo in stand.promotions"
            @click="router.push('/catalog-discounts/' + promo.id)"
            variant="outlined"
            class="!p-6 w-full !text-20"
          >
            {{ promo.name }}
          </trusty-button>
        </div>
        <div v-if="activeTab === 1" class="flex flex-col gap-y-4 mt-6">
          <div v-for="date in datesActivities" class="text-center">
            <div class="bg-[#002B771A] opacity-10 border-t border-1"></div>
            <div
              @click="toggleDropdown(date)"
              class="flex flex-row justify-between items-center cursor-pointer"
            >
              <p class="text-20 text-main font-bold my-4">{{ date }}</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="9"
                viewBox="0 0 14 9"
                fill="#002B77"
                class="duration-300 ml-auto stroke-2 w-10 flex justify-center items-center"
                :class="{ 'rotate-180': dropdownData[date], 'rotate-0': !dropdownData[date] }"
              >
                <path
                  d="M8.88352 8.33512C8.09481 9.16665 6.77005 9.16665 5.98135 8.33512L1.48314 3.5927C0.274396 2.31833 1.17778 0.216339 2.93422 0.216339L11.9306 0.21634C13.6871 0.21634 14.5905 2.31833 13.3817 3.5927L8.88352 8.33512Z"
                />
              </svg>
            </div>
            <trusty-button
              v-if="dropdownData[date]"
              :key="activity.id"
              v-for="activity in activities[date]"
              variant="outlined"
              @click="router.push('/activity/' + activity.id)"
              class="!p-2 w-full flex flex-col gap-y-[10px] mb-6"
            >
              <p class="!text-20">{{ activity.name }}</p>
              <p class="!text-16 !text-grey">{{ activity?.time?.from }}-{{ activity?.time?.to }}</p>
            </trusty-button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import { computed, onBeforeMount, ref, watchEffect } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useMapNavigation } from '@/composables/index.js'

  const mainStore = useMainStore()

  const route = useRoute()
  const router = useRouter()
  const { openMap, errorMessage } = useMapNavigation()
  const id = ref(route.params.id)
  const stand = ref({})
  const variant = computed(() => stand.value.type) // common / private
  // stand.value.type
  const activeTab = ref(0)
  const datesActivities = ref([])
  const activities = ref([])
  const dropdownData = ref([])
  const partnerLevel = computed(() => {
    const levelMap = {
      level_0: 0,
      level_1: 1,
      level_2: 2,
      level_3: 3
    }
    return levelMap[stand.value.highlight_level] ?? 0
  })

    const openExternalMap = () => {
      openMap(stand.value?.center_point, 'Координаты мероприятия не найдены')
    }

    const loadActivitiesDates = async () => {
    try {
      const res = await mainStore.fetchStandDatesActivities(id.value)

      const sortedDates = [...res].sort((a, b) => {
        const [dayA, monthA] = a.split('.').map(Number)
        const [dayB, monthB] = b.split('.').map(Number)

        if (monthA !== monthB) return monthA - monthB
        return dayA - dayB
      })

      datesActivities.value = sortedDates
    } catch (err) {
      console.error('Ошибка загрузки дат активностей:', err)
    }
  }

  const loadActivityForDate = async (date) => {
    try {
      const res = await mainStore.fetchStandActivitiesForDate(id.value, date)
      activities.value[date] = res
    } catch (err) {
      console.error(`Ошибка загрузки активностей для даты ${date}:`, err)
    }
  }

  const toggleDropdown = (date) => {
    if (!dropdownData.value[date]) {
      loadActivityForDate(date)
    }
    dropdownData.value[date] = !dropdownData.value[date]
  }

  const loadStand = async () => {
    try {
      const res = await mainStore.fetchStandById(id.value)
      stand.value = res
    } catch (err) {
      console.log('Ошибка загрузки стенда', err)
    }
  }

  onBeforeMount(() => {
    loadStand()
    loadActivitiesDates()
  })

  // watchEffect(() => {
  //   if (activeTab.value === 0) {
  //     loadPromotions()
  //   } else {
  //     loadActivitiesDates()
  //   }
  // })
</script>

<style scoped></style>