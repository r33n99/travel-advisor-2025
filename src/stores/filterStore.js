// stores/useFilterStore.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useFilterStore = defineStore('filter', () => {
  const filters = ref({})

  const setFilter = (key, value) => {
    filters.value[key] = value
  }

  const setFilters = (newFilters) => {
    filters.value = { ...newFilters }
  }

  const resetFilters = () => {
    filters.value = {}
  }

  return { filters, setFilter, resetFilters, setFilters }
})
