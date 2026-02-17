<template>
  <div class="mt-12">
    <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3">
      Каталог участников
    </h1>
  </div>
  <Filter
    :options="filterOptions"
    :key-mapping="filterKeyMapping"
    :initial-filters="initialFilters"
    title="Фильтр участников"
    @filter-change="applyFilters"
    @reset-filters="resetFilters"
  />
  <div v-if="loading" class="flex justify-center py-6">
    <span>Загрузка...</span>
  </div>
  <div v-else>
    <div v-if="participants.length === 0" class="py-6 text-center">
      <span>Участники не найдены</span>
    </div>
    <div v-else>
      <Card
        class="cursor-pointer"
        v-for="participant in participants"
        :key="participant.id"
        @click="goTo(`/catalog-participants/${participant.id}`)"
        :bg="cardColor(participant.highlight_level)"
        :white="participant.highlight_level === 'level_0' ? true : false"
        :isPartner="participant.is_partner"
        :link="participant.link"
        :coordinates="participant.center_point"
        :title="participant.title"
        :name="participant.name"
        :description="participant.description"
        :logo="participant.logo"
      >
        <span
          v-if="participant.is_partner"
          class="gradient-border-box text-[0.625rem] font-bold leading-[100%] tracking-[0] bg-white text-main rounded-full py-[0.375rem] px-3 mb-3 inline-block"
          >{{ participant.title }}
        </span>
      </Card>
    </div>
  </div>

  <!-- Лоудер пагинации -->
  <div v-if="paginationLoading" class="flex justify-center py-6 mt-4">
    <TrustyLoader :size="36" color="text-main" />
  </div>
</template>
<script setup>
  import Filter from '@/components/other/Filter.vue'
  import Card from '@/components/other/Card.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { ref, onMounted, onBeforeUnmount } from 'vue'
  import { ParticipantsAPI } from '@/api/partners'
  import { useRouter } from 'vue-router'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'

  const router = useRouter()

  const mainStore = useMainStore()
  const goTo = (route) => {
    mainStore.setPopup(false)
    router.push(route)
  }
  const participants = ref([])
  const loading = ref(true)
  const paginationLoading = ref(false) // Отдельное состояние для лоудера пагинации
  const meta = ref(null)
  const filterOptions = ref([])
  const links = ref(null)
  const isFetching = ref(false)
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

  // Маппинг ключей фильтра к параметрам API
  const filterKeyMapping = {
    country: 'country',
    macro_territory: 'macro_territory',
    tourism_types: 'tourism_types',
    activity_areas: 'activity_areas'
  }
  // Начальные значения фильтров
  const initialFilters = {
    page: 1
  }
  // Фильтры
  const filters = ref({ ...initialFilters })

  // Получение участников с защитой от дублирования
  const fetchParticipants = async () => {
    if (isFetching.value) return

    try {
      isFetching.value = true

      // Показываем лоудер при первой загрузке или при пагинации
      if (filters.value.page === 1) {
        loading.value = true
      } else {
        paginationLoading.value = true
      }

      const response = await ParticipantsAPI.getParticipants(filters.value)

      // Для первой страницы заменяем данные
      if (filters.value.page === 1) {
        participants.value = response.data.data
      }
      // Для последующих страниц добавляем
      else {
        participants.value = [...participants.value, ...response.data.data]
      }

      meta.value = response.data.meta
      links.value = response.data.links
    } catch (error) {
      console.error('Ошибка при загрузке:', error)
    } finally {
      loading.value = false
      paginationLoading.value = false
      isFetching.value = false
    }
  }

  let scrollTimeout = null
  const handleScroll = () => {
    // Отменяем предыдущий таймаут
    if (scrollTimeout) {
      clearTimeout(scrollTimeout)
    }

    // Устанавливаем новый таймаут
    scrollTimeout = setTimeout(() => {
      const scrollPosition = window.innerHeight + window.scrollY
      const pageHeight = document.body.offsetHeight
      const threshold = 900

      if (
        scrollPosition >= pageHeight - threshold &&
        !isFetching.value &&
        meta.value &&
        filters.value.page < meta.value.last_page
      ) {
        filters.value.page += 1
        fetchParticipants()
      }
    }, 50) // Задержка 200мс
  }
  // Получение данных для фильтров
  const fetchFilters = async () => {
    try {
      const response = await ParticipantsAPI.getFilters()
      const filterData = response.data.data

      // Формирование опций для фильтра
      const countryOptions = filterData.countries.map((country) => {
        // Проверяем наличие macro_territories
        const hasMacroTerritories = !!country.macro_territories

        // Формируем опции территорий с пометкой isMacroTerritory
        const territoryOptions =
          country.macro_territories?.map((territory) => ({
            value: territory.id?.toString(),
            label: territory.name,
            isMacroTerritory: true // Помечаем как макротерриторию
          })) || []

        // Возвращаем объект с children и пометкой hasMacroTerritories
        return {
          value: country.id?.toString(),
          label: country.name,
          hasMacroTerritories, // Добавляем флаг наличия макротерриторий
          ...(territoryOptions.length > 0 && { children: territoryOptions })
        }
      })

      // Остальной код без изменений
      const options = []

      if (countryOptions.length > 0) {
        options.push({
          value: 'country',
          label: 'Страна',
          children: countryOptions
        })
      }

      if (filterData.tourism_types?.length > 0) {
        options.push({
          value: 'tourism_types',
          label: 'Вид туризма',
          children: filterData.tourism_types.map((type) => ({
            value: type.id?.toString(),
            label: type.name
          }))
        })
      }

      if (filterData.activity_areas?.length > 0) {
        options.push({
          value: 'activity_areas',
          label: 'Сфера деятельности',
          children: filterData.activity_areas.map((area) => ({
            value: area.id?.toString(),
            label: area.name
          }))
        })
      }

      filterOptions.value = options
    } catch (error) {
      console.error('Ошибка при получении фильтров:', error)
    }
  }

  const applyFilters = (selectedFilters) => {
    const processedFilters = {
      ...selectedFilters,
      page: 1
    }

    const arrayFields = ['tourism_types', 'activity_areas']
    arrayFields.forEach((field) => {
      if (processedFilters[field] && Array.isArray(processedFilters[field])) {
        if (processedFilters[field].length === 0) {
          delete processedFilters[field]
        } else {
          processedFilters[field] = processedFilters[field].join(',')
        }
      }
    })

    filters.value = processedFilters
    fetchParticipants()
  }

  // Сброс фильтров
  const resetFilters = () => {
    filters.value = { ...initialFilters }
    fetchParticipants()
  }

  // Инициализация
  onMounted(async () => {
    await Promise.all([fetchFilters(), fetchParticipants()])
    window.addEventListener('scroll', handleScroll)
  })

  // Очистка
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', handleScroll)
    if (scrollTimeout) {
      clearTimeout(scrollTimeout)
    }
  })
</script>
