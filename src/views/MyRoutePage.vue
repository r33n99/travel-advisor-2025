<template>
  <div class="my-12">
    <p class="text-24 font-bold text-main">Мой маршрут</p>

    <div class="flex flex-row justify-between gap-x-3 mt-6">
      <trusty-button
        @click="handleTabChange(0)"
        :variant="activeTab === 0 ? 'primary' : 'secondary'"
        class="!p-3 w-full"
      >
        Скидки
      </trusty-button>
      <trusty-button
        @click="handleTabChange(1)"
        :variant="activeTab === 1 ? 'primary' : 'secondary'"
        class="!p-3 w-full"
      >
        Мои активности
      </trusty-button>
    </div>

    <!-- Скидки -->
    <div v-if="activeTab === 0" class="flex flex-col gap-y-4 mt-6">
      <div class="bg-[#002B771A] opacity-10 border-t border-1 mb-2"></div>
      <trusty-loader v-if="loadingPromotions" />
      <template v-else>
        <trusty-button
          v-if="promotions.length"
          v-for="promo in promotions"
          :key="promo.id"
          @click="router.push('/catalog-discounts/' + promo.id)"
          variant="outlined"
          class="!p-6 w-full !text-20"
        >
          {{ promo.name }}
        </trusty-button>
        <p v-else class="text-18 text-center text-main">Нет избранных скидок</p>
      </template>
    </div>

    <!-- Активности -->
    <div v-if="activeTab === 1" class="flex flex-col gap-y-4 mt-6">
      <template v-if="loadingDates">
        <div class="bg-[#002B771A] opacity-10 border-t border-1 mb-2"></div>
        <trusty-loader v-if="loadingDates" class="mt-6" />
      </template>
      <template v-else>
        <div
          v-if="datesActivities.length && !loading"
          v-for="date in datesActivities"
          :key="date"
          class="text-center"
        >
          <div class="bg-[#002B771A] opacity-10 border-t border-1 mt-2 mb-6"></div>
          <div
            @click="toggleDropdown(date)"
            class="flex flex-row justify-between items-center cursor-pointer"
          >
            <p class="text-20 text-main font-bold my-4">{{ date }}</p>
            <arrow-select-icon
              class="duration-300 ml-auto stroke-2"
              :class="{ 'rotate-180': dropdownData[date] }"
            />
          </div>

          <trusty-loader v-if="loadingActivitiesByDate[date]" />
          <div v-else-if="dropdownData[date]" class="flex flex-col gap-y-4">
            <trusty-button
              v-for="activity in activities[date]"
              :key="activity.id"
              @click="router.push('/activity/' + activity.id)"
              variant="outlined"
              class="!p-6 w-full flex flex-col gap-y-[10px]"
            >
              <p class="!text-20">{{ activity.name }}</p>
              <p class="!text-16 !text-grey">{{ activity?.time?.from }}-{{ activity?.time?.to }}</p>
            </trusty-button>
          </div>
        </div>
        <template v-else>
          <div class="bg-[#002B771A] opacity-10 border-t border-1 mb-2"></div>
          <p class="text-18 text-center text-main">Нет избранных активностей</p>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import { ref } from 'vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'
  import { useUserStore } from '@/stores/userStore.js'
  import { useRouter } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'

  const userStore = useUserStore()
  const { loading } = storeToRefs(userStore)
  const router = useRouter()

  const activeTab = ref(0)
  const dropdownData = ref({})
  const activities = ref({})
  const promotions = ref([])
  const datesActivities = ref([])

  const promotionsLoaded = ref(false)
  const activitiesDatesLoaded = ref(false)

  const loadingPromotions = ref(false)
  const loadingDates = ref(false)
  const loadingActivitiesByDate = ref({})

  const toggleDropdown = async (date) => {
    if (!dropdownData.value[date]) {
      await loadActivityForDate(date)
    }
    dropdownData.value[date] = !dropdownData.value[date]
  }

  const loadActivitiesDates = async () => {
    if (activitiesDatesLoaded.value) return
    loadingDates.value = true
    try {
      const res = await userStore.fetchDatesActivities()
      datesActivities.value = res
      activitiesDatesLoaded.value = true
    } catch (err) {
      console.error('Ошибка загрузки дат активностей:', err)
    } finally {
      loadingDates.value = false
    }
  }

  const loadActivityForDate = async (date) => {
    if (activities.value[date]) return
    loadingActivitiesByDate.value[date] = true
    try {
      const res = await userStore.fetchActivitiesForDate(date)
      activities.value[date] = res
    } catch (err) {
      console.error(`Ошибка загрузки активностей для даты ${date}:`, err)
    } finally {
      loadingActivitiesByDate.value[date] = false
    }
  }

  const loadPromotions = async () => {
    if (promotionsLoaded.value) return
    loadingPromotions.value = true
    try {
      const res = await userStore.fetchPromotions()
      promotions.value = res
      promotionsLoaded.value = true
    } catch (err) {
      console.error('Ошибка загрузки промоакций:', err)
    } finally {
      loadingPromotions.value = false
    }
  }

  const handleTabChange = (index) => {
    activeTab.value = index
    if (index === 0) loadPromotions()
    else loadActivitiesDates()
  }

  loadPromotions()
</script>

<style scoped></style>
