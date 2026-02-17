<template>
  <div
    class="menu mt-6 pl-4 border border-[#0068B214] mb-6 flex gap-[10px] bg-[#0068B214] rounded-[40px] items-center justify-center"
  >
    <p
      @click="openData"
      class="flex items-center gap-3 cursor-pointer border-r-1 border-[#0068B214] text-main leading-[170%] tracking-[0] my-2 w-full"
    >
      <arrow-select-icon :class="['duration-300', { 'rotate-180': isOpenData }]" />Дата
    </p>
    <p
      @click="openTime"
      class="flex items-center gap-3 cursor-pointer text-main leading-[100%] tracking-[0] py-4 w-full"
    >
      <arrow-select-icon :class="['duration-300', { 'rotate-180': isOpenTime }]" />Время
    </p>
  </div>
  <Dropdown
    :options="optionsData"
    :main-option-hovered="true"
    v-model="selectedOptionData"
    v-show="isOpenData"
    singleLevel
    @reset-filters="resetFilters"
    class="data"
  />
  <SimpleDropdown
    :options="optionsTime"
    :main-option-hovered="true"
    v-model="selectedOptionTime"
    v-show="isOpenTime"
    class="time"
  />
</template>

<script setup>
  import { onMounted, ref, watch } from 'vue'
  import Dropdown from '@/components/other/Dropdown.vue'
  import SimpleDropdown from '@/components/other/SimpleDropdown.vue'
  import ArrowSelectIcon from '@/components/icons/ArrowSelectIcon.vue'
  import { useMainStore } from '@/stores/mainStore.js'
  import { storeToRefs } from 'pinia'

  const mainStore = useMainStore()

  const { activitiesFilter } = storeToRefs(mainStore)

  const optionsData = [
    { value: '10.06.2025', label: '10.06.2025' },
    { value: '11.06.2025', label: '11.06.2025' },
    { value: '12.06.2025', label: '12.06.2025' },
    { value: '13.06.2025', label: '13.06.2025' },
    { value: '14.06.2025', label: '14.06.2025' },
    { value: '15.06.2025', label: '15.06.2025' }
  ]

  const optionsTime = ref([])
  const isOpenData = ref(false)
  const isOpenTime = ref(false)

  const emit = defineEmits(['updateDateTime'])

  const selectedOptionData = ref(activitiesFilter.value.date || null)
  const selectedOptionTime = ref(activitiesFilter.value.time || null)

  onMounted(() => {
    if (selectedOptionData.value) {
      optionsTime.value = [
        {
          title: 'Утренние мероприятия',
          value: '10:00 - 13:00',
          label: '10:00 - 13:00'
        },
        {
          title: 'Дневные мероприятия',
          value: '13:00 - 17:00',
          label: '13:00 - 17:00'
        },
        {
          title: 'Вечерние мероприятия',
          value: '17:00 - 22:00',
          label: '17:00 - 22:00'
        }
      ]
    }
  })

  const openData = () => {
    isOpenTime.value = false
    isOpenData.value = !isOpenData.value
  }
  const openTime = () => {
    if (!selectedOptionData.value) {
      optionsTime.value = [
        {
          title: 'Сначала нужно выбрать дату',
          value: null,
          label: ''
        }
      ]
      isOpenData.value = false
      isOpenTime.value = !isOpenTime.value
    } else {
      optionsTime.value = [
        {
          title: 'Утренние мероприятия',
          value: '10:00 - 13:00',
          label: '10:00 - 13:00'
        },
        {
          title: 'Дневные мероприятия',
          value: '13:00 - 17:00',
          label: '13:00 - 17:00'
        },
        {
          title: 'Вечерние мероприятия',
          value: '17:00 - 22:00',
          label: '17:00 - 22:00'
        }
      ]
      isOpenData.value = false
      isOpenTime.value = !isOpenTime.value
    }
  }

  watch(selectedOptionData, (newValue) => {
    if (newValue) {
      isOpenData.value = false
      emit('updateDateTime', {
        date: selectedOptionData.value,
        time: selectedOptionTime.value
      })
      if (newValue !== mainStore.activitiesFilter.date) {
        selectedOptionTime.value = null
      }
    }
  })

  watch(selectedOptionTime, (newValue) => {
    if (newValue) {
      isOpenTime.value = false
      emit('updateDateTime', {
        date: selectedOptionData.value,
        time: selectedOptionTime.value
      })
    }
  })

  const resetFilters = () => {
    selectedOptionData.value = null
    selectedOptionTime.value = null
    optionsTime.value = []
    isOpenData.value = false
    isOpenTime.value = false
    emit('updateDateTime', { date: null, time: null })
  }

  document.addEventListener('click', handleOutsideClick)
  const classesToCheck = ['relative', 'menu', 'absolute']
  function handleOutsideClick(event) {
    const hasSomeClasses = classesToCheck.some((cls) =>
      event.srcElement.parentElement.classList.contains(cls)
    )
    if (!hasSomeClasses) {
      isOpenData.value = false
      isOpenTime.value = false
    }
  }
</script>
