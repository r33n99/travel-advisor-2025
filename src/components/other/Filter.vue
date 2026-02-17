<template>
  <div
    @click="open"
    class="menu mt-6 pl-4 border border-[#0068B214] cursor-pointer mb-6 flex gap-[10px] bg-[#F6FBFF] rounded-[40px] items-center justify-center z-10"
  >
    <p class="flex items-center gap-3 text-main leading-[100%] tracking-[0] py-4 w-full">
      <arrow-select-icon :class="['duration-300 transform', { 'rotate-180': isOpen }]" />
      {{ title || 'Фильтр' }}
    </p>
  </div>
  <Dropdown
    :options="props.options || options"
    v-model="selectedOption"
    v-show="isOpen"
    :multi-select="props.multiSelect"
    @close="isOpen = false"
    @option-selected="handleOptionSelected"
    @reset-filters="resetFilters"
  />
</template>

<script setup>
  import { ref, watch, onMounted, onUnmounted } from 'vue'
  import Dropdown from '@/components/other/Dropdown.vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'
  import { useFilterStore } from '@/stores/filterStore.js'

  const filterStore = useFilterStore()

  const props = defineProps({
    title: {
      type: String,
      default: 'Фильтр'
    },
    options: {
      type: Array
    },
    keyMapping: {
      type: Object,
      default: () => ({
        country: 'country',
        region_id: 'region_id',
        tourism_types: 'tourism_types',
        activity_areas: 'activity_areas',
        macro_territory: 'macro_territory'
      })
    },
    initialFilters: {
      type: Object,
      default: () => ({})
    },
    multiSelect: {
      type: Array,
      default: () => []
    }
  })

  const emit = defineEmits(['filter-change', 'reset-filters'])

  const options = []
  const isOpen = ref(false)
  const selectedOption = ref(null)
  const selectedFilters = ref({})

  // Открыть/закрыть дропдаун
  const open = () => {
    isOpen.value = !isOpen.value
  }

  // Получить API ключ по значению опции
  const getApiKey = (optionValue) => {
    return props.keyMapping[optionValue] || optionValue
  }

  // Проверка — мультивыбор для фильтра
  const isMultiSelect = (key) => {
    return props.multiSelect.includes(key)
  }

  // Преобразовать initialFilters: для мультивыбора из строки сделать массив
  function parseInitialFilters(filters) {
    const parsed = { ...filters }
    for (const key in parsed) {
      if (isMultiSelect(key) && typeof parsed[key] === 'string') {
        parsed[key] = parsed[key].split(',')
      }
    }
    return parsed
  }

  // Обработка выбора опции в фильтре
  const handleOptionSelected = (option, parentOption, grandParentOption) => {
    if (!option || !option.value) return
    if (option.children) return

    let filterKey
    let filterValue = option.value

    // Обработка выбора территории (региона или макротерритории)
    if (grandParentOption?.value === 'country') {
      // Если у родительской страны есть регионы (не макротерритории)
      if (parentOption?.hasRegions) {
        filterKey = 'region_id'
        selectedFilters.value = {
          ...selectedFilters.value,
          country: parentOption.value,
          region_id: option.value
        }
      }
      // Если это макротерритория (из другого компонента)
      else if (option.isMacroTerritory) {
        filterKey = 'macro_territory'
        selectedFilters.value = {
          ...selectedFilters.value,
          country: parentOption.value,
          macro_territory: option.value
        }
      }
    }
    // Обработка выбора страны
    else if (parentOption?.value === 'country') {
      filterKey = 'country'
      selectedFilters.value = {
        ...selectedFilters.value,
        country: option.value,
        // Сбрасываем территориальные фильтры при смене страны
        macro_territory: undefined,
        region_id: undefined
      }
    }
    // Остальные случаи (виды туризма и т.д.)
    else {
      filterKey = grandParentOption?.value || parentOption?.value
    }

    // Обновляем хранилище
    if (filterKey) {
      if (isMultiSelect(filterKey)) {
        const selected = selectedFilters.value[filterKey] || []
        const index = selected.indexOf(filterValue)
        if (index === -1) {
          selectedFilters.value[filterKey] = [...selected, filterValue]
        } else {
          selectedFilters.value[filterKey] = [
            ...selected.slice(0, index),
            ...selected.slice(index + 1)
          ]
        }
      } else {
        selectedFilters.value[filterKey] = filterValue
      }

      // Синхронизируем с хранилищем
      for (const key in selectedFilters.value) {
        const value = selectedFilters.value[key]
        filterStore.setFilter(key, Array.isArray(value) ? value.join(',') : value)
      }
    }

    emit('filter-change', { ...selectedFilters.value })
  }

  // Слежение за выбором опции
  watch(selectedOption, (newValue) => {
    if (newValue) {
      isOpen.value = false

      const optionPath = findOptionPath(newValue, props.options || options)
      if (optionPath && optionPath.length > 0) {
        const lastIndex = optionPath.length - 1
        if (lastIndex === 0) {
          handleOptionSelected(optionPath[0])
        } else if (lastIndex === 1) {
          handleOptionSelected(optionPath[1], optionPath[0])
        } else if (lastIndex >= 2) {
          handleOptionSelected(optionPath[lastIndex], optionPath[lastIndex - 1], optionPath[0])
        }
      }
    }
  })

  // Слежение за изменением initialFilters (входные props)
  watch(
    () => props.initialFilters,
    (newValue) => {
      selectedFilters.value = parseInitialFilters(newValue)
    },
    { deep: true }
  )

  // Поиск пути к выбранной опции по значению
  const findOptionPath = (value, options, path = []) => {
    for (const option of options) {
      if (option.value === value) {
        return [...path, option]
      }
      if (option.children) {
        const foundPath = findOptionPath(value, option.children, [...path, option])
        if (foundPath) return foundPath
      }
    }
    return null
  }

  // Обработка клика вне компонента — закрыть дропдаун
  const handleOutsideClick = (event) => {
    const classesToCheck = ['relative', 'menu', 'absolute', 'inside', 'inside-li']
    const hasSomeClasses = classesToCheck.some((cls) =>
      event.srcElement.parentElement?.classList?.contains(cls)
    )
    if (!hasSomeClasses) {
      isOpen.value = false
    }
  }

  // Сброс фильтров — возвращаем к initialFilters с преобразованием строк в массивы
  const resetFilters = () => {
    selectedFilters.value = parseInitialFilters(props.initialFilters)
    selectedFilters.value.macro_territory = undefined
    isOpen.value = false
    filterStore.resetFilters()
    emit('reset-filters')
  }

  onMounted(() => {
    document.addEventListener('click', handleOutsideClick)
    if (Object.keys(props.initialFilters).length > 0) {
      selectedFilters.value = parseInitialFilters(props.initialFilters)
    }
  })

  onUnmounted(() => {
    document.removeEventListener('click', handleOutsideClick)
  })
</script>
