<template>
  <div class="program-page">
    <div class="mt-12">
      <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-6">
        Программа фестиваля
      </h1>
    </div>
    <div v-if="!loading" class="flex flex-col gap-y-4 mb-12">
      <div
        v-for="activity in activities"
        :key="activity.id"
        @click="goToActivities(activity)"
        class="rounded-[32px] bg-[#0068B2] p-5 flex flex-row justify-between items-center cursor-pointer"
      >
        <p class="text-20 text-white">{{ activity.name }}</p>
        <div v-if="!activity.image" class="bg-[#FFFFFF33] p-2 rounded-full">
          <arrow-right-icon />
        </div>
        <img v-if="activity.image" :src="activity.image" alt="activity image" class="h-[32px]" />
      </div>
      <div
        @click="redirectTo('https://путешествуем.рф/events?language=ru')"
        class="rounded-[32px] bg-[#F93549] px-5 flex flex-row justify-between items-center cursor-pointer"
      >
        <p class="text-20 text-white">Другие события регионов</p>
        <NationalProjectsIcon class="max-[400px]:scale-[1.18]" />
      </div>
    </div>
    <div v-else class="my-12 h-full flex justify-center items-center">
      <trusty-loader />
    </div>
  </div>
</template>

<script setup>
  import ArrowRightIcon from '@/components/icons/ArrowRightIcon.vue'
  import NationalProjectsIcon from '@/components/icons/NationalProjectsIcon.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import { computed, onBeforeMount, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import { storeToRefs } from 'pinia'

  const mainStore = useMainStore()
  const authStore = useAuthStore()
  const isAuthenticated = computed(() => authStore.isAuthenticated)
  const { loading } = storeToRefs(mainStore)
  const router = useRouter()
  const activities = ref([])
  const redirectTo = (link) => {
    window.open(link, '_blank')
  }

  const goToActivities = (activity) => {
    router.push({
      path: '/activities',
      query: {
        name: activity.name,
        type: activity.id
      }
    })
  }
  const loadActivities = async () => {
    try {
      activities.value = await mainStore.fetchActivitiesTypes()
    } catch (err) {
      console.log('Ошибка загрузки активностей', err)
    }
  }
  onBeforeMount(() => loadActivities())
</script>
