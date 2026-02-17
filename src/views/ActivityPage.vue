<template>
  <div class="my-12">
    <trusty-modal
      @close="modal = false"
      v-if="modal"
      button-text="Войти"
      route="/authorization"
      text="Войдите, чтобы добавить в избранное"
    />
    <div class="flex flex-row items-center justify-between">
      <div class="mr-3">
        <p v-show="activity.title" class="font-bold text-24 text-main">
          {{ trimText(activity?.title, 50) }}
        </p>
      </div>
      <div
        @click="toggleFavorite"
        :class="localIsFavorite ? 'bg-red-400' : 'bg-[#0068B214]'"
        class="rounded-[100%] cursor-pointer px-4 py-[18px]"
      >
        <heart-icon :class="localIsFavorite ? 'fill-white' : '!fill-[#0068B21F]'" />
      </div>
    </div>
    <div
      v-if="activity?.activity_type"
      class="w-fit border-[#ED6A17] rounded-full border-1 px-3 py-[6px] mt-6"
    >
      <p class="text-12 text-[#ED6A17]">{{ activity?.activity_type?.name }}</p>
    </div>
    <div v-if="activity.short_description" class="flex flex-col gap-y-4 mt-6">
      <p class="text-main">О мероприятии</p>
      <p>{{ trimText(activity.short_description, 800) }}</p>
    </div>
    <div class="flex flex-col gap-y-5 mt-6">
      <trusty-button @click="openActivityMap" class="!p-3 text-white !text-16"
        >Построить маршрут
      </trusty-button>
      <trusty-button @click="openActivityInnerMap" class="!p-3 text-white !text-16"
        >Показать на карте
      </trusty-button>
      <p v-if="mapErrorMessage" class="text-red-500 text-sm mt-1">{{ mapErrorMessage }}</p>
    </div>
    <div class="flex flex-col gap-y-6 mt-6">
      <div class="w-[70%]" v-if="activity.schedule?.length">
        <p class="text-main mb-4">Расписание</p>
        <div class="grid grid-cols-2 gap-y-1 max-w-[13rem]">
          <div class="font-medium">Дата</div>
          <div class="font-medium">Время</div>
          <template v-for="time in activity.schedule">
            <div class="text-main">{{ time.date }}</div>
            <div>{{ time.time }}</div>
          </template>
        </div>
      </div>
      <div v-if="activity?.participant?.name !== 'Путешествуй'" class="flex flex-col gap-y-4">
        <p class="text-main">Организатор</p>
        <p v-if="!activity?.participant?.logo">{{ activity?.participant?.name }}</p>
        <div v-if="activity?.participant?.logo" class="flex items-center">
          <img
            :src="activity?.participant?.logo"
            alt="Логотип организатора"
            width="110"
            height="46"
            class="object-contain"
          />
        </div>
      </div>
      <div v-if="activity.registration_link">
        <a :href="activity.registration_link" target="_blank" rel="noopener noreferrer">
          <trusty-button class="!p-6 !text-16 text-white w-full"
            >Зарегистрироваться на экскурсию
          </trusty-button>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
  import TrustyButton from '@/components/ui/TrustyButton.vue'
  import { useMapNavigation } from '../composables/index.js'
  import HeartIcon from '@/components/icons/HeartIcon.vue'
  import { computed, onBeforeMount, ref } from 'vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { useRoute, useRouter } from 'vue-router'
  import { useUserStore } from '@/stores/userStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import TrustyModal from '@/components/ui/TrustyModal.vue'
  import { storeToRefs } from 'pinia'

  const route = useRoute()
  const router = useRouter()
  const mainStore = useMainStore()
  const userStore = useUserStore()
  const id = ref(route.params.id)

  const modal = ref(false)
  const activity = ref({})
  const localIsFavorite = ref(false)
  const isProcessing = ref(false)

  const authStore = useAuthStore()
  const isAuthenticated = computed(() => authStore.isAuthenticated)

  const { openMap, openInnerMap, errorMessage } = useMapNavigation()
  const mapErrorMessage = computed(() => errorMessage.value)

  const openActivityMap = () => {
    openMap(activity.value?.center_point, 'Координаты мероприятия не найдены')
  }

  const openActivityInnerMap = () => {
    openInnerMap(activity.value?.center_point, 'Координаты мероприятия не найдены')
  }

  const trimText = (text = '', maxLength) => {
    return text.length > maxLength ? text.slice(0, maxLength) + '…' : text
  }

  const toggleFavorite = async () => {
    if (!isAuthenticated.value) {
      modal.value = true
      return
    }
    if (isProcessing.value) return

    const previousValue = localIsFavorite.value
    localIsFavorite.value = !previousValue

    try {
      isProcessing.value = true
      if (previousValue) {
        await userStore.fetchUnFavoriteActivity(id.value)
      } else {
        await userStore.fetchFavoriteActivity(id.value)
      }
    } catch (err) {
      console.log('Ошибка добавления в избранное', err)
      localIsFavorite.value = previousValue
    } finally {
      isProcessing.value = false
    }
  }

  const loadActivity = async () => {
    try {
      activity.value = await mainStore.fetchActivity(id.value)
      localIsFavorite.value = activity.value.is_favorite
    } catch (err) {
      console.log(err)
    }
  }

  onBeforeMount(() => {
    loadActivity()
  })
</script>

<style></style>