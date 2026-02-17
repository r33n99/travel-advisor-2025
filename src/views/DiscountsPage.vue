<template>
  <div class="mt-12">
    <trusty-modal
      v-if="modal"
      @close="modal = false"
      text="Войдите, чтобы добавить в избранное"
      button-text="Войти"
      route="/authorization"
    />
    <h1 class="text-main text-[1.5rem] leading-[100%] tracking-[0] font-bold mb-3">
      Каталог скидок
    </h1>
  </div>
  <Filter
    :options="filterOptions"
    :key-mapping="filterKeyMapping"
    :initial-filters="initialFilters"
    title="Фильтр скидок"
    @filter-change="applyFilters"
    @reset-filters="resetFilters"
  />
  <div v-if="loading" class="flex justify-center py-6">
    <span>Загрузка...</span>
  </div>
  <div v-else>
    <div v-if="promotions.length === 0" class="py-6 text-center">
      <span>Скидки не найдены</span>
    </div>
    <template v-else>
      <DiscountCard
        class="cursor-pointer"
        @click="router.push('/catalog-discounts/' + promotion.id)"
        @add-favorite="() => addFavoritePromo(promotion.id)"
        @remove-favorite="() => deleteFavoritePromo(promotion.id)"
        :is-favorite="promotion.is_favorite"
        v-for="promotion in promotions"
        :key="promotion.id"
        :link="`/catalog-discounts/${promotion.id}`"
        :data="promotion"
      />
    </template>
  </div>

  <!-- Пагинация -->
  <div v-if="meta && meta.last_page > 1" class="hidden">
    <button
      v-for="page in meta.last_page"
      :key="page"
      @click="changePage(page)"
      :class="[
        'px-3 py-1 rounded',
        page === meta.current_page ? 'bg-main text-white' : 'text-main'
      ]"
    >
      {{ page }}
    </button>
  </div>

  <!-- Лоудер пагинации -->
  <div v-if="paginationLoading" class="flex justify-center py-6 mt-4">
    <TrustyLoader :size="36" color="text-main" />
  </div>
</template>

<script setup>
  import { ref, onMounted, onBeforeUnmount } from 'vue'
  import { PromotionsAPI } from '@/api/promotions'
  import Filter from '@/components/other/Filter.vue'
  import DiscountCard from '@/components/other/DiscountCard.vue'
  import { useRouter } from 'vue-router'
  import { useUserStore } from '@/stores/userStore.js'
  import { useAuthStore } from '@/stores/authStore.js'
  import { storeToRefs } from 'pinia'
  import TrustyModal from '@/components/ui/TrustyModal.vue'
  import TrustyLoader from '@/components/ui/TrustyLoader.vue'
  import { useFilterStore } from '@/stores/filterStore.js'

  const userStore = useUserStore()
  const authStore = useAuthStore()
  const filterStore = useFilterStore()

  const { isAuthenticated } = storeToRefs(authStore)
  const router = useRouter()
  const modal = ref(false)
  const promotions = ref([])
  const filterOptions = ref([])
  const loading = ref(true)
  const paginationLoading = ref(false) // Отдельное состояние для лоудера пагинации
  const meta = ref(null)
  const links = ref(null)
  const isFetching = ref(false) // Флаг для защиты от дублирующих запросов

  // Маппинг ключей фильтра к параметрам API
  const filterKeyMapping = {
    country: 'country',
    tourism_types: 'tourism_types',
    activity_areas: 'activity_areas',
    region_id: 'region_id'
  }

  // Начальные значения фильтров
  const initialFilters = {
    page: 1
  }

  const addFavoritePromo = async (id) => {
    if (!isAuthenticated.value) {
      modal.value = true
      return
    }

    promotions.value = promotions.value.map((promo) =>
      promo.id === id ? { ...promo, is_favorite: true } : promo
    )

    try {
      await userStore.fetchFavoritePromotion(id)
    } catch (err) {
      console.log('Ошибка добавления в избранное', err)
      promotions.value = promotions.value.map((promo) =>
        promo.id === id ? { ...promo, is_favorite: false } : promo
      )
    }
  }

  const deleteFavoritePromo = async (id) => {
    promotions.value = promotions.value.map((promo) =>
      promo.id === id ? { ...promo, is_favorite: false } : promo
    )

    try {
      await userStore.fetchUnFavoritePromotion(id)
    } catch (err) {
      console.log('Ошибка удаления из избранного', err)
      promotions.value = promotions.value.map((promo) =>
        promo.id === id ? { ...promo, is_favorite: true } : promo
      )
    }
  }

  // Получение участников с защитой от дублирования
  const fetchPromotions = async () => {
    if (isFetching.value) return

    try {
      isFetching.value = true

      // Показываем лоудер при первой загрузке или при пагинации
      if (filterStore.filters.page === 1) {
        loading.value = true
      } else {
        paginationLoading.value = true
      }

      const response = await PromotionsAPI.getPromotions(filterStore.filters)

      // Для первой страницы заменяем данные
      if (filterStore.filters.page === 1) {
        promotions.value = response.data.data
      }
      // Для последующих страниц добавляем
      else {
        promotions.value = [...promotions.value, ...response.data.data]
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
        filterStore.filters.page < meta.value.last_page
      ) {
        filterStore.setFilter('page', filterStore.filters.page + 1)
        fetchPromotions()
      }
    }, 50) // Задержка 200мс
  }
  // Получение данных для фильтров
  const fetchFilters = async () => {
    try {
      const response = await PromotionsAPI.getFilters()
      const filterData = response.data.data
      console.log(filterData)

      // Формирование опций для фильтра
      const countryOptions = filterData.countries.map((country) => {
        // Для России (id=1) добавляем регионы как children
        if (country.id === 1 && filterData.regions) {
          return {
            value: country.id.toString(),
            label: country.name,
            hasRegions: true, // Помечаем, что у страны есть регионы
            children: filterData.regions.map((region) => ({
              value: region.id.toString(),
              label: region.name,
              isRegion: true // Помечаем, что это регион
            }))
          }
        }
        // Для остальных стран возвращаем без children
        return {
          value: country.id.toString(),
          label: country.name,
          hasRegions: false // Явно указываем отсутствие регионов
        }
      })

      const tourismOptions = {
        value: 'tourism_types',
        label: 'Вид туризма',
        children: filterData.tourism_types.map((type) => ({
          value: type.id.toString(),
          label: type.name
        }))
      }

      filterOptions.value = [
        {
          value: 'country',
          label: 'Страна',
          children: countryOptions
        },
        tourismOptions
      ]
    } catch (error) {
      console.error('Ошибка при получении фильтров:', error)
    }
  }

  // Применение фильтров
  const applyFilters = (selectedFilters) => {
    filterStore.setFilter('page', 1)
    fetchPromotions()
  }

  // Сброс фильтров
  const resetFilters = () => {
    filterStore.resetFilters()
    fetchPromotions()
  }

  // Изменение страницы
  const changePage = (page) => {
    filterStore.setFilter('page', page)
    fetchPromotions()
    window.scrollTo(0, 0)
  }

  onMounted(async () => {
    filterStore.setFilters({ ...initialFilters })
    await Promise.all([fetchFilters(), fetchPromotions()])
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
<style>
  .dropdown {
    padding-top: 5px;
  }
</style>
