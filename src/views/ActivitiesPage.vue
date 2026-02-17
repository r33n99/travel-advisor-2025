<template>
  <div class="my-12">
    <p class="text-main text-24 font-bold">{{ route.query.name }}</p>
    <data-filter
      :date="mainStore.activitiesFilter.date"
      :time="mainStore.activitiesFilter.time"
      @update-date-time="handleDateTime"
    />
    <trusty-modal
      @close="showAuthMessage = false"
      v-if="showAuthMessage"
      button-text="Войти"
      route="/authorization"
      text="Войдите, чтобы добавить в избранное"
    />
    <div
      v-if="activities.length"
      v-for="activity in activities"
      :key="activity.id"
      class="w-full h-full mb-6 border rounded-[32px] border-[#0068B214] p-4 bg-[#0068B214] cursor-pointer relative"
      @click="router.push(`/activity/${activity.id}`)"
    >
      <div class="flex items-start">
        <div class="flex flex-col flex-1">
          <div class="flex flex-row justify-between">
            <span class="mt-4 mr-3 text-[1rem] text-main leading-[100%] tracking-[0]">
              {{ activity?.name }}
            </span>
            <div
              @click.stop="toggleFavorite(activity.id)"
              :class="localFavorites[activity.id] ? 'bg-red-400' : 'bg-[#0068B214]'"
              class="flex ml-4 justify-center items-center rounded-full min-w-[56px] h-[56px] max-w-[56px]"
            >
              <heart-icon
                :class="localFavorites[activity.id] ? 'fill-white' : 'fill-[#0068B21F]'"
                class="!w-[24.8px] h-fit transition-all cursor-pointer"
              />
            </div>
          </div>
          <span class="my-4 text-[1rem] text-grey leading-[100%] tracking-[0]">
            {{ formatActivityDates(activity) }}
          </span>
          <span class="mb-4 text-[1rem] text-grey leading-[100%] tracking-[0]">
            {{ activity.description }}
          </span>
        </div>
      </div>
    </div>
    <trusty-loader v-if="loading && !activities.length" class="mt-15" />
    <trusty-loader v-if="isFetchingMore" class="mt-4" />
    <p v-if="message && !loading" class="text-main text-16 text-center mt-15">{{ message }}</p>
  </div>
</template>

<script setup>
  import { useMainStore } from '@/stores/mainStore.js'
  import { useUserStore } from '@/stores/userStore.js'
  import { useRoute, useRouter } from 'vue-router'
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import HeartIcon from '@/components/icons/HeartIcon.vue'
  import { useAuthStore } from '@/stores/authStore.js'
  import DataFilter from '@/components/other/DataFilter.vue'
  import { storeToRefs } from 'pinia'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import TrustyModal from '@/components/ui/TrustyModal.vue'

  const mainStore = useMainStore()
  const userStore = useUserStore()
  const route = useRoute()
  const router = useRouter()
  const authStore = useAuthStore()
  const isAuthenticated = computed(() => authStore.isAuthenticated)

  const { loading, activitiesFilter } = storeToRefs(mainStore)
  const activities = ref([])
  const localFavorites = ref({})
  const isProcessing = ref({})
  const message = ref('')
  const page = ref(1)
  const hasMore = ref(true)
  const isFetchingMore = ref(false)

  const handleDateTime = ({ date, time }) => {
    mainStore.setActivitiesFilter({ date, time })
    reloadActivities()
  }

  const formatActivityDates = (activity) => {
    if (!activity.time_slots || activity.time_slots.length === 0) return ''

    const firstDate = new Date(activity.time_slots[0].from)
    const lastDate = new Date(activity.time_slots[activity.time_slots.length - 1].to)

    const format = (date) => {
      const day = date.getDate().toString().padStart(2, '0')
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const year = date.getFullYear()
      return `${day}.${month}.${year}`
    }

    return `${format(firstDate)}–${format(lastDate)}`
  }

  const loadActivities = async (filters = {}, options = { append: false }) => {
    try {
      const response = await mainStore.fetchActivities({ ...filters, page: page.value })

      if (options.append) {
        activities.value = [...activities.value, ...response]
      } else {
        activities.value = response
      }

      if (response.length === 0 || response.length < 10) {
        hasMore.value = false
      }

      response.forEach((activity) => {
        localFavorites.value[activity.id] = activity.is_favorite
      })

      if (!activities.value.length) {
        message.value = 'Ничего не найдено'
      }
    } catch (err) {
      console.error('Ошибка загрузки активностей:', err)
    } finally {
      isFetchingMore.value = false
    }
  }

  const reloadActivities = () => {
    page.value = 1
    hasMore.value = true
    activities.value = []

    const params = {
      activity_type: route.query.type
    }

    if (activitiesFilter.value.date) {
      const [day, month, year] = activitiesFilter.value.date.split('.')
      params.date = `${year}-${month}-${day}`
    }

    if (activitiesFilter.value.time) {
      const [from, to] = activitiesFilter.value.time.split(' - ')
      params.timeFrom = from
      if (to) {
        params.timeTo = to
      }
    }

    loadActivities(params, { append: false })
  }

  const onScroll = () => {
    if (!hasMore.value || loading.value || isFetchingMore.value) return

    const scrollY = window.scrollY
    const visibleHeight = window.innerHeight
    const fullHeight = document.documentElement.scrollHeight

    if (scrollY + visibleHeight >= fullHeight - 200) {
      isFetchingMore.value = true
      page.value += 1

      const params = {
        activity_type: route.query.type
      }

      if (activitiesFilter.value.date) {
        const [day, month, year] = activitiesFilter.value.date.split('.')
        params.date = `${year}-${month}-${day}`
      }

      if (activitiesFilter.value.time) {
        const [from, to] = activitiesFilter.value.time.split(' - ')
        params.timeFrom = from
        if (to) {
          params.timeTo = to
        }
      }

      loadActivities(params, { append: true })
    }
  }

  const showAuthMessage = ref(false)

  const toggleFavorite = async (activityId) => {
    if (!isAuthenticated.value) {
      showAuthMessage.value = true
      return
    }

    if (isProcessing.value[activityId]) return

    const prev = localFavorites.value[activityId]
    localFavorites.value[activityId] = !prev

    try {
      isProcessing.value[activityId] = true
      if (prev) {
        await userStore.fetchUnFavoriteActivity(activityId)
      } else {
        await userStore.fetchFavoriteActivity(activityId)
      }
    } catch (err) {
      console.error(err)
      localFavorites.value[activityId] = prev
    } finally {
      isProcessing.value[activityId] = false
    }
  }

  watch(
    () => route.query.type,
    () => {
      reloadActivities()
    }
  )

  onMounted(() => {
    window.addEventListener('scroll', onScroll)
    reloadActivities()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
  })
</script>

<style>
  .dropdown {
    padding-top: 20px;
  }
</style>
